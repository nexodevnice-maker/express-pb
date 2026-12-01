import type { Article } from "./types";

export const feuilleteTrempe: Article = {
  slug: "verre-feuillete-ou-trempe-voiture",
  title: "Verre feuilleté ou verre trempé : pourquoi le pare-brise se répare, et pas la vitre latérale",
  seoTitle: "Verre feuilleté ou trempé : la différence en voiture",
  category: "Vitrages",
  description:
    "Le pare-brise est en verre feuilleté, les vitres latérales le plus souvent en verre trempé : ce que ça change quand le verre casse, et pour la réparation.",
  lead:
    "Un gravillon sur le pare-brise laisse une petite étoile ; le même choc sur une vitre latérale la fait voler en éclats. Ce n'est pas le même verre, et c'est ce qui décide entre réparation et remplacement.",
  publishedAt: "2026-11-03",
  updatedAt: "2026-11-03",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "Le pare-brise : du verre feuilleté" },
    {
      type: "p",
      text: "Un verre feuilleté assemble au moins deux feuilles de verre séparées par un film intercalaire en plastique, le plus souvent en PVB (poly(butyral vinylique)). Même cassé, il ne se désagrège pas : le film est fait pour retenir les morceaux. Les pare-brise sont obligatoirement en verre feuilleté depuis 1983, pour réduire le risque de blessure en cas d'accident.",
    },
    {
      type: "p",
      text: "C'est ce qui rend la réparation possible : un gravillon n'entame que la feuille extérieure, et l'éclat peut être comblé par une résine. Les conditions : [impact réparable ou remplacement](/conseils/impact-pare-brise-reparable-ou-remplacement).",
    },
    { type: "h2", text: "Les vitres latérales : le plus souvent du verre trempé" },
    {
      type: "p",
      text: "Le verre trempé est chauffé puis refroidi brutalement pendant sa fabrication. Il devient deux à cinq fois plus résistant qu'un verre ordinaire, mais pas incassable. Quand il cède, il éclate en de nombreux petits morceaux peu tranchants. Et une fois trempé, il ne peut plus être recoupé, façonné ni percé : une vitre trempée abîmée ne se répare pas, elle se remplace.",
    },
    { type: "h2", text: "La lunette arrière" },
    {
      type: "p",
      text: "La lunette arrière n'est pas soumise à l'obligation du verre feuilleté et peut être en verre trempé. C'est pourquoi, cassée, elle tombe souvent en milliers de morceaux : voir [lunette arrière cassée](/conseils/lunette-arriere-cassee).",
    },
    { type: "h2", text: "Ce que ça change pour vous" },
    {
      type: "table",
      head: ["Vitrage", "Verre", "Réparable ?"],
      rows: [
        ["Pare-brise", "Feuilleté (obligatoire) : il tient sous le choc", "Oui, si l'impact est petit et bien placé"],
        ["Vitre latérale", "Le plus souvent trempé : il éclate", "Non, elle se remplace"],
        ["Lunette arrière", "Feuilleté ou trempé", "Trempée : non, elle se remplace"],
      ],
    },
    {
      type: "p",
      text: "Certains véhicules ont aussi des vitres latérales feuilletées, notamment pour l'isolation acoustique : la référence du vitrage, gravée dans un coin, permet de le savoir. Comment la lire : [homologation et équipements du pare-brise](/conseils/homologation-equipements-pare-brise).",
    },
    {
      type: "callout",
      title: "Pare-brise, vitres, lunette : on vient à vous",
      text: "Voir le [remplacement de pare-brise](/prestations/remplacement-pare-brise), la [réparation d'impact](/prestations/reparation-impact-pare-brise) et les [vitres et lunette arrière](/prestations/vitre-laterale-lunette-arriere).",
    },
  ],
  faq: [
    {
      q: "Pourquoi ma vitre latérale a-t-elle explosé alors que mon pare-brise n'a qu'un impact ?",
      a: "Parce que ce n'est pas le même verre : le pare-brise est feuilleté, son film retient le verre ; la vitre latérale est le plus souvent en verre trempé, qui éclate en petits morceaux quand il cède.",
    },
    {
      q: "Un verre trempé peut-il être réparé ?",
      a: "Non. Une fois trempé, le verre ne peut plus être retravaillé : une vitre trempée fissurée ou éclatée se remplace.",
    },
  ],
  sources: [
    { label: "Wikipédia — Verre feuilleté", url: "https://fr.wikipedia.org/wiki/Verre_feuillet%C3%A9" },
    { label: "Wikipédia — Verre trempé", url: "https://fr.wikipedia.org/wiki/Verre_tremp%C3%A9" },
    { label: "Wikipédia — Pare-brise", url: "https://fr.wikipedia.org/wiki/Pare-brise" },
  ],
};
