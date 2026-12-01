import { commitments } from "@/data/commitments";
import type { Article } from "./types";

/**
 * Le prix d'un pare-brise (ADR-120). Sujet le plus recherché du secteur
 * (« prix changement pare brise », « prix pare brise » : 1 600 recherches par
 * mois chacun, mesure Google Ads du 2026-11-09).
 *
 * Règle n°1 du projet : Express PB n'a donné aucun tarif. Tous les montants de
 * cet article sont des ordres de grandeur **publiés par des tiers**, cités et
 * datés ; le tableau dit en toutes lettres que ce ne sont pas les tarifs de
 * Express PB. Aucune offre (ADR-011).
 */
export const prixPareBrise: Article = {
  slug: "prix-pare-brise-remplacement-reparation",
  title: "Prix d'un pare-brise : remplacement, réparation d'impact, avec ou sans assurance",
  seoTitle: "Prix d'un pare-brise : remplacement et réparation",
  category: "Assurance",
  description:
    "Combien coûte un pare-brise ? Les ordres de grandeur publiés pour un remplacement et une réparation d'impact, et ce qui reste à payer avec l'assurance.",
  lead:
    "« Combien ça coûte ? » est la première question, et la plus difficile : le prix d'un pare-brise varie du simple au quadruple selon le véhicule. Voici les ordres de grandeur publiés par les assureurs et la presse spécialisée, ce qui fait monter la facture, et ce qui reste réellement à votre charge.",
  summary: [
    "Réparer un impact coûte, selon les sources publiques, de 50 à 150 € ; avec une garantie bris de glace, c'est le plus souvent pris en charge.",
    "Remplacer un pare-brise : de 250 à 500 € pour un vitrage courant, 300 à 600 € pour un pare-brise chauffant, 1 000 € et plus sur certains modèles (Groupama, mai 2025).",
    "Le tarif constructeur moyen des pare-brise suivis par l'observatoire SRA est passé de 484 € à 605 € TTC entre 2022 et 2025, soit + 25 %.",
    "Avec la garantie bris de glace, il ne vous reste que la franchise prévue au contrat, s'il y en a une.",
    "Express PB ne publie pas de grille : le prix dépend du véhicule, et un devis personnalisé vous est donné avant toute intervention.",
  ],
  publishedAt: "2026-11-09",
  updatedAt: "2026-11-09",
  readingMinutes: 7,
  body: [
    { type: "h2", text: "Réparation d'impact : de 50 à 150 € selon les sources" },
    {
      type: "p",
      text: "Réparer un impact, c'est injecter une résine dans l'éclat : pas de pièce à commander, une intervention courte. Les prix publiés s'en ressentent. Le comparateur de garages Vroomly situe la réparation d'un impact **entre 50 € et 150 €** en moyenne, et autour de 100 € quand on n'a pas de garantie bris de glace.",
    },
    {
      type: "p",
      text: "Avec une garantie bris de glace, la réparation est prise en charge par l'assureur, souvent sans franchise : il a tout intérêt à régler une réparation plutôt qu'un pare-brise. Vérifiez la ligne « bris de glace » de votre contrat, ou faites-le avec nous au moment de la demande.",
    },
    {
      type: "callout",
      title: "Réparer coûte toujours moins que remplacer",
      text: "Un impact réparable aujourd'hui peut imposer un remplacement dans quelques semaines s'il fissure. [Savoir si votre impact se répare](/conseils/impact-pare-brise-reparable-ou-remplacement).",
    },
    { type: "h2", text: "Remplacement : de 250 € à plus de 1 000 €" },
    {
      type: "p",
      text: "Pour un remplacement, l'assureur Groupama retient un budget moyen compris **entre 250 € et 500 €** pour un pare-brise, d'après les tarifs de deux réseaux nationaux relevés en avril 2025, auquel s'ajoute la main-d'œuvre. Les vitrages spécifiques coûtent plus cher : un pare-brise chauffant se situe en moyenne entre 300 € et 600 €, et certains modèles atteignent 1 000 €, voire 2 000 €.",
    },
    {
      type: "table",
      caption:
        "Ordres de grandeur publiés par des tiers, pour se repérer. Ce ne sont pas les tarifs d'Express PB, qui établit un devis par véhicule.",
      head: ["Intervention", "Ordre de grandeur publié", "Source"],
      rows: [
        ["Réparation d'un impact", "50 à 150 €", "Vroomly, juillet 2023"],
        ["Pare-brise courant (pièce)", "250 à 500 €", "Groupama, mai 2025"],
        ["Pare-brise chauffant (pièce)", "300 à 600 €", "Groupama, mai 2025"],
        ["Vitrages très équipés ou haut de gamme (pièce)", "1 000 à 2 000 €", "Groupama, mai 2025"],
        ["Tarif constructeur moyen d'un pare-brise neuf", "605 € TTC au 2e trimestre 2025", "SRA, cité par L'Argus de l'assurance"],
      ],
    },
    { type: "h2", text: "Pourquoi les prix montent" },
    {
      type: "p",
      text: "L'observatoire SRA (Sécurité et réparation automobiles), qui suit le prix des pièces pour les assureurs, a mesuré une hausse moyenne de **25 % en trois ans** des tarifs constructeurs des pare-brise : de 484 € TTC au premier trimestre 2022 à 605 € TTC au deuxième trimestre 2025, rapporte L'Argus de l'assurance.",
    },
    {
      type: "p",
      text: "La raison tient au pare-brise lui-même, qui n'est plus une simple vitre :",
    },
    {
      type: "ul",
      items: [
        "**La caméra d'aide à la conduite** : fixée derrière le verre, elle impose un pare-brise compatible et un [recalibrage après la pose](/conseils/recalibrage-camera-adas-pare-brise).",
        "**Les équipements intégrés** : capteur de pluie et de luminosité, dégivrage, affichage tête haute, couche athermique ou acoustique. [Reconnaître ces vitrages](/conseils/pare-brise-athermique-chauffant-acoustique).",
        "**La taille et la forme** : un pare-brise panoramique ou très incliné coûte plus cher à fabriquer et à poser.",
        "**Le modèle** : sur un véhicule récent ou peu diffusé, le choix de pièces est plus étroit.",
      ],
    },
    { type: "h2", text: "Avec une assurance : ce qui reste à votre charge" },
    {
      type: "p",
      text: "Si la garantie bris de glace figure à votre contrat, l'assureur règle le réparateur, et il ne vous reste que **la franchise**, quand le contrat en prévoit une. Groupama donne deux exemples : avec une franchise fixe de 100 € et une facture de 470 €, l'assureur verse 370 € et 100 € restent à charge ; avec une franchise de 10 % du montant, le reste à charge est de 47 €.",
    },
    {
      type: "p",
      text: "Un bris de glace n'est en général pas un sinistre responsable : il est en général sans malus, selon votre contrat. Le détail : [comment l'assurance prend en charge le pare-brise](/conseils/bris-de-glace-assurance-prise-en-charge) et [déclarer un bris de glace](/conseils/declarer-bris-de-glace-delai-documents).",
    },
    {
      type: "p",
      text: "Vous restez libre de choisir votre réparateur, quel que soit le réseau que propose votre assureur : [ce que dit la loi](/conseils/libre-choix-reparateur-pare-brise).",
    },
    { type: "h2", text: "Sans assurance : un devis avant tout" },
    {
      type: "p",
      text: "Sans garantie bris de glace, l'intervention reste possible, à votre charge. Le prix varie tellement d'un véhicule à l'autre qu'une grille n'aurait pas de sens : demandez un devis écrit. Il doit préciser :",
    },
    {
      type: "ul",
      items: [
        "le vitrage posé et ses équipements (capteur de pluie, caméra, chauffant, acoustique…) ;",
        "la pose, les joints et la colle ;",
        "le recalibrage de la caméra d'aide à la conduite, s'il est nécessaire ;",
        "la garantie sur les pièces et sur la pose.",
      ],
    },
    { type: "h2", text: "Chez Express PB" },
    {
      type: "p",
      text: `Express PB établit uniquement des devis personnalisés : vous connaissez le prix avant toute intervention. Avec la garantie bris de glace, votre assureur nous règle directement et vous n'avancez rien ; si certains frais ne sont pas couverts, on vous les précise avant de venir. Pièces et pose sont garanties ${commitments.warranty}, selon les conditions applicables. [Demander un devis](/rendez-vous), ou lire la page [Assurance et prix](/assurance).`,
    },
  ],
  faq: [
    {
      q: "Combien coûte un pare-brise sans assurance ?",
      a: "Les ordres de grandeur publiés vont de 250 à 500 € pour un pare-brise courant, et jusqu'à 1 000 € ou plus pour un vitrage très équipé, hors main-d'œuvre (Groupama, mai 2025). Le prix exact dépend du véhicule : Express PB vous remet un devis personnalisé avant toute intervention.",
    },
    {
      q: "La réparation d'un impact est-elle gratuite ?",
      a: "Avec une garantie bris de glace, elle est le plus souvent prise en charge par l'assureur, parfois sans franchise : cela dépend de votre contrat. Sans cette garantie, les prix publiés vont de 50 à 150 €.",
    },
    {
      q: "Pourquoi le pare-brise d'une voiture récente coûte-t-il plus cher ?",
      a: "Parce qu'il porte des équipements : caméra d'aide à la conduite, capteurs, dégivrage, affichage tête haute. L'observatoire SRA a mesuré une hausse moyenne de 25 % des tarifs constructeurs entre 2022 et 2025.",
    },
    {
      q: "Dois-je avancer l'argent ?",
      a: "Avec la garantie bris de glace, non : chez Express PB, votre assureur nous règle directement. Sans cette garantie, l'intervention est à votre charge, sur devis.",
    },
  ],
  sources: [
    {
      label: "Groupama — Que faire en cas de pare-brise fissuré ? (mis à jour le 5 mai 2025)",
      url: "https://www.groupama.fr/assurance-auto/conseils/pare-brise-fissure/",
    },
    {
      label: "L'Argus de l'assurance — Réparation auto : les prix des pare-brise neufs ont fortement augmenté (étude SRA)",
      url: "https://www.argusdelassurance.com/assurance-dommages/auto/bris-de-glace-les-constructeurs-ont-fortement-augmente-les-prix-des-pare-brise.236198",
    },
    {
      label: "Vroomly — Impact sur le pare-brise : réparation et prix (19 juillet 2023)",
      url: "https://www.vroomly.com/blog/impact-sur-le-pare-brise-reparation-et-prix/",
    },
  ],
};
