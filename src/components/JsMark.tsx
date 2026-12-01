"use client";

import { useLayoutEffect } from "react";

declare global {
  interface Window {
    __rsMark?: () => void;
    __rsErr?: string[];
  }
}

/**
 * Repose les marques de <html> (`rs-js`, `data-intro`) après le passage de
 * React (ADR-099).
 *
 * Quand la page a été modifiée avant que React ne la reprenne — un détecteur
 * de Safari, une extension, un bloqueur —, React la reconstruit entièrement,
 * et efface au passage tous les attributs de <html>. Toutes les animations du
 * site dépendent de `rs-js` : sur l'iPhone de l'utilisateur, plus rien ne
 * bougeait (constaté le 2026-11-04 avec /diagnostic).
 *
 * `useLayoutEffect` : les marques sont reposées dans la même image que la
 * reconstruction, avant qu'elle ne soit peinte, et avant que le moteur des
 * apparitions ne regarde si `rs-js` est là.
 */
export function JsMark() {
  useLayoutEffect(() => {
    window.__rsMark?.();
  }, []);
  return null;
}
