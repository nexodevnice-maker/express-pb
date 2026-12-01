"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { business } from "@/config/business";
import type { IntroPhase, IntroScene } from "@/components/intro/scene";
import { createIntroSound, type IntroSound } from "@/components/intro/sound";
import glassLogo from "../../public/brand/express-pb-wordmark-dark.webp";
import cutLogo from "../../public/brand/express-pb-wordmark.webp";

declare global {
  interface Window {
    /** Posé par le script d'ouverture : efface l'intro (ADR-043, ADR-108). */
    __rsIntroOff?: () => void;
    /** Mis à `true` dès la première image : sans lui, l'intro part à 3,5 s. */
    __rsIntroReady?: boolean;
    /** Réarme le filet de sécurité une fois la scène prête. */
    __rsIntroArm?: () => void;
    /** `?intro` dans l'adresse : l'intro est rejouée à la demande. */
    __rsIntroReplay?: boolean;
    /** Espace client sur téléphone : passe à l'image fixe de l'écran fissuré (ADR-117). */
    __rsIntroAffiche?: () => void;
  }
}

type StagePhase = "wait" | IntroPhase | "affiche";

/* La scène (three.js compris) est demandée dès l'arrivée de ce module, sans
   attendre la fin de l'hydratation de la page : c'est autant de gagné sur
   l'attente sous le voile (2026-11-07). Seulement si l'intro doit jouer. */
const earlyScene =
  typeof window !== "undefined" &&
  !document.documentElement.dataset.intro &&
  !document.documentElement.hasAttribute("data-intro-affiche")
    ? import("@/components/intro/scene")
    : null;
earlyScene?.catch(() => {});

/**
 * La scène de l'intro (ADR-108) : tout ce qui bouge, et tout ce qu'on touche.
 *
 * Le rendu serveur peint dès la première image la nuit, l'habitacle et le
 * bouton « Passer » ; three.js n'est chargé qu'ensuite, et seulement si
 * l'intro doit jouer (`data-intro` encore absent de `<html>`). Une intro déjà
 * vue ne télécharge rien.
 *
 * Les couches HTML (habitacle, consigne, logo) suivent la phase de la scène
 * par `data-phase`, posé par React sur son propre nœud — jamais sur un nœud
 * qu'il ne gère pas.
 *
 * Le moindre échec rend la main au site : WebGL absent, shader refusé,
 * contexte perdu, bibliothèque trop lente (le script d'ouverture coupe à
 * 3,5 s si la première image n'est pas venue).
 */
