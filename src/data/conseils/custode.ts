import { business } from "@/config/business";
import type { Article } from "./types";

/**
 * La vitre de custode (ADR-120) : « custode voiture » 1 900 recherches par
 * mois, « vitre de custode » 170 (Google Ads, 2026-11-09). Un vitrage que
 * Express PB remplace (« tous les vitrages automobiles », `faq.ts`), et dont
 * presque personne ne connaît le nom.
 */
export const custode: Article = {
  slug: "vitre-de-custode-voiture",
  title: "Vitre de custode : où elle se trouve, et comment la faire remplacer",
  seoTitle: "Vitre de custode : définition et remplacement",
  category: "Vitrages",
  description:
    "La custode est la petite vitre fixe à l'arrière du véhicule. Où elle se trouve, pourquoi elle éclate d'un coup, et comment l'assurance la prend en charge.",
  lead:
    "C'est la vitre dont on ignore le nom jusqu'au jour où elle casse. La custode, petite vitre fixe à l'arrière du véhicule, ne se répare pas : elle se remplace. Voici où elle se trouve, ce que prévoit l'assurance, et quoi faire en attendant.",
  summary: [
    "La custode est la petite vitre fixe située à l'arrière du véhicule, entre la vitre de la portière arrière et la lunette.",
    "Elle est le plus souvent en verre trempé : elle éclate en petits morceaux et ne se répare pas, elle se remplace.",
    "La garantie bris de glace couvre en général les vitres latérales, custode comprise ; après une effraction, la garantie vol ou vandalisme peut s'appliquer.",
    "En attendant le remplacement, photographiez, protégez l'habitacle, et portez plainte s'il y a eu effraction.",
  ],
  publishedAt: "2026-11-09",
  updatedAt: "2026-11-09",
  readingMinutes: 4,
  body: [
    { type: "h2", text: "La custode, c'est quoi ?" },
    {
      type: "p",
      text: "Dans les dictionnaires, la custode désigne le panneau latéral arrière d'une automobile, rappelle l'Office québécois de la langue française. La **glace de custode**, ou vitre de custode, est la petite fenêtre qui s'y trouve.",
    },
    {
      type: "p",
      text: "Concrètement, c'est la vitre fixe de petite dimension placée sur le montant arrière de la carrosserie, entre la vitre de la portière arrière et la lunette arrière. Elle ne s'ouvre pas : elle éclaire l'habitacle et dégage la vue vers l'arrière.",
    },
    { type: "h2", text: "Pourquoi elle éclate d'un coup" },
    {
      type: "p",
      text: "Comme les autres vitres latérales, la custode est le plus souvent en verre trempé : sous un choc, il se fragmente d'un seul coup en petits morceaux. Il n'y a donc rien à combler, contrairement à un impact sur un pare-brise : une vitre trempée cassée se remplace. [Verre feuilleté ou verre trempé : la différence](/conseils/verre-feuillete-ou-trempe-voiture).",
    },
    { type: "h2", text: "Que faire quand la custode est cassée" },
    {
      type: "ol",
      items: [
        "**Photographiez** la vitre et l'habitacle avant de toucher à quoi que ce soit.",
        "**Portez plainte** s'il y a eu effraction ou vandalisme : votre assureur vous demandera le récépissé.",
        "**Déclarez le sinistre** à votre assureur, en précisant les circonstances.",
        "**Protégez l'habitacle** de la pluie avec un film plastique et du ruban adhésif, et garez le véhicule à l'abri si possible.",
        "**Faites remplacer la vitre** : l'intervention se fait chez vous.",
      ],
    },
    {
      type: "p",
      text: "Ces étapes en détail : [vitre de voiture cassée, que faire et quelle assurance joue](/conseils/vitre-voiture-cassee-que-faire).",
    },
    { type: "h2", text: "Ce que prévoit l'assurance" },
    {
      type: "p",
      text: "La garantie bris de glace ne se limite pas au pare-brise : selon les contrats, elle couvre aussi les vitres latérales, la lunette arrière, parfois le toit vitré et les optiques, rappelle Groupama. La custode est une vitre latérale. Si elle a été brisée pour voler dans le véhicule, c'est la garantie vol ou vandalisme qui peut s'appliquer, avec sa propre franchise : votre assureur vous dira laquelle joue.",
    },
    { type: "h2", text: "Le remplacement, chez vous" },
    {
      type: "p",
      text: "Remplacer une custode, c'est d'abord retirer tous les débris de verre, y compris ceux tombés dans les garnitures, puis poser une vitre identique à celle du modèle : même forme, et même teinte quand les vitres arrière sont surteintées d'origine.",
    },
    {
      type: "p",
      text: `Express PB intervient à domicile ou sur votre lieu de travail, ${business.hours.long}, sur tous les vitrages : pare-brise, vitres latérales, custode, lunette arrière et optiques. [Vitres latérales et lunette arrière : la prestation](/prestations/vitre-laterale-lunette-arriere).`,
    },
  ],
  faq: [
    {
      q: "La custode est-elle couverte par la garantie bris de glace ?",
      a: "En général oui, comme les autres vitres latérales, selon votre contrat. Après une effraction, la garantie vol ou vandalisme peut s'appliquer à la place.",
    },
    {
      q: "Une vitre de custode peut-elle se réparer ?",
      a: "Non. Elle est le plus souvent en verre trempé, qui éclate en petits morceaux : elle se remplace.",
    },
    {
      q: "Que faire en attendant le remplacement ?",
      a: "Couvrez l'ouverture avec un film plastique et du ruban adhésif, ne laissez rien de visible dans l'habitacle, et garez le véhicule à l'abri si vous le pouvez.",
    },
  ],
  sources: [
    {
      label: "Office québécois de la langue française — Grand dictionnaire terminologique, « custode »",
      url: "https://vitrinelinguistique.oqlf.gouv.qc.ca/fiche-gdt/fiche/8373517/custode",
    },
    {
      label: "Wikipédia — Glace de custode",
      url: "https://fr.wikipedia.org/wiki/Glace_de_custode",
    },
    {
      label: "Capcar — Lexique automobile, « custode »",
      url: "https://www.capcar.fr/lexique-auto/custode",
    },
    {
      label: "Groupama — Que faire en cas de pare-brise fissuré ? (garantie bris de glace)",
      url: "https://www.groupama.fr/assurance-auto/conseils/pare-brise-fissure/",
    },
  ],
};
