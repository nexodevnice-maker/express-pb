import type { Article } from "./types";

export const premiersGestes: Article = {
  slug: "que-faire-apres-impact-pare-brise",
  title: "Impact sur le pare-brise : les bons gestes dans les premières heures",
  seoTitle: "Impact sur le pare-brise : que faire tout de suite ?",
  category: "Impact et fissure",
  description:
    "Un gravillon vient de toucher votre pare-brise ? Photo, chauffage, assurance : les gestes qui évitent qu'un impact réparable devienne une fissure.",
  lead:
    "Un claquement sec sur l'autoroute, et une petite étoile sur le verre. À ce stade, l'impact se répare souvent. Ce que vous faites dans les heures et les jours qui suivent décide s'il le restera.",
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-03",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "1. Regardez où il se trouve, et prenez-le en photo" },
    {
      type: "p",
      text: "Arrêtez-vous dès que c'est possible et regardez l'impact : sa taille, sa position par rapport à vos yeux de conducteur, sa distance du bord. Prenez deux photos : une de près, avec une pièce de monnaie à côté pour l'échelle, une de loin pour situer l'impact sur le pare-brise. Les assureurs recommandent de photographier les dégâts dès leur découverte : ces images serviront aussi à votre déclaration.",
    },
    {
      type: "p",
      text: "Les critères qui rendent un impact réparable sont détaillés dans [impact réparable ou remplacement](/conseils/impact-pare-brise-reparable-ou-remplacement). Le plus simple reste d'envoyer la photo : on vous dit s'il se répare avant de se déplacer.",
    },
    { type: "h2", text: "2. Évitez les chocs de température" },
    {
      type: "p",
      text: "Un pare-brise déjà endommagé réagit plus facilement aux chocs thermiques, c'est-à-dire aux écarts brusques de température entre l'intérieur et l'extérieur, ou entre le verre et un liquide. C'est la première cause qui transforme un petit impact en fissure.",
    },
    {
      type: "ul",
      items: [
        "**Pas de chauffage à fond** au démarrage par un matin froid : montez la température progressivement.",
        "**Jamais d'eau chaude** sur un pare-brise givré : un grattoir, doucement, ou un dégivrant prévu pour les pare-brise.",
        "**Même logique en été** : sur un pare-brise brûlant après une journée au soleil, évitez d'envoyer d'emblée la climatisation au plus froid sur le verre.",
      ],
    },
    {
      type: "p",
      text: "Le mécanisme est expliqué en détail dans [chaleur, froid, climatisation : pourquoi un impact se transforme en fissure](/conseils/pare-brise-chaleur-froid-choc-thermique).",
    },
    { type: "h2", text: "3. Vérifiez votre garantie bris de glace" },
    {
      type: "p",
      text: "Regardez si la garantie bris de glace figure à votre contrat d'assurance auto. Le bris de glace se déclare en général dans les 5 jours ouvrés qui suivent sa découverte. Avec cette garantie, la réparation d'un impact est souvent prise en charge, et vous restez libre de choisir votre réparateur : voir [comment l'assurance prend en charge le pare-brise](/conseils/bris-de-glace-assurance-prise-en-charge) et [le libre choix du réparateur](/conseils/libre-choix-reparateur-pare-brise).",
    },
    { type: "h2", text: "4. Ne laissez pas traîner" },
    {
      type: "p",
      text: "Les vibrations de la route, les nids-de-poule et les écarts de température font travailler l'impact. Tant qu'il est petit et qu'aucune fissure n'en part, une injection de résine suffit et votre pare-brise est conservé. Une fois la fissure partie, seul le remplacement est possible.",
    },
    {
      type: "callout",
      title: "On vient à vous",
      text: "Envoyez la photo sur WhatsApp ou par le [formulaire de demande](/rendez-vous) : on vous dit si l'impact se répare, et on intervient chez vous ou au travail. Voir la [réparation d'impact](/prestations/reparation-impact-pare-brise).",
    },
  ],
  faq: [
    {
      q: "Peut-on continuer à rouler avec un impact ?",
      a: "Un petit impact placé hors du champ de vision ne vous empêche pas de rouler, mais il peut s'étendre à tout moment, surtout avec les écarts de température. Plus il est traité tôt, plus il a de chances de rester réparable.",
    },
    {
      q: "Faut-il déclarer un simple impact à son assurance ?",
      a: "Si vous souhaitez une prise en charge, oui : le bris de glace se déclare en général dans les 5 jours ouvrés. La réparation d'un impact est souvent prise en charge par la garantie bris de glace, selon votre contrat.",
    },
  ],
  sources: [
    {
      label: "Ornikar — Vitre cassée : comment fonctionne l'assurance auto ? (photos, délai de 5 jours ouvrés)",
      url: "https://www.ornikar.com/assurance-auto/sinistre/circonstances/vitre-cassee-voiture",
    },
    {
      label: "iDGARAGES — Chocs thermiques et pare-brise",
      url: "https://www.idgarages.com/fr-fr/prestations/remplacement-pare-brise/chocs-thermiques-pare-brise",
    },
  ],
};
