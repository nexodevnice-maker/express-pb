import type { Article } from "./types";

export const vitresTeintees: Article = {
  slug: "vitres-teintees-avant-loi",
  title: "Vitres teintées à l'avant : ce que dit la loi depuis 2017",
  seoTitle: "Vitres teintées à l'avant : la loi et l'amende",
  category: "Vitrages",
  description:
    "Depuis 2017, les vitres avant doivent laisser passer au moins 70 % de la lumière : sinon, 135 € d'amende et 3 points. Ce qui est autorisé ou non.",
  lead:
    "Un film teinté sur les vitres avant peut coûter cher : depuis 2017, la règle est précise et contrôlée. Avant de poser un film, ou après avoir acheté un véhicule d'occasion déjà teinté, voici ce qu'il faut vérifier.",
  publishedAt: "2026-11-05",
  updatedAt: "2026-11-05",
  readingMinutes: 3,
  body: [
    { type: "h2", text: "La règle : 70 % de lumière au minimum à l'avant" },
    {
      type: "p",
      text: "Un décret du 13 avril 2016, appliqué depuis le **1er janvier 2017**, impose que les vitrages avant laissent passer **au moins 70 % de la lumière visible**. Ce qui compte, c'est ce taux de transmission, et non le nom commercial du film.",
    },
    {
      type: "ul",
      items: [
        "**Vitres latérales avant** (conducteur et passager) : 70 % de lumière au minimum.",
        "**Vitres arrière et lunette arrière** : non concernées par cette règle.",
      ],
    },
    { type: "h2", text: "Ce que l'on risque" },
    {
      type: "table",
      head: ["Sanction", "Montant"],
      rows: [
        ["Amende forfaitaire (contravention de 4e classe)", "135 €"],
        ["Retrait de points", "3 points"],
      ],
      caption: "Sanctions prévues pour des vitres avant trop teintées.",
    },
    {
      type: "callout",
      title: "Des exceptions existent",
      text: "Certains véhicules (blindés, par exemple) et certaines personnes dont la santé l'exige, sur justificatif médical, peuvent être dispensés. Ce n'est pas une dispense générale.",
    },
    { type: "h2", text: "Vitre remplacée : quel vitrage ?" },
    {
      type: "p",
      text: "Quand une vitre latérale avant est remplacée, elle est remplacée par un vitrage homologué, conforme au véhicule : c'est ce qui garantit la visibilité et la sécurité. Pour comprendre les marquages gravés dans le verre, voir [lire son pare-brise : homologation, marquages et équipements](/conseils/homologation-equipements-pare-brise). Pour la différence entre verre trempé et feuilleté, voir [verre feuilleté ou verre trempé](/conseils/verre-feuillete-ou-trempe-voiture).",
    },
    { type: "h2", text: "Avec Express PB" },
    {
      type: "p",
      text: "Pare-brise, vitres latérales, lunette arrière : Express PB intervient à domicile ou sur votre lieu de travail, dans sa zone d'intervention (à remplir). [Demander une intervention](/rendez-vous)",
    },
  ],
  faq: [
    {
      q: "Puis-je teinter les vitres arrière de ma voiture ?",
      a: "Oui : la règle des 70 % de lumière vise les vitrages avant. Les vitres arrière et la lunette arrière ne sont pas concernées.",
    },
    {
      q: "Combien coûte une amende pour vitres avant trop teintées ?",
      a: "135 € d'amende forfaitaire et un retrait de 3 points sur le permis.",
    },
  ],
  sources: [
    { label: "Legipermis — Amende pour vitres teintées : sanction, points et loi", url: "https://www.legipermis.com/infractions/vitres-teintees-interdites.html" },
    { label: "L'argus — Vitres teintées : exit le surteintage des vitres avant dès janvier 2017", url: "https://www.largus.fr/actualite-automobile/vitres-teintees-exit-le-surteintage-des-vitres-avant-des-janvier-2017-7856390.html" },
  ],
};
