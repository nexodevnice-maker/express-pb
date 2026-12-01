/**
 * Les engagements d'Express PB — confirmés par le client le 2026-10-29
 * (ADR-045). Chaque valeur d'ici s'affiche à plusieurs endroits du site :
 * elle ne doit exister qu'une fois (invariant 3, étendu aux engagements).
 *
 * Rien n'entre ici sans confirmation du client. Ce qui n'est pas confirmé
 * reste dans `openQuestions` de `services.ts` et ne s'affiche pas.
 */

import { business } from "@/config/business";

export const commitments = {
  /**
   * Durée d'un remplacement de pare-brise, selon le véhicule et le
   * recalibrage éventuel. Corrigée par Express PB le 2026-10-30 (elle était
   * de « 1 h 30 à 2 h »).
   */
  duration: "[durée à remplir]",
  /** Version courte, pour les pastilles et les badges. */
  durationShort: "Durée à remplir",
  /** Garantie sur les pièces et la pose, selon les conditions applicables. */
  warranty: "[durée à remplir]",
  /**
   * Délai moyen d'intervention au démarrage de l'activité, selon la
   * disponibilité des pièces et des rendez-vous (confirmé le 2026-10-30).
   */
  delay: "[délai à remplir]",
} as const;

export type Reassurance = {
  id: string;
  /** Formulation courte, pour le bandeau défilant. */
  short: string;
  /** Phrase complète, là où il y a la place de l'expliquer. */
  long: string;
};

/**
 * Les arguments de réassurance. **Seulement ce qui est vrai** : le client a
 * explicitement confirmé le véhicule de prêt et la garantie (2026-10-29),
 * puis le délai moyen, les horaires 7 j/7 — qui englobent l'ancien « ouvert
 * le samedi » — et le recalibrage ADAS (2026-10-30). Il n'a pas retenu les
 * photos avant/après : elles ne figurent nulle part.
 */
export const reassurances: Reassurance[] = [
  {
    id: "zero",
    short: "0 € à avancer",
    long: "Avec la garantie bris de glace, vous n'avancez pas un centime : votre assureur nous paie directement.",
  },
  {
    id: "franchise",
    short: "Franchise offerte (à confirmer)",
    long: "Votre franchise bris de glace est prise en charge, sous conditions (à confirmer).",
  },
  {
    id: "domicile",
    short: "Intervention à domicile",
    long: "Chez vous ou sur votre lieu de travail. Vous n'amenez le véhicule nulle part.",
  },
  {
    id: "pret",
    short: "Véhicule de prêt (à confirmer)",
    long: "Un véhicule vous est prêté pendant l'intervention (à confirmer).",
  },
  {
    id: "delai",
    short: `Sous ${commitments.delay} en moyenne`,
    long: `On intervient en moyenne sous ${commitments.delay}, selon la disponibilité des pièces et des rendez-vous.`,
  },
  {
    id: "garantie",
    short: `Pièces et pose garanties ${commitments.warranty}`,
    long: `Les pièces et la pose sont garanties ${commitments.warranty}, selon les conditions applicables.`,
  },
  {
    id: "horaires",
    short: business.hours.short,
    long: `Disponibles ${business.hours.long}.`,
  },
  {
    id: "adas",
    short: "Recalibrage ADAS",
    long: "La caméra d'aide à la conduite est recalibrée après la pose : par nous quand c'est possible, par un spécialiste partenaire pour les cas plus complexes.",
  },
  {
    id: "marques",
    short: "Toutes marques",
    long: "Voitures, SUV et 4x4, utilitaires, véhicules anciens.",
  },
  {
    id: "assurances",
    short: "Toutes assurances",
    long: "Vous choisissez votre réparateur : votre assureur ne peut pas vous imposer le sien.",
  },
  {
    /* Formulation validée par Express PB le 2026-10-30 : aucune promesse
       générale sur le malus ni sur la prime (CONFORMITE.md). */
    id: "bonus",
    short: "En général sans malus",
    long: "Un bris de glace est en général sans malus, selon votre contrat.",
  },
];
