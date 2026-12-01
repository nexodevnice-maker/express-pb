import { areasIn } from "@/config/business";
import type { Article } from "./types";

export const kitReparation: Article = {
  slug: "kit-reparation-impact-pare-brise",
  title: "Kit de réparation d'impact : bonne idée ou fausse économie ?",
  seoTitle: "Kit de réparation de pare-brise : bonne idée ?",
  category: "Impact et fissure",
  description:
    "Ce qu'un kit de résine peut faire, ce qu'il ne fera jamais, et pourquoi la réparation par un professionnel est souvent prise en charge sans franchise.",
  lead:
    "Un éclat sur le pare-brise, un kit de résine en vente en magasin : la tentation de réparer soi-même est grande. Sur un tout petit impact, en suivant la notice à la lettre, ça peut tenir. Dans bien des cas, c'est pourtant une fausse économie.",
  publishedAt: "2026-11-06",
  updatedAt: "2026-11-06",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "Ce que fait un kit" },
    {
      type: "p",
      text: "Un kit reprend le principe de la réparation professionnelle : on injecte une résine dans l'éclat pour le remplir, puis on la durcit aux ultraviolets, au soleil ou avec une lampe, avant de gratter l'excédent. Remplie, la cassure redevient presque transparente et ne s'étend plus.",
    },
    {
      type: "p",
      text: "Le matériel professionnel va plus loin : une pompe alterne dépression et pression pour chasser l'air de l'impact avant d'y pousser la résine. C'est ce remplissage complet qui fait une réparation solide et discrète.",
    },
    { type: "h2", text: "Ce qu'un kit ne réparera pas" },
    {
      type: "ul",
      items: [
        "**Une fissure** : dès qu'une fissure part de l'éclat, ni un kit ni un professionnel ne la répare ; le pare-brise se remplace.",
        "**Un impact trop grand ou mal placé** : les limites sont les mêmes que pour une réparation professionnelle (taille, champ de vision, distance du bord, capteurs). Voir [impact réparable ou remplacement](/conseils/impact-pare-brise-reparable-ou-remplacement).",
        "**Une vitre latérale ou la lunette arrière** : elles sont en verre trempé, qui ne se répare pas. Les kits sont faits pour le verre feuilleté du pare-brise (voir [verre feuilleté ou verre trempé](/conseils/verre-feuillete-ou-trempe-voiture)).",
      ],
    },
    { type: "h2", text: "Le vrai risque : une réparation ratée" },
    {
      type: "p",
      text: "Tout se joue au remplissage. S'il reste de l'air ou de l'humidité dans l'éclat, la trace reste visible et le verre reste fragile. Et une fois durcie, la résine ne s'enlève plus de l'éclat : une réparation ratée se reprend mal.",
    },
    {
      type: "p",
      text: "Les notices demandent aussi des conditions précises : un verre propre et sec, ni trop chaud ni trop froid, une injection à l'ombre, puis un durcissement au soleil ou à la lampe. Un matin froid ou un après-midi en plein soleil, et le résultat s'en ressent.",
    },
    { type: "h2", text: "Avec une garantie bris de glace, souvent sans frais" },
    {
      type: "p",
      text: "Si votre contrat comprend la garantie bris de glace, la réparation d'un impact par un professionnel est souvent prise en charge sans franchise : plusieurs assureurs le prévoient, car une réparation leur coûte moins qu'un remplacement. Les conditions varient d'un contrat à l'autre : vérifiez le vôtre. Le détail : [comment votre assurance prend en charge le pare-brise](/conseils/bris-de-glace-assurance-prise-en-charge).",
    },
    {
      type: "callout",
      title: "Avant d'acheter un kit",
      text: "Prenez l'impact en photo, une pièce de monnaie à côté, et envoyez-la sur WhatsApp : on vous dit s'il se répare, et comment se passe la prise en charge avec votre assurance.",
    },
    { type: "h2", text: "Avec Express PB" },
    {
      type: "p",
      text: `La réparation d'impact se fait chez vous ou sur votre lieu de travail, ${areasIn} : [réparation d'impact à domicile](/prestations/reparation-impact-pare-brise).`,
    },
  ],
  faq: [
    {
      q: "Un kit de réparation de pare-brise, ça marche vraiment ?",
      a: "Sur un petit impact récent, propre, hors du champ de vision et loin du bord, en suivant la notice, il peut limiter les dégâts. Il ne répare ni une fissure, ni un éclat trop grand ou mal placé.",
    },
    {
      q: "Peut-on réparer une vitre latérale avec un kit ?",
      a: "Non. Les vitres latérales et la lunette arrière sont en verre trempé, qui ne se répare pas : les kits sont prévus pour le verre feuilleté du pare-brise.",
    },
    {
      q: "La réparation d'un impact est-elle prise en charge par l'assurance ?",
      a: "Avec une garantie bris de glace, elle l'est souvent sans franchise. Les conditions dépendent de votre contrat.",
    },
  ],
  sources: [
    { label: "Allianz — Impact sur le pare-brise : que faire ?", url: "https://www.allianz.fr/assurance-particulier/vehicules/assurance-auto/conseils-pratiques/impact-pare-brise.html" },
    { label: "Groupama — Bris de glace : comment fonctionne l'indemnisation ?", url: "https://www.groupama.fr/assurance-auto/conseils/que-faire-en-cas-de-bris-de-glace/" },
    { label: "Nonpaints — Kit de réparation de pare-brise Quixx (mode d'emploi)", url: "https://www.nonpaints.com/fr/kit-de-reparation-de-pare-brise-quixx" },
    { label: "VBSA — Kit de réparation avec pompe à dépression et pression (matériel professionnel)", url: "https://vbsa.fr/fr/systeme-reparation-pare-brise/1771-kit-repar-vit-avec-pompe-a-depressionpression-reparation-pare-brise-vbsa-france.html" },
  ],
};
