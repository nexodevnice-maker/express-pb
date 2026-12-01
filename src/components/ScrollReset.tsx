"use client";

import { useEffect } from "react";

/**
 * Atterrir sur le hero, quoi qu'il arrive (ADR-028).
 *
 * Par défaut, un navigateur **restaure la position de défilement** au
 * rechargement : on recharge le site et on se retrouve au milieu de la FAQ.
 * On désactive cette restauration et on remonte en haut.
 *
 * Une seule exception, délibérée : si l'URL porte une ancre (`#demande`,
 * `#faq`…), on ne touche à rien — quelqu'un qui ouvre un lien vers une
 * section précise doit atterrir sur cette section.
 */
export function ScrollReset() {
  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, []);

  return null;
}
