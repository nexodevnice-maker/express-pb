/**
 * Offres commerciales — données isolées et désactivables en une ligne (ADR-011).
 *
 * Règles non négociables :
 *  - jamais dans le <title>, le H1 ou la meta description principale ;
 *  - toujours accompagnées de leurs conditions ;
 *  - les conditions sont celles que les supports du client formulent, pas
 *    une reformulation avantageuse. Ce qui manque est marqué comme manquant.
 *
 * Pour tout éteindre : passer `offersEnabled` à false.
 */

export const offersEnabled = true;

/** Dernière relecture juridique de ces formulations. */
export const lastLegalCheck =
  "2026-11-03 (veille : aucune loi adoptée ; franchise offerte licite sous conditions selon un avocat, sept. 2026 — voir CONFORMITE §1 ; Claude n'est pas juriste)";

export type Offer = {
  id: string;
  enabled: boolean;
  title: string;
  /** Le montant mis en scène, quand l'offre en a un. */
  amount?: number;
  /** Ce que le client gagne, en une phrase, sans superlatif. */
  claim: string;
  /** Conditions telles qu'annoncées par les supports. */
  conditions: string[];
  /**
   * La condition qui reste visible sur la carte, quand les autres sont
   * repliées sous « Voir les conditions » (ADR-058) : un index dans
   * `conditions`, pas un second texte — une condition ne s'écrit qu'une fois.
   */
  essential: number;
  /** Ce qui reste à faire préciser par Express PB. Interne, non publié. */
  toClarify: string[];
};

/* ⚠️ Offres reprises du modèle : montants et conditions à confirmer par Express PB. */
export const offers: Offer[] = [
  {
    id: "prise-en-charge",
    enabled: true,
    title: "Franchise offerte",
    /* Précisé par Express PB le 2026-10-30 : franchise prise en charge dans
       son intégralité ; si elle est très élevée, ce qui reste à offrir en
       plus diminue. Étudié au cas par cas. */
    claim:
      "Votre franchise bris de glace est prise en charge dans son intégralité : vous ne la payez pas.",
    conditions: [
      "Être assuré pour le véhicule concerné",
      "Avoir la garantie bris de glace à votre contrat d'assurance",
      "L'intervention est réglée directement entre Express PB et votre assurance",
      "Si votre franchise est très élevée, le montant qui vous reste offert en plus peut être moins important : chaque dossier est étudié au cas par cas",
    ],
    essential: 1,
    toClarify: [],
  },
  {
    id: "jusqu-a-400",
    enabled: true,
    title: "Jusqu'à [montant à remplir]",
    claim:
      "Selon la prise en charge de votre assurance et le montant de votre franchise, jusqu'à [montant à remplir] vous sont offerts.",
    conditions: [
      "Être assuré pour le véhicule concerné",
      "Avoir la garantie bris de glace à votre contrat d'assurance",
      "Le montant dépend de la prise en charge de votre assurance et de votre franchise : il est fixé au cas par cas, ce n'est pas un montant garanti",
      "Versé par virement, en carte cadeau ou en objet de cette valeur, à votre choix",
    ],
    essential: 2,
    toClarify: ["Quand le montant est versé"],
  },
  {
    id: "parrainage",
    enabled: true,
    title: "Parrainage : [montant à remplir]",
    claim:
      "Pour chaque personne que vous nous recommandez et qui remplace son vitrage chez Express PB, vous recevez [montant à remplir].",
    conditions: [
      "La personne recommandée réalise effectivement son remplacement de vitrage chez Express PB",
      "Elle précise qu'elle vient de votre part, pour que nous puissions le vérifier",
      "Le montant vous est remis par virement, en carte cadeau ou en objet de cette valeur, à votre choix",
      "À demander dans le mois qui suit votre dernier parrainage validé : passé ce délai, le montant est perdu",
      "Nombre de parrainages illimité",
    ],
    essential: 1,
    toClarify: [],
  },
];

export const activeOffers = offersEnabled
  ? offers.filter((o) => o.enabled)
  : [];

/**
 * La carte de fidélité (ADR-077), barème fixé par Express PB le 2026-10-31 :
 * 1 parrainage = 10 points = 100 €, et 10 parrainages = 100 points = 1 000 €.
 * Les points comptent les 100 € du parrainage : ils ne s'y ajoutent pas. Elle
 * vit dans l'espace client, pas dans `offers`, et s'éteint de la même façon.
 */
export const loyalty = {
  enabled: true,
  pointsPerClient: 10,
  eurosPerPoint: 10,
  /** Les dix cases de la carte. */
  goalPoints: 100,
  /** Condition fixée par Express PB le 2026-10-31. */
  validityMonths: 1,
  rewardModes: [
    { id: "virement", label: "Virement bancaire" },
    { id: "cheque-cadeau", label: "Carte cadeau" },
    { id: "objet", label: "Un objet de cette valeur" },
  ],
  conditions: [
    "10 points pour chaque personne que vous nous amenez par le parrainage, une fois son vitrage remplacé chez Express PB",
    "Barème à confirmer par Express PB : 10 points par parrainage validé",
    "Une personne ne compte qu'une fois, même si elle revient pour un autre vitrage",
    "Les points sont ajoutés par Express PB quand il confirme l'intervention",
    "Vos points sont valables 1 mois après votre dernier parrainage validé : un nouveau parrainage validé repousse la date, et passé ce délai ils sont perdus",
    "Vous demandez vos euros pendant cette période : par virement, en carte cadeau ou en objet de cette valeur",
  ],
};

export const loyaltyEuros = (points: number) =>
  String(points * loyalty.eurosPerPoint).replace(/\B(?=(\d{3})+$)/g, "\u202f") + "\u00a0€";

export const loyaltyEnabled = offersEnabled && loyalty.enabled;
