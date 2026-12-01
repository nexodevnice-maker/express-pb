"use client";

import { useEffect } from "react";

/** En dessous, le rétroviseur reste entier : on est encore en haut de page. */
const TOP_ZONE = 140;
/** Les petits mouvements du doigt ne le font pas clignoter. */
const THRESHOLD = 6;

/**
 * Replie le rétroviseur quand on descend, le rouvre dès qu'on remonte
 * (ADR-056).
 *
 * Ce composant ne fait que poser `data-mirror="compact"` sur <html> : toute
 * l'animation est en CSS (transition sur `scale` et `clip-path`). Le
 * rétroviseur, lui, reste un composant serveur.
 *
 * Les petits déplacements s'additionnent jusqu'au seuil avant de compter :
 * un défilement lent finit par replier, une main qui tremble non.
 */
export function MirrorRetract() {
  useEffect(() => {
    const root = document.documentElement;
    let anchor = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y < TOP_ZONE) {
        root.removeAttribute("data-mirror");
        anchor = y;
        return;
      }
      const delta = y - anchor;
      if (Math.abs(delta) < THRESHOLD) return;
      if (delta > 0) root.setAttribute("data-mirror", "compact");
      else root.removeAttribute("data-mirror");
      anchor = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      root.removeAttribute("data-mirror");
    };
  }, []);

  return null;
}
