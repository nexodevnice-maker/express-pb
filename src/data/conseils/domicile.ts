import { business } from "@/config/business";
import { commitments } from "@/data/commitments";
import { suppliers } from "@/data/services";
import type { Article } from "./types";

export const domicile: Article = {
  slug: "remplacement-pare-brise-domicile-deroulement",
  title: "Remplacement de pare-brise à domicile : comment se passe l'intervention",
  seoTitle: "Remplacement de pare-brise à domicile : le déroulé",
  category: "Intervention",
  description:
    "De la photo de l'impact à la pose du pare-brise neuf chez vous : les étapes, la durée, l'assurance et le recalibrage ADAS, avant l'intervention.",
  lead:
    "Faire remplacer son pare-brise sans aller au garage, c'est possible : le technicien vient avec le pare-brise et le matériel, chez vous ou sur votre lieu de travail. Voici comment se déroule une intervention Express PB, du premier message à la remise des clés.",
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-03",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "1. Vous décrivez le dégât" },
    {
      type: "p",
      text: "Par le formulaire de demande, ou par une photo envoyée sur WhatsApp. Avec la photo, on vous dit déjà si l'impact se répare ou s'il faut remplacer le pare-brise. Votre plaque d'immatriculation nous permet de commander le bon vitrage, avec ou sans capteur de pluie, dégivrage ou caméra.",
    },
    { type: "h2", text: "2. On vérifie votre assurance et on fixe le créneau" },
    {
      type: "p",
      text: `Ensemble, au téléphone : votre garantie bris de glace, votre franchise, et le créneau qui vous arrange. Nous intervenons ${business.hours.long}, en moyenne sous ${commitments.delay} selon la disponibilité des pièces et des rendez-vous.`,
    },
    { type: "h2", text: "3. On vient chez vous, avec le matériel" },
    {
      type: "p",
      text: "Devant chez vous, sur le parking de votre résidence ou de votre entreprise : vous n'amenez le véhicule nulle part. Dites-nous où il est stationné ; on vérifie avec vous que l'intervention peut s'y faire. Un véhicule de prêt vous est proposé pendant l'intervention.",
    },
    { type: "h2", text: "4. Pose, recalibrage, et c'est fini" },
    {
      type: "ul",
      items: [
        "Dépose de l'ancien pare-brise et préparation de la feuillure.",
        `Pose du pare-brise neuf, adapté à votre véhicule et conforme aux exigences d'homologation. Nos fournisseurs : ${suppliers}.`,
        "Recalibrage de la caméra d'aide à la conduite si votre véhicule en est équipé : par nous quand c'est possible, par un spécialiste partenaire pour les cas complexes.",
        "On repart avec l'ancien vitrage.",
      ],
    },
    {
      type: "table",
      head: ["En résumé", ""],
      rows: [
        ["Durée d'un remplacement", `${commitments.duration}, selon le véhicule et le recalibrage`],
        ["Délai moyen d'intervention", `${commitments.delay}, selon les pièces et les rendez-vous`],
        ["Disponibilité", business.hours.long],
        ["Garantie", `Pièces et pose garanties ${commitments.warranty}, selon les conditions applicables`],
        ["Avec la garantie bris de glace", "0 € à avancer : votre assurance nous règle directement"],
      ],
    },
    { type: "h2", text: "Et si ce n'est qu'un impact ?" },
    {
      type: "p",
      text: "S'il est petit et bien placé, il se répare par injection de résine, sans changer le pare-brise ni recalibrer la caméra. Les critères sont détaillés dans [impact sur le pare-brise : réparable ou à remplacer ?](/conseils/impact-pare-brise-reparable-ou-remplacement).",
    },
    {
      type: "callout",
      title: "Où intervenons-nous ?",
      text: "Zone d'intervention à remplir. Voir [la zone d'intervention](/pare-brise).",
    },
  ],
  faq: [
    {
      q: "Peut-on remplacer un pare-brise sous la pluie ?",
      a: "La pose demande de garder la feuillure et la colle au sec. Par mauvais temps, l'intervention se fait à l'abri (garage, parking couvert) ou se décale : on en parle ensemble au moment de fixer le créneau.",
    },
    {
      q: "Combien de temps dure un remplacement de pare-brise à domicile ?",
      a: `${commitments.duration} selon le véhicule et le recalibrage éventuel de la caméra. La réparation d'un impact est bien plus courte.`,
    },
  ],
  sources: [],
};
