"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ESPACE } from "./espace/paths";

/**
 * L'intro de l'espace jouera-t-elle ? Les mêmes conditions que le script
 * d'ouverture (`Intro.tsx`). Sur téléphone, toujours : l'écran fissuré à
 * chaque ouverture, en 3D ou en image fixe (ADR-117). Ailleurs : pas encore
 * vue dans la session, animations permises, WebGL 2, plus de 2 Go de
 * mémoire, pas d'économie de données.
 */
export function espaceIntroDue(): boolean {
  try {
    if (window.matchMedia("(max-width: 767.98px)").matches) return true;
    const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    return (
      !sessionStorage.getItem("rs-intro-espace") &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      "WebGL2RenderingContext" in window &&
      !(n.deviceMemory && n.deviceMemory <= 2) &&
      !n.connection?.saveData
    );
  } catch {
    return false;
  }
}

/* Le formulaire et la page redessinée veulent tous deux ouvrir l'espace au
   même instant : un seul départ. Une horloge plutôt qu'un drapeau, qui
   resterait levé après une déconnexion sans rechargement. */
let openedAt = 0;

/**
 * Le voile de l'intro tout de suite, sur cette page-ci, le temps que l'espace
 * se charge : la nuit (ou l'écran fissuré en image fixe), exactement ce que la
 * page de l'espace peint en premier. On ne revoit pas « Mon suivi » entre le
 * code et l'animation (ADR-118).
 */
function coverWithIntro() {
  const h = document.documentElement;
  h.setAttribute("data-intro-espace", "");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("WebGL2RenderingContext" in window)) {
    h.setAttribute("data-intro-affiche", "");
  }
  h.removeAttribute("data-intro");
}

/**
 * Ouvre l'espace, une seule fois. Par un vrai chargement de page quand son
 * intro doit jouer (le script d'ouverture ne tourne qu'au chargement), sinon
 * sans recharger (ADR-113).
 */
export function useOpenEspace(when: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!when || Date.now() - openedAt < 3000) return;
    openedAt = Date.now();
    if (espaceIntroDue()) {
      coverWithIntro();
      window.location.assign(ESPACE);
    } else router.replace(ESPACE);
  }, [when, router]);
}

/**
 * Déjà connecté sur la page de connexion : à la visite, ou juste après le
 * code, quand le serveur redessine la page avec le cookie posé. Avant, une
 * redirection serveur ouvrait l'espace sans recharger, et son intro ne
 * jouait jamais (2026-11-07). Le lien sert sans JavaScript.
 */
export function OpenEspace() {
  useOpenEspace(true);
  return (
    <p role="status" className="mb-6 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
      Vous êtes connecté.{" "}
      <a href={ESPACE} className="font-semibold text-[var(--color-accent)] underline underline-offset-4">
        Ouvrir mon espace
      </a>
    </p>
  );
}
