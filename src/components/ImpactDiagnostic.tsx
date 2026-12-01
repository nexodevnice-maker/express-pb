"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { clampSpot, DAMAGE_TEXTURE, drawCrack, drawImpact, SCENE_FADE_MS } from "@/components/windshield-damage";
import { commitments } from "@/data/commitments";
import { sceneSupport } from "@/lib/scene-support";
import poster from "../../public/scene/pare-brise-couchant.webp";

/* three.js ne se charge qu'à l'approche de la section (ADR-073). */
const WindshieldScene = dynamic(() => import("@/components/WindshieldScene"), {
  ssr: false,
});

/**
 * Diagnostic « impact ou fissure ? » (ADR-045).
 *
 * On place le dégât sur un pare-brise, on donne sa taille, et le site dit
 * s'il se répare ou s'il faut remplacer. C'est la question numéro un de
 * quelqu'un qui vient de prendre un gravillon, et aucune page de texte n'y
 * répond aussi bien que trois gestes.
 *
 * **Les règles sont celles du métier**, validées par Express PB le
 * 2026-10-29 : un impact se répare s'il fait moins de 2 cm, qu'il est hors
 * du champ de vision du conducteur et à distance du bord. Une fissure se
 * remplace. Elles vivent ici, en un seul endroit, et se relisent d'un coup
 * d'œil — c'est à cette condition qu'un professionnel peut les corriger.
 *
 * **Ce n'est pas un diagnostic** et le dire fait partie du dispositif : le
 * verdict se termine toujours par une invitation à envoyer une photo. On
 * oriente, on n'engage pas.
 *
 * Accessibilité : le pare-brise se touche à la souris et au doigt, mais il
 * est décoratif. **Les boutons radio font tout le travail** — rien n'est
 * accessible au seul pointage.
 */

/**
 * Part de la largeur du cadre qu'occupe le verre, et son inclinaison vue de la
 * place du conducteur : c'est ce qui donne au dégât peint sur l'affiche la même
 * taille et la même forme que dans la scène 3D.
 */
const GLASS_SPAN = 1.15;
const GLASS_TILT = 1;

/**
 * Le dégât peint par-dessus l'affiche (ADR-110) : le même tracé que dans la 3D
 * (`windshield-damage.ts`), à la même place. C'est lui qu'on voit pendant que
 * la scène se charge, et tout le temps sur un téléphone qui ne la porte pas.
 */
