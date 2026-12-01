/**
 * Interventions annoncées — ADR-017, élargi par ADR-032 (2026-10-25) :
 * calibrage ADAS inclus, vitres latérales et lunette arrière confirmés par
 * l'utilisateur. Optiques et recalibrage précisés le 2026-10-30. Une ligne = une information qu'on ne lit nulle part ailleurs
 * sur la page (ADR-034).
 */

import { commitments } from "@/data/commitments";

export type Service = {
  id: string;
  title: string;
  detail: string;
  icon: "windshield" | "impact" | "side" | "camera";
  /** Vitrage mis en évidence sur le plan de voiture (ADR-048). */
  zone: "windshield" | "glazing" | "adas";
  /** Durée annoncée. Absente tant qu elle n est pas confirmée (invariant 1). */
  duration?: string;
};

export const services: Service[] = [
  {
    id: "remplacement-pare-brise",
    title: "Remplacement de pare-brise",
    /* « Qualité équivalente constructeur » retirée le 2026-10-30 : Express PB
       ne l'emploiera qu'avec les justificatifs en main. */
    detail:
      "Fissure, ou impact trop grand ou dans le champ de vision. Pare‑brise neuf, adapté à votre véhicule et conforme aux exigences d'homologation.",
    icon: "windshield",
    zone: "windshield",
    duration: commitments.duration,
  },
  {
    id: "reparation-impact",
    title: "Réparation d'impact",
    detail:
      "L'éclat est comblé quand sa taille et sa position le permettent. Votre pare‑brise est conservé.",
    icon: "impact",
    zone: "windshield",
  },
  {
    id: "autres-vitrages",
    title: "Vitres, lunette arrière et optiques",
    detail:
      "Vitre latérale cassée ou forcée, lunette arrière, optique de phare avant ou arrière : remplacées sur place, comme un pare‑brise.",
    icon: "side",
    zone: "glazing",
  },
  {
    id: "calibrage-adas",
    title: "Recalibrage ADAS",
    detail:
      "Après la pose, la caméra d'aide à la conduite est recalibrée : freinage d'urgence et maintien de voie restent fiables. Nous le faisons nous‑mêmes quand c'est possible ; pour les cas plus complexes, un spécialiste partenaire s'en charge.",
    icon: "camera",
    zone: "adas",
  },
];

/** Véhicules pris en charge — tiré du flanc du van. */
export const vehicles =
  "Toutes marques : voitures, SUV et 4x4, utilitaires, véhicules anciens.";

/**
 * Liste de travail, **non publiée** : ce qu'il reste à faire confirmer par
 * Express PB avant de pouvoir l'annoncer sur le site.
 */
export const openQuestions: string[] = [
  /* Réglé le 2026-10-30 par Express PB : garantie (pièces et pose, 2 ans),
     horaires (7 j/7, 8 h – 20 h), tarifs (devis personnalisé uniquement),
     franchise (prise en charge en intégralité), villes (validées).
     Reste à fournir : */
  "Justificatifs permettant d'écrire « qualité équivalente constructeur »",
];

/**
 * Fournisseurs de vitrages — ⚠️ à fournir par Express PB. Cités tels
 * quels, sans logo : un logo de marque demande l'accord de la marque.
 */
export const supplierNames = ["[fournisseurs à remplir]"] as const;
export const suppliers =
  supplierNames.length > 1
    ? `${supplierNames.slice(0, -1).join(", ")} et ${supplierNames[supplierNames.length - 1]}`
    : supplierNames[0];
// Note : « pare‑brise » et « Alpes‑Maritimes » portent ici un trait d'union
// insécable (U+2011) là où une coupure en fin de ligne gênait la lecture.
