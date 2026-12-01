import type { Article } from "./types";

export const declarationSinistre: Article = {
  slug: "declarer-bris-de-glace-delai-documents",
  title: "Déclarer un bris de glace : dans quel délai, et avec quels documents ?",
  seoTitle: "Déclarer un bris de glace : délai et documents",
  category: "Assurance",
  description:
    "Cinq jours ouvrés au minimum pour déclarer un bris de glace (art. L113-2 du Code des assurances), deux en cas de vol : délais et papiers à préparer.",
  lead:
    "Un impact, une vitre brisée : avant de penser à la réparation, il y a la déclaration à votre assureur. Elle se fait vite, mais dans un délai que la loi encadre. Voici ce qu'il faut savoir, et ce qu'il faut avoir sous la main.",
  publishedAt: "2026-11-05",
  updatedAt: "2026-11-05",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "Le délai : au moins cinq jours ouvrés" },
    {
      type: "p",
      text: "L'article L113-2 du Code des assurances oblige l'assuré à déclarer le sinistre dans le délai fixé par son contrat, **qui ne peut pas être inférieur à cinq jours ouvrés** à partir du moment où il en a connaissance. Votre contrat peut prévoir plus long, jamais plus court.",
    },
    {
      type: "table",
      head: ["Situation", "Délai minimal"],
      rows: [
        ["Bris de glace, accident", "5 jours ouvrés"],
        ["Vol ou tentative de vol (vitre brisée pour entrer dans le véhicule)", "2 jours ouvrés"],
      ],
      caption: "Délais minimaux prévus par l'article L113-2 ; votre contrat peut être plus favorable.",
    },
    {
      type: "callout",
      title: "Jours ouvrés",
      text: "Les jours ouvrés sont les jours où l'on travaille habituellement, en général du lundi au vendredi. Un impact découvert un vendredi soir laisse donc jusqu'au vendredi suivant.",
    },
    { type: "h2", text: "Les documents à préparer" },
    {
      type: "ul",
      items: [
        "**Votre numéro de contrat** et le nom de votre assureur.",
        "**La carte grise** (certificat d'immatriculation) du véhicule.",
        "**La date et les circonstances** : gravillon sur la route, grêle, vandalisme, vol.",
        "**Des photos** de l'impact ou de la vitre brisée, prises de près et de loin.",
        "En cas de vol ou de vandalisme, **le récépissé de dépôt de plainte**, que l'assureur demande en général.",
      ],
    },
    { type: "h2", text: "Qui déclare : vous, ou le réparateur ?" },
    {
      type: "p",
      text: "La déclaration reste votre obligation d'assuré. En pratique, pour un simple bris de glace, beaucoup de réparateurs vous accompagnent : ils vérifient votre garantie et transmettent la facture à l'assureur. Vous restez libre de choisir ce réparateur : c'est expliqué dans [libre choix du réparateur de pare-brise](/conseils/libre-choix-reparateur-pare-brise).",
    },
    { type: "h2", text: "Et si je déclare en retard ?" },
    {
      type: "p",
      text: "Un retard ne fait pas tout perdre automatiquement : l'assureur ne peut opposer la déchéance de garantie que si le contrat la prévoit et s'il prouve que ce retard lui a causé un préjudice. Le plus simple reste de déclarer dès que possible, le jour même si vous le pouvez. Pour ce que couvre la garantie, voir [bris de glace : comment l'assurance prend en charge votre pare-brise](/conseils/bris-de-glace-assurance-prise-en-charge).",
    },
    { type: "h2", text: "Avec Express PB" },
    {
      type: "p",
      text: "Express PB intervient quel que soit votre assureur, à domicile ou sur votre lieu de travail, dans sa zone d'intervention (à remplir). Nous vérifions votre garantie avec vous avant de fixer le rendez-vous. [Demander une intervention](/rendez-vous)",
    },
  ],
  faq: [
    {
      q: "Combien de temps ai-je pour déclarer un impact sur mon pare-brise ?",
      a: "Au moins cinq jours ouvrés à partir du moment où vous le découvrez (article L113-2 du Code des assurances). Votre contrat peut prévoir un délai plus long ; il ne peut pas en prévoir un plus court.",
    },
    {
      q: "Ma vitre a été brisée pendant un vol : le délai change-t-il ?",
      a: "Oui : en cas de vol ou de tentative de vol, le délai minimal est de deux jours ouvrés. Pensez aussi à déposer plainte, l'assureur demande en général le récépissé.",
    },
  ],
  sources: [
    { label: "MAIF — Délai de déclaration d'un sinistre auto (article L113-2 du Code des assurances)", url: "https://www.maif.fr/vehicule-mobilite/guide-assurance-auto/delai-declaration-sinistre" },
    { label: "Groupama — Quels délais respecter pour une déclaration de sinistre ?", url: "https://www.groupama.fr/declarer-un-sinistre/delai/" },
  ],
};
