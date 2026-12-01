import type { Article } from "./types";

export const adas: Article = {
  slug: "recalibrage-camera-adas-pare-brise",
  title: "Recalibrage ADAS après un changement de pare-brise : pourquoi c'est indispensable",
  seoTitle: "Recalibrage ADAS après changement de pare-brise",
  category: "Sécurité",
  description:
    "La caméra fixée au pare-brise doit être recalibrée après son remplacement : calibrage statique ou dynamique, systèmes concernés, ce qu'il faut vérifier.",
  lead:
    "Sur la plupart des voitures récentes, une caméra est fixée derrière le pare-brise, au niveau du rétroviseur. Elle pilote le freinage d'urgence, l'alerte de franchissement de ligne ou la lecture des panneaux. Quand on change le pare-brise, elle doit être recalibrée.",
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-03",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "Ce que fait la caméra du pare-brise" },
    {
      type: "p",
      text: "Les systèmes d'aide à la conduite, ou ADAS, s'appuient sur une caméra qui regarde la route à travers le pare-brise. Elle repère les obstacles, les marquages au sol et les panneaux, puis déclenche une alerte ou une action automatique :",
    },
    {
      type: "ul",
      items: [
        "le freinage d'urgence automatique ;",
        "l'alerte et l'assistance au maintien dans la voie ;",
        "la reconnaissance des panneaux de signalisation ;",
        "selon les véhicules, les feux de route automatiques ou le régulateur adaptatif.",
      ],
    },
    { type: "h2", text: "Pourquoi un nouveau pare-brise impose un recalibrage" },
    {
      type: "p",
      text: "La caméra est réglée pour voir la route sous un angle précis. Un nouveau pare-brise, même parfaitement posé, déplace légèrement son support : un écart minime suffit pour que la caméra estime mal une distance ou la position d'une ligne. Le recalibrage remet la caméra dans l'axe prévu par le constructeur.",
    },
    {
      type: "callout",
      title: "Un voyant éteint ne prouve rien",
      text: "Une caméra mal calibrée n'affiche pas toujours d'alerte. Le système peut sembler fonctionner tout en réagissant trop tard, ou à tort. C'est pour cela que le recalibrage se fait après chaque remplacement, quand le constructeur le prévoit.",
    },
    { type: "h2", text: "Calibrage statique ou dynamique" },
    {
      type: "p",
      text: "La méthode dépend des préconisations du constructeur du véhicule :",
    },
    {
      type: "table",
      head: ["Méthode", "Comment", "Où"],
      rows: [
        ["Statique", "Le véhicule est immobile ; la caméra est réglée face à une cible, avec un outil de diagnostic", "Sur place, sans rouler"],
        ["Dynamique", "La caméra se recalibre en roulant, dans des conditions définies par le constructeur", "Sur route"],
      ],
    },
    {
      type: "p",
      text: "Certains véhicules demandent l'une, d'autres l'autre, parfois les deux.",
    },
    { type: "h2", text: "Chez Express PB" },
    {
      type: "p",
      text: "Après la pose, nous recalibrons la caméra nous-mêmes quand c'est possible, sur place. Pour les cas plus complexes, un spécialiste partenaire s'en charge. Le recalibrage fait partie de l'intervention : un remplacement de pare-brise dure 2 à 3 h selon le véhicule et ce recalibrage. Avec une garantie bris de glace, il est réglé par votre assurance avec le pare-brise.",
    },
    {
      type: "p",
      text: "Pour tout le déroulé, voir [remplacement de pare-brise à domicile : comment se passe l'intervention](/conseils/remplacement-pare-brise-domicile-deroulement).",
    },
  ],
  faq: [
    {
      q: "Comment savoir si ma voiture a une caméra ADAS ?",
      a: "Regardez derrière le rétroviseur intérieur, côté extérieur : un boîtier noir fixé au pare-brise, avec une petite zone dégagée dans la sérigraphie, signale une caméra. Indiquez votre plaque à la demande : on vérifie avec vous.",
    },
    {
      q: "La réparation d'un impact demande-t-elle un recalibrage ?",
      a: "Non. La réparation se fait sans déposer le pare-brise : la caméra ne bouge pas. Seul un remplacement impose le recalibrage.",
    },
  ],
  sources: [
    { label: "Carglass Suisse — Recalibration of driver assistance cameras (ADAS)", url: "https://carglass.ch/en/recalibration-driver-assistance-cameras-adas" },
  ],
};