export function IntroStage() {
  const hostRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const dayRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<IntroScene | null>(null);
  const soundRef = useRef<IntroSound | null>(null);
  const phaseRef = useRef<StagePhase>("wait");
  /** Le son ne joue que si le visiteur a lui-même frappé le verre. */
  const tappedRef = useRef(false);
  const [phase, setPhase] = useState<StagePhase>("wait");
  const [stats, setStats] = useState("");

  useEffect(() => {
    const html = document.documentElement;
    const host = hostRef.current;
    if (!host || html.dataset.intro) return;

    let cancelled = false;
    let scene: IntroScene | null = null;
    let disposeTimer = 0;

    const end = () => window.__rsIntroOff?.();

    /* Espace client sur téléphone (ADR-117) : l'intro joue à chaque
       ouverture, et le compte se charge dessous. Elle ne le quitte qu'une
       fois le compte arrivé : sa cible (le logo de l'espace) n'existe qu'à ce
       moment-là. Renvoyé vers la connexion (session expirée), elle s'efface
       aussitôt. */
    const espace = html.hasAttribute("data-intro-espace");
    const inEspace = () => /^\/mon-suivi\/espace(\/|$)/.test(window.location.pathname);
    const accountReady = () => Boolean(document.querySelector(".rs-espace [data-intro-target]"));
    let posterAt = 0;
    let watchTimer = 0;

    /* L'écran fissuré en image fixe : la scène 3D ne peut pas jouer, a
       échoué, ou n'était pas prête à temps. Il reste le temps que le compte
       arrive, une seconde au moins. */
    const poster = () => {
      if (cancelled || phaseRef.current === "affiche") return;
      html.setAttribute("data-intro-affiche", "");
      scene?.dispose();
      scene = null;
      sceneRef.current = null;
      phaseRef.current = "affiche";
      setPhase("affiche");
      posterAt = performance.now();
      window.__rsIntroReady = true;
      window.__rsIntroArm?.();
    };
    const fail = espace ? poster : end;
    if (espace) {
      window.__rsIntroAffiche = poster;
      watchTimer = window.setInterval(() => {
        if (cancelled) return;
        if (!inEspace()) end();
        else if (phaseRef.current === "affiche" && accountReady() && performance.now() - posterAt > 1100) end();
      }, 150);
    }

    /* Le logo se range à sa place dans la page : le rétroviseur sur
       téléphone (ADR-062), le logo de l'en-tête sur grand écran. La cible est
       mesurée, pas calculée : si l'en-tête change, l'atterrissage suit. */
    const fly = () => {
      const mark = markRef.current;
      const day = dayRef.current;
      if (!mark || !day || typeof mark.animate !== "function") return;
      const target = Array.from(
        document.querySelectorAll<HTMLElement>("[data-intro-target]"),
      ).find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
      });
      if (!target) return;
      const a = day.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      if (!a.width) return;
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const s = b.width / a.width;
      /* Il flotte : il se soulève, puis se pose et ne fait plus qu'un avec le
         rétroviseur. Rien que du déplacement et de l'échelle : une ombre
         animée (filtre) coûtait des images sur iPhone. */
      const lift = `translate(${dx * 0.45}px, ${dy * 0.45 - 14}px) scale(${1 + (s - 1) * 0.4})`;
      mark.animate(
        [
          { transform: "translate(0px, 0px) scale(1)" },
          { offset: 0.45, transform: lift },
          { transform: `translate(${dx}px, ${dy}px) scale(${s})` },
        ],
        {
          duration: 900,
          delay: 300,
          easing: "cubic-bezier(0.77, 0, 0.175, 1)",
          fill: "forwards",
        },
      );
    };

    const onPhase = (p: IntroPhase) => {
      phaseRef.current = p;
      setPhase(p);
      if (p === "ready") {
        window.__rsIntroReady = true;
        window.__rsIntroArm?.();
      }
      if (p === "heal" && tappedRef.current) soundRef.current?.heal();
      if (p === "dive") {
        if (tappedRef.current) soundRef.current?.dive();
        fly();
      }
      if (p === "done") end();
    };

    /* Déjà décidé par le script d'ouverture (pas de WebGL 2, « réduire les
       animations », ou la scène n'était pas prête à 3,5 s) : l'image fixe,
       sans télécharger la scène. */
    const still = html.hasAttribute("data-intro-affiche");
    if (still) fail();

    (still ? Promise.reject(new Error("affiche")) : (earlyScene ?? import("@/components/intro/scene")))
      .then(({ createIntroScene }) => {
        performance.mark?.("rs-intro:loaded");
        if (cancelled || html.dataset.intro || phaseRef.current === "affiche") return;
        /* `?intro=fps` : la cadence réelle s'affiche, pour la mesurer sur
           un vrai téléphone, avec la finesse du décor et celle du verre
           (pixels de l'image par pixel CSS). */
        const measure = /[?&]intro=fps/.test(window.location.search);
        scene = createIntroScene(host, {
          onPhase,
          onFail: fail,
          patient: window.__rsIntroReplay === true,
          holdBeforeDive: espace ? () => inEspace() && !accountReady() : undefined,
          onStats: measure
            ? (fps, world, screen) =>
                setStats(
                  `${Math.round(fps)} i/s · décor ${world.toFixed(2)} · verre ${screen.toFixed(2)}`,
                )
            : undefined,
        });
        sceneRef.current = scene;
        if (!scene) {
          fail();
          return;
        }
        /* Le son est préparé maintenant, à l'arrêt (c'est permis sans geste),
           pendant que le voile est encore là. Créé au toucher, il bloquait la
           page plus de 100 ms pile au moment du choc. Le toucher ne fait
           plus que le réveiller. */
        soundRef.current = createIntroSound();
      })
      .catch(() => {
        if (!still) fail();
      });

    /* L'intro s'en va — fin du récit, « Passer », une touche, le filet de
       sécurité : la mémoire graphique est rendue une fois le fondu fini. */
    const release = () => {
      if (cancelled) return;
      cancelled = true;
      disposeTimer = window.setTimeout(() => {
        scene?.dispose();
        scene = null;
        sceneRef.current = null;
      }, 420);
      soundRef.current?.close();
      soundRef.current = null;
    };
    const watch = new MutationObserver(() => {
      if (html.dataset.intro) release();
    });
    watch.observe(html, { attributes: true, attributeFilter: ["data-intro"] });

    return () => {
      watch.disconnect();
      window.clearInterval(watchTimer);
      if (window.__rsIntroAffiche === poster) delete window.__rsIntroAffiche;
      cancelled = true;
      window.clearTimeout(disposeTimer);
      scene?.dispose();
      scene = null;
      sceneRef.current = null;
      soundRef.current?.close();
      soundRef.current = null;
    };
  }, []);

  /* Le premier toucher frappe le verre, là où il tombe — et lui seul a le
     droit d'allumer le son. Pendant la réparation, toucher abrège. */
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const scene = sceneRef.current;
    const p = phaseRef.current;
    if (!scene) return;
    /* « Passer » est géré par le script d'ouverture : il ne frappe pas le verre. */
    if ((event.target as HTMLElement).closest?.(".rs-intro-skip")) return;
    if (p === "ready" || p === "stone") {
      if (scene.strike(event.clientX, event.clientY)) {
        tappedRef.current = true;
        soundRef.current?.impact();
      }
    } else if (p === "heal" || p === "logo") {
      scene.hurry();
    }
  };

  const onPointerUp = () => soundRef.current?.unlock();

  return (
    <div
      className="rs-intro-stage"
      data-phase={phase}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <div ref={hostRef} aria-hidden="true" className="rs-intro-world" />

      {/* L'habitacle, en silhouettes : pavillon, montants, rétroviseur,
          tableau de bord. Il appartient à la voiture, pas au paysage : il
          ne bouge pas avec la route, et c'est lui qu'on dépasse à la fin. */}
      <div aria-hidden="true" className="rs-intro-cabin">
        <span className="rs-intro-roof" />
        <span className="rs-intro-pillar rs-intro-pillar-l" />
        <span className="rs-intro-pillar rs-intro-pillar-r" />
        <span className="rs-intro-rearview">
          <span />
        </span>
        <svg className="rs-intro-dash" viewBox="0 0 100 20" preserveAspectRatio="none">
          <defs>
            <linearGradient id="rs-intro-dash-edge" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#ed772f" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ed772f" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ed772f" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 20V9C18 3 34 1.5 50 1.5S82 3 100 9V20Z" fill="#02040a" />
          <path
            d="M0 9C18 3 34 1.5 50 1.5S82 3 100 9"
            fill="none"
            stroke="url(#rs-intro-dash-edge)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Là où tombera le gravillon si personne ne touche. */}
      <span aria-hidden="true" className="rs-intro-aim" />
      <p aria-hidden="true" className="rs-intro-hint">
        <span className="rs-intro-hint-touch">Touchez le pare-brise</span>
        <span className="rs-intro-hint-click">Cliquez sur le pare-brise</span>
      </p>

      {/* Le blanc du site, dans lequel on entre en traversant le verre. */}
      <span aria-hidden="true" className="rs-intro-white" />

      <div ref={markRef} aria-hidden="true" className="rs-intro-mark">
        {/* De nuit, le logo de verre (fond transparent, halo bleu) ; une fois
            dans le blanc, le logo de l'en-tête, qui va se poser sur lui. */}
        <Image src={glassLogo} alt="" sizes="360px" className="rs-intro-glasslogo" />
        {/* Le logo détouré (fond transparent) : le logo du site a un fond
            blanc opaque, il volait comme un carré collé. */}
        <div ref={dayRef} className="rs-intro-day">
          <Image
            src={cutLogo}
            alt=""
            sizes="(min-width: 640px) 240px, 190px"
            className="block h-auto w-[190px] sm:w-[240px]"
          />
        </div>
        <p className="rs-intro-sign">{business.tagline}</p>
      </div>

      {stats ? <span className="rs-intro-stats">{stats}</span> : null}

      <button type="button" className="rs-intro-skip">
        Passer l&apos;intro
        <svg
          width="15"
          height="11"
          viewBox="0 0 15 11"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M1 5.5h12M9 1.5l4 4-4 4" />
        </svg>
      </button>
    </div>
  );
}
