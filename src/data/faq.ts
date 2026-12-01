import { areasIn, business } from "@/config/business";
import { activeOffers } from "@/data/offers";
import { commitments } from "@/data/commitments";
import { suppliers } from "@/data/services";

/**
 * FAQ — une question = une objection réelle, une réponse qui apporte une
 * information utilisable. Une question n'entre ici que si sa réponse est
 * connue. Durée, garantie, délai, horaires et tarifs sont confirmés par
 * Express PB depuis le 2026-10-30.
 */

export type FaqItem = {
  q: string;
  a: string;
  /** Mise en avant sur l'accueil (les autres restent sur /assurance). */
  home?: boolean;
};

/** La franchise offerte est une offre : elle suit `offers.ts` (ADR-011). */
const franchise = activeOffers.some((o) => o.id === "prise-en-charge")
  ? ", et votre franchise est prise en charge"
  : "";

/**
 * Qui est Express PB (2026-11-06) : d'autres sociétés portent le même nom, et la
 * recherche « Express PB » les mélangeait. Une réponse que Google et son IA
 * peuvent citer telle quelle : l'activité, la zone, et l'identité légale qui
 * distingue Express PB de ses homonymes. Faits du Kbis seulement.
 */
export const identity: FaqItem = {
  q: "Qui est Express PB ?",
  a: `${business.name} est le spécialiste du remplacement et de la réparation de pare-brise à domicile, ${areasIn} : on vient à vous, devant chez vous ou sur votre lieu de travail. Raison sociale, immatriculation et siège : à remplir.`,
  home: true,
};

export const faq: FaqItem[] = [
  identity,
  {
    q: "Mon impact peut-il être réparé, ou faut-il changer le pare-brise ?",
    a: "Cela dépend de la taille de l'éclat, de sa profondeur et de son emplacement. Un impact dans le champ de vision du conducteur, ou déjà fissuré, impose en général un remplacement. Envoyez-nous une photo sur WhatsApp : on vous répond avant de se déplacer.",
    home: true,
  },
  {
    q: "Est-ce que mon assurance paie ?",
    a: `Oui, si la garantie bris de glace figure à votre contrat : votre assurance nous règle directement, vous n'avancez rien${franchise}. Si certains frais ne sont pas couverts par votre assurance, on vous les précise avant l'intervention. Sans cette garantie, l'intervention reste possible, à votre charge, sur devis.`,
    home: true,
  },
  {
    q: "Combien coûte un pare-brise sans assurance ?",
    a: "Le prix varie beaucoup selon le modèle du véhicule et le type de vitrage. Nous faisons donc uniquement des devis personnalisés, après étude de votre demande : vous connaissez le prix avant toute intervention.",
  },
  {
    /* Formulation validée par Express PB le 2026-10-30 : aucune promesse
       générale sur le malus ni sur la prime. */
    q: "Est-ce que mon malus va augmenter ?",
    a: "En général, non : un bris de glace n'est pas un sinistre responsable, il est en général sans malus — selon votre contrat. L'évolution de votre prime au renouvellement dépend de votre contrat et de votre assureur : nous ne pouvons pas la garantir.",
    home: true,
  },
  {
    q: "Mon assureur peut-il m'imposer son réparateur ?",
    a: "Non. L'article L. 211-5-1 du Code des assurances vous laisse libre de choisir votre réparateur, et oblige votre assureur à vous le rappeler. Votre prise en charge reste la même.",
    home: true,
  },
  {
    q: "Vous recalibrez les caméras ADAS ?",
    a: "Oui. Après un remplacement de pare-brise, la caméra d'aide à la conduite est recalibrée. Nous le faisons nous-mêmes lorsque c'est possible ; pour les interventions plus complexes, nous faisons appel à un sous-traitant spécialisé.",
    home: true,
  },
  {
    q: "Quels vitrages posez-vous ?",
    a: `Nous travaillons avec les fournisseurs professionnels ${suppliers}. Les vitrages sont adaptés à votre véhicule et conformes aux exigences d'homologation applicables. Pièces et pose sont garanties ${commitments.warranty}, selon les conditions applicables.`,
  },
  {
    q: "Sous quel délai pouvez-vous intervenir, et combien de temps ça prend ?",
    a: `En moyenne sous ${commitments.delay}, selon la disponibilité des pièces et des rendez-vous. Nous intervenons ${business.hours.long}. Sur place, comptez environ ${commitments.duration} pour un remplacement de pare-brise, selon le véhicule et le recalibrage éventuel.`,
    home: true,
  },
  {
    q: "Vous intervenez où ?",
    a: `Partout ${areasIn}, à votre domicile ou sur votre lieu de travail.`,
    home: true,
  },
  {
    q: "Vous remplacez aussi les vitres latérales, la lunette arrière et les optiques ?",
    a: "Oui : nous intervenons sur tous les vitrages automobiles — pare-brise, vitres latérales, lunette arrière et optiques avant ou arrière.",
  },
  {
    q: "Comment vous joindre ?",
    a: `Par téléphone ou par WhatsApp, au ${business.phone.display}, ${business.hours.long}. C'est le même numéro pour les deux.`,
  },
];

export const faqHome = faq.filter((f) => f.home);
