import type { InsuranceState, PartState } from "@/lib/suivi-store";

/**
 * Réglages de Express Gestion, l'espace de gestion (ADR-104). Ce sont des réglages
 * d'outil, jamais des promesses faites aux clients : rien d'ici ne paraît sur
 * le site public. À ajuster librement.
 */

/** Une demande « à confirmer » sans réponse depuis ce délai est dite oubliée. */
export const FORGOTTEN_AFTER_MS = 2 * 60 * 60 * 1000;

/** Pas d'alerte la nuit : celle qui tomberait entre 21 h et 8 h part à 8 h. */
export const QUIET_HOURS = { from: 21, to: 8 } as const;

/** Un dossier d'assurance sans nouvelle depuis ce nombre de jours est à relancer. */
export const INSURANCE_NUDGE_DAYS = 7;

export const INSURANCE_STEPS: Record<
  InsuranceState,
  { label: string; tone: "wait" | "go" | "done" | "off"; next?: InsuranceState; nextLabel?: string }
> = {
  "a-declarer": { label: "À déclarer", tone: "wait", next: "declare", nextLabel: "Sinistre déclaré" },
  declare: { label: "Déclaré", tone: "go", next: "accord", nextLabel: "Accord reçu" },
  accord: { label: "Accord reçu", tone: "go", next: "paye", nextLabel: "Paiement reçu" },
  paye: { label: "Payé", tone: "done" },
  refus: { label: "Refusé", tone: "off" },
};

export const INSURANCE_ORDER: InsuranceState[] = ["a-declarer", "declare", "accord", "paye", "refus"];

/**
 * Une intervention confirmée dans ce nombre de jours (aujourd'hui compris) dont
 * la pièce n'est pas reçue est signalée au planning (ADR-112).
 */
export const PART_WARN_DAYS = 3;

export const PART_STEPS: Record<PartState, { label: string; tone: "wait" | "go" | "done"; next?: PartState; nextLabel?: string }> = {
  "a-commander": { label: "À commander", tone: "wait", next: "commandee", nextLabel: "Commandée" },
  commandee: { label: "Commandée", tone: "go", next: "recue", nextLabel: "Reçue" },
  recue: { label: "Reçue", tone: "done" },
};

export const PART_ORDER: PartState[] = ["a-commander", "commandee", "recue"];

/** Les motifs d'un ajout ou d'un retrait de points à la main. */
export const POINT_REASONS = [
  "Geste commercial",
  "Parrainage reçu hors du site",
  "Correction d'une erreur",
  "Autre",
] as const;
