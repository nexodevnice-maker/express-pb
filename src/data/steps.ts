/**
 * Comment ça se passe. Le délai moyen vient de `commitments.ts`, confirmé
 * par Express PB le 2026-10-30.
 * Deux phrases courtes par étape, rien qui se répète ailleurs (ADR-034).
 */

import { commitments } from "@/data/commitments";

export type Step = {
  n: number;
  title: string;
  body: string;
};

export const steps: Step[] = [
  {
    n: 1,
    title: "Vous décrivez le dégât",
    body: "Par le formulaire, ou par une photo sur WhatsApp. On vous dit si l'impact se répare ou s'il faut remplacer.",
  },
  {
    n: 2,
    title: "On vérifie votre assurance",
    body: `Ensemble, au téléphone. Puis on fixe le créneau qui vous arrange : en moyenne sous ${commitments.delay}, selon les pièces.`,
  },
  {
    n: 3,
    title: "On arrive avec le matériel",
    body: "Chez vous ou au travail. Pas de garage, pas d'immobilisation.",
  },
  {
    n: 4,
    title: "Tout est fait sur place",
    body: "Pose ou réparation, puis recalibrage ADAS si votre véhicule en a besoin. On repart avec l'ancien vitrage.",
  },
];