function DamageLayer({ kind, size, spot }: { kind: Kind; size: number; spot: [number, number] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const shown = useRef("");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const draw = (progress: number) => {
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.round(box.width * ratio);
      const h = Math.round(box.height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const [x, y] = clampSpot(spot[0], spot[1]);
      const scale = (w * GLASS_SPAN) / DAMAGE_TEXTURE.width;
      ctx.setTransform(scale, 0, 0, scale * GLASS_TILT, x * w, y * h);
      if (kind === "impact") drawImpact(ctx, 0, 0, size, progress);
      else drawCrack(ctx, 0, 0, size, progress);
    };

    /* Nouvelle nature ou nouvel endroit : le dégât grandit, comme dans la 3D.
       La taille, elle, suit le curseur sans rejouer l'animation. */
    const key = `${kind}:${spot[0]}:${spot[1]}`;
    const grow =
      shown.current !== "" &&
      shown.current !== key &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    shown.current = key;
    let frame = 0;
    if (grow) {
      const from = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - from) / 650);
        draw(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    } else {
      draw(1);
    }
    const resize = new ResizeObserver(() => draw(1));
    resize.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [kind, size, spot]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

/** Limite de réparabilité, en centimètres. */
const REPAIRABLE_MAX_CM = 2;

type Kind = "impact" | "fissure";
type Zone = "vision" | "bord" | "autre";

const ZONES: { value: Zone; label: string; hint: string; at: [number, number] }[] =
  [
    {
      value: "vision",
      label: "Dans le champ de vision",
      hint: "Devant le volant, là où vous regardez la route.",
      at: [0.3, 0.44],
    },
    {
      value: "bord",
      label: "À moins de 5 cm du bord",
      hint: "Le long du joint, en haut, en bas ou sur un côté.",
      at: [0.08, 0.52],
    },
    {
      value: "autre",
      label: "Ailleurs sur le pare-brise",
      hint: "Côté passager, ou en plein milieu du vitrage.",
      at: [0.68, 0.5],
    },
  ];

/** Dans quelle zone tombe un point ? Le bord l'emporte sur le reste. */
function zoneAt(x: number, y: number): Zone {
  if (x < 0.12 || x > 0.88 || y < 0.14 || y > 0.86) return "bord";
  /* Conduite à gauche : le champ de vision du conducteur est à gauche. */
  if (x >= 0.1 && x <= 0.46 && y >= 0.18 && y <= 0.72) return "vision";
  return "autre";
}

function cm(v: number) {
  return `${v.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} cm`;
}

export function ImpactDiagnostic() {
  const [kind, setKind] = useState<Kind>("impact");
  const [size, setSize] = useState(1.5);
  const [zone, setZone] = useState<Zone>("autre");
  const [spot, setSpot] = useState<[number, number]>([0.68, 0.5]);
  const glassRef = useRef<HTMLDivElement>(null);
  /* Compteur de balayage : chaque incrément rejoue le passage (ADR-046). */
  const [wipe, setWipe] = useState(0);

  const max = kind === "impact" ? 5 : 40;
  const step = kind === "impact" ? 0.1 : 1;

  /* La scène 3D : `load` à l'approche, `ready` une fois la première image
     peinte. Jusque-là, et en cas d'échec, l'affiche de la même scène reste
     affichée, avec le dégât peint dessus : jamais l'ancien dessin (ADR-110). */
  const [scene, setScene] = useState<"off" | "load" | "ready">("off");
  const sceneReady = useCallback(() => setScene("ready"), []);
  const sceneFailed = useCallback(() => setScene("off"), []);

  useEffect(() => {
    const el = glassRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          /* Téléphone sans 3D : l'affiche de la scène reste (même règle que
             /diagnostic). La question n'est posée qu'à l'approche, plus au
             chargement, où elle gênait le démarrage de l'intro (2026-11-07). */
          if (sceneSupport().ok) setScene("load");
        }
      },
      { rootMargin: "500px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Un passage d'essuie-glaces quand le pare-brise entre dans le champ de
     vision. Il arrive dessiné et immobile ; c'est le balai qui le fait
     reconnaître. Une seule fois : `disconnect` dès le premier passage. */
  useEffect(() => {
    const el = glassRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setWipe((n) => n + 1);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function chooseKind(next: Kind) {
    setKind(next);
    /* Les deux échelles n'ont rien à voir : un impact se mesure en
       centimètres, une fissure en dizaines. On repart d'une valeur
       plausible plutôt que de garder un 1,5 cm de fissure. */
    setSize(next === "impact" ? 1.5 : 10);
    /* Le balai passe, et le nouveau dégât apparaît derrière : le mouvement
       dit que quelque chose a changé, il ne décore pas. */
    setWipe((n) => n + 1);
  }

  function chooseZone(next: Zone) {
    setZone(next);
    setSpot(ZONES.find((z) => z.value === next)!.at);
  }

  function tapGlass(e: React.MouseEvent<HTMLDivElement>) {
    /* Le cadre, l'affiche et la scène ont exactement la même boîte. */
    const frame = glassRef.current;
    if (!frame) return;
    const r = frame.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setSpot([x, y]);
    setZone(zoneAt(x, y));
  }

  const repairable =
    kind === "impact" && size <= REPAIRABLE_MAX_CM && zone === "autre";

  const why = repairable
    ? "Un éclat de cette taille, hors du champ de vision et à distance du bord, se comble à la résine. Votre pare-brise est conservé."
    : kind === "fissure"
      ? "Une fissure ne se répare pas : elle court avec les vibrations et le premier coup de froid. Le pare-brise se remplace."
      : size > REPAIRABLE_MAX_CM
        ? `Au-delà de ${REPAIRABLE_MAX_CM} cm, la résine ne rend pas au verre sa résistance d'origine. Le pare-brise se remplace.`
        : zone === "vision"
          ? "Dans le champ de vision du conducteur, une réparation laisse une marque qui gêne la conduite. Le pare-brise se remplace."
          : "Près du bord, l'impact touche la zone qui tient le vitrage à la carrosserie. Le pare-brise se remplace.";

  const labelCls =
    "text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-[var(--color-muted)]";

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-10">
      {/* ── Le pare-brise ─────────────────────────────────────────────── */}
      <div>
        <p className={labelCls}>Touchez le verre pour placer votre dégât</p>
        <div
          ref={glassRef}
          onClick={tapGlass}
          className="rs-scene-frame relative mt-3 cursor-crosshair touch-manipulation select-none overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-navy-deep)]"
        >
          {/* L'affiche : la scène elle-même, figée. Elle s'affiche tout de suite (son
              aperçu flou d'abord), et reste sur les téléphones sans 3D. */}
          <Image
            src={poster}
            alt=""
            placeholder="blur"
            sizes="(min-width: 1024px) 536px, calc(100vw - 2rem)"
            draggable={false}
            className="block h-auto w-full select-none"
          />
          {/* Toujours là, sous la 3D opaque : le dégât ne s'éteint jamais pendant
              le fondu où la scène prend le relais de l'affiche. */}
          <DamageLayer kind={kind} size={size} spot={spot} />
          {scene !== "off" && (
            <div
              className={`absolute inset-0 z-10 transition-opacity ${
                scene === "ready" ? "opacity-100" : "opacity-0"
              }`}
              style={{ transitionDuration: `${SCENE_FADE_MS}ms` }}
            >
              <WindshieldScene
                kind={kind}
                size={size}
                spot={spot}
                wipe={wipe}
                onReady={sceneReady}
                onFail={sceneFailed}
              />
            </div>
          )}
          {/* Le champ de vision, dans le même repère que `zoneAt`, sur l'affiche
              comme sur la 3D. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[15%] top-[18%] z-20 h-[54%] w-[31%] rounded-xl border-[1.5px] border-dashed border-white/75"
          >
            {/* Sur une ligne, à toutes les largeurs : la taille suit celle du
                cadre (3 % de sa largeur, 10 px au plus). Sur 360 px, elle passait
                sur deux lignes (2026-11-06). */}
            <span className="absolute left-1.5 top-1.5 whitespace-nowrap text-[length:min(0.625rem,calc((100vw_-_2rem)*0.03))] font-bold uppercase tracking-[0.06em] text-white [text-shadow:0_1px_3px_rgb(10_20_48_/_0.7)]">
              Champ de vision
            </span>
          </span>
        </div>
      </div>

      {/* ── Les trois réglages, puis le verdict ───────────────────────── */}
      <div className="space-y-6">
        <fieldset>
          <legend className={labelCls}>Type de dégât</legend>
          <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-[var(--radius-pill)] bg-[var(--color-surface)] p-1.5">
            {(["impact", "fissure"] as Kind[]).map((k) => (
              <label
                key={k}
                className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-pill)] text-[1rem] font-bold capitalize transition-colors duration-150 ${
                  kind === k
                    ? "bg-[var(--color-accent)] text-white"
                    : "text-[var(--color-muted)]"
                }`}
              >
                <input
                  type="radio"
                  name="rs-diag-kind"
                  checked={kind === k}
                  onChange={() => chooseKind(k)}
                  className="sr-only"
                />
                {k}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="rs-diag-size" className={labelCls}>
              {kind === "impact" ? "Taille de l'éclat" : "Longueur de la fissure"}
            </label>
            <output
              htmlFor="rs-diag-size"
              className="tnum text-[1.0625rem] font-bold text-[var(--color-fg-strong)]"
            >
              {cm(size)}
            </output>
          </div>
          <input
            id="rs-diag-size"
            type="range"
            min={kind === "impact" ? 0.2 : 1}
            max={max}
            step={step}
            value={size}
            aria-valuetext={cm(size)}
            onChange={(e) => setSize(Number(e.target.value))}
            className="rs-range mt-3 w-full"
          />
          <p className="mt-1.5 text-[0.875rem] text-[var(--color-muted)]">
            {kind === "impact"
              ? "Une pièce de 2 € fait 2,6 cm — c'est le repère le plus simple."
              : "Mesurez la fissure dans sa plus grande longueur."}
          </p>
        </div>

        <fieldset>
          <legend className={labelCls}>Emplacement</legend>
          <ul className="mt-2.5 space-y-2">
            {ZONES.map((z) => {
              const on = zone === z.value;
              return (
                <li key={z.value}>
                  <label
                    className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-[var(--radius-card)] border-2 px-4 py-2.5 transition-colors duration-150 ${
                      on
                        ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                        : "border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-accent)] active:border-[var(--color-accent)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="rs-diag-zone"
                      checked={on}
                      onChange={() => chooseZone(z.value)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`grid h-5 w-5 shrink-0 place-content-center rounded-full border-2 ${
                        on
                          ? "border-[var(--color-accent)]"
                          : "border-[var(--color-border-strong)]"
                      }`}
                    >
                      {on && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[1rem] font-bold text-[var(--color-fg-strong)]">
                        {z.label}
                      </span>
                      <span className="block text-[0.875rem] leading-snug text-[var(--color-muted)]">
                        {z.hint}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>

        {/* ── Le verdict ─────────────────────────────────────────────────
            Sur marine : c'est la seule surface sombre de la page avec le
            pied de page, et elle signale qu'on change de registre — on ne
            règle plus, on lit une réponse. */}
        <div
          role="status"
          aria-live="polite"
          className="rounded-[var(--radius-card)] bg-[var(--color-navy)] p-6 text-white sm:p-7"
        >
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-white/60">
            Verdict · {repairable ? "Réparation" : "Remplacement"}
          </p>
          <p className="mt-2 text-[1.5rem] font-bold leading-[1.15] sm:text-[1.75rem]">
            {repairable
              ? "Ça se répare."
              : "À remplacer sans tarder."}
          </p>
          <p className="mt-3 text-[1rem] leading-[1.6] text-white/85">{why}</p>

          <dl className="mt-5 space-y-2 border-t border-white/15 pt-5 text-[1rem]">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-white/70">
                {repairable ? "Votre pare-brise" : "Durée"}
              </dt>
              <dd className="tnum text-right font-bold">
                {repairable ? "Conservé" : commitments.duration}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-white/70">Reste à charge</dt>
              <dd className="tnum text-right text-[1.5rem] font-bold text-[var(--color-accent-bright)]">
                0 €
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-[0.875rem] leading-snug text-white/60">
            Avec la garantie bris de glace à votre contrat.
          </p>

          <Link
            href={`/rendez-vous?besoin=${repairable ? "impact" : "remplacement"}`}
            className="mt-6 flex min-h-[52px] items-center justify-center rounded-[var(--radius-pill)] bg-white px-5 text-[1.0625rem] font-bold text-[var(--color-navy)] transition-colors duration-150 hover:bg-[var(--color-accent-soft)] active:bg-[var(--color-accent-soft)]"
          >
            {repairable ? "Faire réparer mon impact" : "Remplacer mon pare-brise"}
          </Link>
        </div>

        {/* Ce que l'outil n'est pas. À sa place : juste sous le verdict,
            là où on vient de lire une réponse ferme. */}
        <p className="text-[0.9375rem] leading-[1.6] text-[var(--color-muted)]">
          Cette réponse est une orientation, pas un diagnostic : seul un
          technicien peut trancher devant le véhicule.{" "}
          <Link
            href="/contact"
            className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
          >
            Envoyez-nous une photo
          </Link>{" "}
          et on vous le confirme.
        </p>
      </div>
    </div>
  );
}
