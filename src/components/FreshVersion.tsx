"use client";

import { useEffect } from "react";

/**
 * Toujours la dernière version (ADR-097).
 *
 * Un onglet laissé ouvert, ou le site posé sur l'écran d'accueil, n'est pas
 * rechargé quand on y revient : le téléphone le ressort tel qu'on l'a laissé.
 * Après une mise en ligne, on continuait donc à voir l'ancienne version tant
 * qu'on ne rechargeait pas soi-même.
 *
 * Quand on revient sur la page (retour sur l'onglet après 30 s d'absence, ou
 * page ressortie du cache du navigateur), on demande au serveur sa version
 * (`/version`, le commit en ligne). Si elle a changé, la page se recharge —
 * **sauf si quelque chose est en cours de saisie** : on ne fait jamais perdre
 * un formulaire. Une seule fois par version : jamais de boucle.
 */

/** Le commit de ce build, inscrit à la compilation (`next.config.ts`). */
const BUILD = process.env.NEXT_PUBLIC_RS_BUILD ?? "local";
const AWAY_MS = 30_000;
const KEY = "rs-version-rechargee";

/**
 * Un champ en cours de saisie, ou modifié depuis l'ouverture de la page : on ne
 * recharge pas. Un champ prérempli que personne n'a touché (le jour d'un
 * rendez-vous dans Express Gestion, ADR-104) ne bloque pas la mise à jour.
 */
function busy(): boolean {
  const active = document.activeElement;
  if (active instanceof HTMLElement && active.matches("input, textarea, select, [contenteditable='true']")) return true;
  for (const f of document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("form input, form textarea")) {
    if (f instanceof HTMLInputElement) {
      if (f.type === "hidden" || f.type === "submit" || f.type === "button") continue;
      if (f.type === "checkbox" || f.type === "radio") {
        if (f.checked !== f.defaultChecked) return true;
      } else if (f.value !== f.defaultValue) return true;
    } else if (f.value !== f.defaultValue) return true;
  }
  return false;
}

export function FreshVersion() {
  useEffect(() => {
    if (BUILD === "local") return;
    let hiddenAt = 0;
    let checking = false;

    const check = async () => {
      if (checking) return;
      checking = true;
      try {
        const res = await fetch("/version", { cache: "no-store" });
        const live = res.ok ? (await res.text()).trim() : "";
        if (!/^[0-9a-f]{7,40}$/.test(live) || live === BUILD) return;
        if (busy()) return;
        try {
          if (sessionStorage.getItem(KEY) === live) return;
          sessionStorage.setItem(KEY, live);
        } catch {
          return; /* Sans mémoire de session, pas de garantie contre une boucle : on s'abstient. */
        }
        location.reload();
      } catch {
        /* Hors ligne : rien à faire. */
      } finally {
        checking = false;
      }
    };

    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) void check();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt >= AWAY_MS) {
        void check();
      }
    };

    window.addEventListener("pageshow", onShow);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pageshow", onShow);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return null;
}
