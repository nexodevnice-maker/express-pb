"use client";

import { useEffect, useRef, useState } from "react";
import { gpuName, sceneSupport } from "@/lib/scene-support";

const BUILD = process.env.NEXT_PUBLIC_RS_BUILD ?? "local";

type Row = { label: string; value: string; ok: boolean | null };

/**
 * Les lignes, dans l'ordre. Elles sont affichées dès le rendu serveur, avec
 * « … » : les réponses viennent remplir leur place au lieu de pousser la page
 * (la page décalait de 0,13 à 0,36 CLS, 2026-11-06).
 */
const LABELS = [
  "JavaScript",
  "Version reçue",
  "Version en ligne",
  "Script d'ouverture",
  "Marque des animations (rs-js)",
  "Reprise de la page par React",
  "Liens ajoutés par Safari",
  "« Réduire les animations » vu par le navigateur",
  "Moteur des apparitions",
  "Animations du navigateur",
  "Pare-brise du diagnostic",
  "Processeur graphique",
  "Navigateur",
] as const;
type Label = (typeof LABELS)[number];
const PENDING: Row[] = LABELS.map((label) => ({ label, value: "…", ok: null }));

function browserOf(ua: string): string {
  const ios = ua.match(/OS (\d+)[_.](\d+)(?:[_.](\d+))? like Mac OS X/);
  const app = /CriOS/.test(ua) ? "Chrome" : /FxiOS/.test(ua) ? "Firefox" : /GSA\//.test(ua) ? "appli Google" : /Version\/[\d.]+.*Safari/.test(ua) ? "Safari" : /Chrome\//.test(ua) ? "Chrome" : "autre";
  const v = ua.match(/Version\/([\d.]+)/)?.[1];
  if (ios) return `iOS ${ios[1]}.${ios[2]}${ios[3] ? "." + ios[3] : ""} · ${app}${app === "Safari" && v ? " " + v : ""}`;
  return app;
}

/**
 * Les vérifications, faites dans le navigateur même (ADR-098). Sans
 * JavaScript, les lignes restent à « … » et un message rouge le dit.
 */
export function DeviceCheck() {
  const bar = useRef<HTMLSpanElement>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [summary, setSummary] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const root = document.documentElement;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const t0 = bar.current?.getAnimations()[0]?.currentTime;
      await new Promise((r) => setTimeout(r, 400));
      const t1 = bar.current?.getAnimations()[0]?.currentTime;
      const animates = typeof t0 === "number" && typeof t1 === "number" && t1 !== t0;
      let live = "";
      try {
        const res = await fetch("/version", { cache: "no-store" });
        live = res.ok ? (await res.text()).trim() : "";
      } catch {
        /* hors ligne */
      }
      if (cancelled) return;
      const ran = typeof window.__rsMark === "function";
      const marked = root.classList.contains("rs-js");
      const errors = window.__rsErr ?? [];
      const rebuilt = errors.some((m) => /418|419|423|425|hydrat/i.test(m));
      const detected = document.querySelectorAll("[x-apple-data-detectors]").length;
      const mine = BUILD.slice(0, 7);
      const online = live.slice(0, 7);
      /* Ce que le diagnostic de l'accueil montre sur ce téléphone (ADR-110). */
      const scene = sceneSupport();
      const sceneLabel = scene.ok ? "scène 3D" : `affiche fixe (${scene.reason})`;
      const gpu = gpuName();
      const answers: { label: Label; value: string; ok: boolean | null }[] = [
        { label: "JavaScript", value: "actif", ok: true },
        { label: "Version reçue", value: mine, ok: online ? mine === online : null },
        { label: "Version en ligne", value: online || "inconnue", ok: online ? mine === online : null },
        { label: "Script d'ouverture", value: ran ? "exécuté" : "non exécuté", ok: ran },
        { label: "Marque des animations (rs-js)", value: marked ? "présente" : "absente", ok: marked },
        { label: "Reprise de la page par React", value: rebuilt ? "reconstruite (page modifiée avant la reprise)" : "normale", ok: !rebuilt },
        { label: "Liens ajoutés par Safari", value: String(detected), ok: detected === 0 },
        { label: "« Réduire les animations » vu par le navigateur", value: reduce ? "OUI — le site coupe ses animations" : "non", ok: !reduce },
        { label: "Moteur des apparitions", value: root.dataset.reveal === "on" ? "démarré" : "pas démarré", ok: root.dataset.reveal === "on" },
        { label: "Animations du navigateur", value: animates ? "elles tournent" : "à l'arrêt", ok: animates },
        { label: "Pare-brise du diagnostic", value: sceneLabel, ok: scene.ok ? true : null },
        { label: "Processeur graphique", value: gpu || "non communiqué", ok: null },
        { label: "Navigateur", value: browserOf(navigator.userAgent), ok: null },
      ];
      /* Dans l'ordre de `LABELS`, quoi qu'il arrive à la liste ci-dessus. */
      const next = LABELS.map(
        (label) => answers.find((a) => a.label === label) ?? { label, value: "—", ok: null },
      );
      setRows(next);
      setSummary(
        `v${mine}/${online || "?"} js:oui ouverture:${ran ? "oui" : "non"} marque:${marked ? "oui" : "non"} reprise:${rebuilt ? "RECONSTRUITE" : "normale"} detecteurs:${detected} reduire:${reduce ? "OUI" : "non"} moteur:${root.dataset.reveal === "on" ? "oui" : "non"} anim:${animates ? "oui" : "non"} 3d:${scene.ok ? "oui" : "non"} gpu:${gpu || "?"} ${browserOf(navigator.userAgent)}${errors.length ? " err:" + errors[0].slice(0, 80) : ""}`,
      );
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mt-8">
      <dl className="divide-y divide-[var(--color-border)] rounded-[var(--radius-card)] bg-[var(--color-bg)] px-4 ring-1 ring-[var(--color-border)]">
        {(rows ?? PENDING).map((r) => (
          <div key={r.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3.5">
            <dt className="text-[0.9375rem] text-[var(--color-muted)]">{r.label}</dt>
            <dd
              className={`text-[1.0625rem] font-bold ${
                r.ok === false ? "text-[var(--color-error)]" : r.ok ? "text-[var(--color-success)]" : "text-[var(--color-fg-strong)]"
              }`}
            >
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
      <noscript>
        <p className="mt-3 text-[1.0625rem] font-bold text-[var(--color-error)]">
          JavaScript inactif : les animations ne peuvent pas tourner.
        </p>
      </noscript>

      <p className="mt-6 text-[0.9375rem] text-[var(--color-muted)]">Cette barre doit avancer en boucle :</p>
      <span aria-hidden="true" className="rs-diag-track mt-2 block">
        <span ref={bar} className="rs-diag-bar block" />
      </span>

      {summary && (
        <div className="mt-8">
          <p className="text-[0.9375rem] text-[var(--color-muted)]">Résumé à me transmettre :</p>
          <p className="mt-2 break-all rounded-[0.75rem] bg-[var(--color-surface)] p-3 font-mono text-[0.875rem] text-[var(--color-fg-strong)] ring-1 ring-[var(--color-border)]">
            {summary}
          </p>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(summary);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
            className="mt-3 min-h-[48px] w-full rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-5 font-bold text-white"
          >
            {copied ? "Copié" : "Copier le résumé"}
          </button>
        </div>
      )}
    </div>
  );
}
