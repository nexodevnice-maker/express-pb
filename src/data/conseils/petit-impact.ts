import { business } from "@/config/business";
import type { Article } from "./types";

/**
 * Petit impact, micro-impact, éclat (ADR-120) : « petit impact pare brise »
 * 720 recherches par mois, « micro impact pare brise » 480, « éclat pare
 * brise » 480 (Google Ads, 2026-11-09). L'article « réparable ou remplacement »
 * donne les critères ; celui-ci répond à la question que l'on se pose devant
 * un éclat de quelques millimètres : faut-il s'en occuper ?
 */
export const petitImpact: Article = {
  slug: "petit-impact-micro-impact-pare-brise",
  title: "Petit impact, micro-impact, éclat : faut-il vraiment le réparer ?",
  seoTitle: "Petit impact sur le pare-brise : faut-il réparer ?",
  category: "Impact et fissure",
  description:
    "Un éclat de quelques millimètres ne gêne pas la vue, mais il peut fissurer. Quand le réparer, comment le protéger, et ce qu'en dit le contrôle technique.",
  lead:
    "Il fait deux ou trois millimètres, on le voit à peine, et l'on se dit qu'il attendra. C'est souvent vrai quelques semaines, rarement toute une saison. Voici comment juger un petit impact, et pourquoi le réparer tôt est presque toujours le bon calcul.",
  summary: [
    "Un petit impact est précisément celui qui se répare : moins de 2,5 cm, hors du champ de vision, à plus de 5 cm du bord, sans fissure.",
    "Le laisser, c'est risquer la fissure au premier choc ou au premier écart de température, et alors le remplacement du pare-brise.",
    "Le contrôle technique ne relève un impact qu'à partir de 30 mm : un petit éclat passe, mais il a le temps de grandir.",
    "En attendant, un ruban adhésif transparent le protège de l'eau et de la poussière.",
    "Avec la garantie bris de glace, la réparation est le plus souvent prise en charge.",
  ],
  publishedAt: "2026-11-09",
  updatedAt: "2026-11-09",
  readingMinutes: 6,
  body: [
    { type: "h2", text: "Petit impact, micro-impact, éclat : de quoi parle-t-on ?" },
    {
      type: "p",
      text: "Ces mots désignent la même chose, à des tailles différentes : un point où un gravillon a entamé la surface du pare-brise. Un pare-brise est en verre feuilleté, deux feuilles de verre collées de part et d'autre d'un film plastique : tant que l'éclat reste petit, le pare-brise tient, et le creux peut être comblé à la résine. [Verre feuilleté ou verre trempé : la différence](/conseils/verre-feuillete-ou-trempe-voiture).",
    },
    {
      type: "p",
      text: "On leur donne des noms selon leur dessin : œil-de-bœuf pour un impact rond, étoile quand de courtes branches en partent, demi-lune. Ce qui compte n'est pas la forme, mais quelques mesures simples.",
    },
    { type: "h2", text: "Les mesures qui décident" },
    {
      type: "table",
      caption: "Critères couramment retenus par les professionnels du vitrage et rappelés par les assureurs.",
      head: ["Ce qu'on regarde", "Réparable", "À remplacer"],
      rows: [
        ["La taille", "Moins de 2,5 cm environ, une pièce de 2 €", "Au-delà"],
        ["La position", "Hors du champ de vision du conducteur", "Devant les yeux du conducteur"],
        ["La distance du bord", "À plus de 5 cm du joint", "Près du bord"],
        ["L'état", "Aucune fissure n'en part", "Une fissure est partie"],
        ["Le nombre", "Jusqu'à trois impacts", "Plus de trois"],
      ],
    },
    {
      type: "p",
      text: "Certains y ajoutent la profondeur : le comparateur Vroomly retient un cratère de moins de 4 mm. Le détail de chaque critère : [impact réparable, ou faut-il remplacer ?](/conseils/impact-pare-brise-reparable-ou-remplacement)",
    },
    { type: "h2", text: "Pourquoi un petit impact ne reste pas petit" },
    {
      type: "p",
      text: "Un éclat est un point faible dans le verre. Trois choses le font évoluer :",
    },
    {
      type: "ul",
      items: [
        "**Les chocs et les vibrations** : nids-de-poule, ralentisseurs, routes dégradées.",
        "**Les écarts de température** : dégivrage en hiver, climatisation sur un verre chauffé par le soleil en été. [Le choc thermique expliqué](/conseils/pare-brise-chaleur-froid-choc-thermique).",
        "**L'eau et la poussière** : elles entrent dans l'éclat et gênent ensuite la tenue de la résine.",
      ],
    },
    {
      type: "p",
      text: "Quand la fissure part, il n'y a plus de réparation possible : c'est le pare-brise entier qui se remplace. [Pare-brise fissuré : que faire](/conseils/pare-brise-fissure-que-faire).",
    },
    { type: "h2", text: "Que faire en attendant" },
    {
      type: "ul",
      items: [
        "**Protégez l'éclat** avec un morceau de ruban adhésif transparent : il reste propre et sec.",
        "**Évitez** le chauffage ou la climatisation dirigés à fond sur le pare-brise, et les stations de lavage haute pression.",
        "**Prenez-le en photo**, de près et de loin, avec une pièce de monnaie à côté pour l'échelle.",
        "**Vérifiez votre contrat** : la garantie bris de glace prend en charge la réparation.",
      ],
    },
    {
      type: "p",
      text: "Les gestes des premières heures, un par un : [impact sur le pare-brise, que faire tout de suite](/conseils/que-faire-apres-impact-pare-brise).",
    },
    { type: "h2", text: "Et le contrôle technique ?" },
    {
      type: "p",
      text: "L'instruction technique du contrôle ne relève un impact qu'à partir de 30 mm. Entre 30 et 50 mm dans la zone balayée par les essuie-glaces, c'est une contre-visite. Un petit éclat passe donc le contrôle ; mais d'un contrôle à l'autre, il a tout le temps de grandir. [Les seuils du contrôle technique](/conseils/pare-brise-fissure-controle-technique).",
    },
    { type: "h2", text: "Combien ça coûte" },
    {
      type: "p",
      text: "Avec une garantie bris de glace, la réparation d'un impact est le plus souvent prise en charge par l'assureur, parfois sans franchise. Sans garantie, les prix publiés vont de 50 à 150 €, très loin de celui d'un pare-brise. [Les prix d'une réparation et d'un remplacement](/conseils/prix-pare-brise-remplacement-reparation).",
    },
    { type: "h2", text: "Chez Express PB" },
    {
      type: "p",
      text: `Envoyez une photo de l'éclat sur WhatsApp : on vous dit s'il se répare avant de se déplacer. La réparation se fait chez vous ou sur votre lieu de travail, ${business.hours.long}, et votre pare-brise d'origine est conservé. [La réparation d'impact à domicile](/prestations/reparation-impact-pare-brise).`,
    },
  ],
  faq: [
    {
      q: "Un impact de 1 ou 2 mm doit-il être réparé ?",
      a: "Montrez-le : s'il a creusé le verre, mieux vaut le combler tant qu'il est petit. Une simple marque de surface, sans cratère, se surveille.",
    },
    {
      q: "La réparation d'un petit impact se voit-elle ?",
      a: "Elle laisse en général une légère trace, bien moins visible que l'éclat d'origine. C'est pour cela qu'on ne répare pas un impact placé juste devant les yeux du conducteur.",
    },
    {
      q: "Peut-on réparer un impact dans le champ de vision ?",
      a: "En règle générale, non : la réparation laisse une trace, acceptable sur le côté, pas devant les yeux du conducteur. Le pare-brise est alors remplacé.",
    },
    {
      q: "Un petit impact fait-il échouer le contrôle technique ?",
      a: "Non : le contrôle ne relève un impact qu'à partir de 30 mm. Entre 30 et 50 mm dans la zone des essuie-glaces, c'est une contre-visite.",
    },
  ],
  sources: [
    {
      label: "Allianz — Impact sur le pare-brise : que faire ? (1er juillet 2026)",
      url: "https://www.allianz.fr/assurance-particulier/vehicules/assurance-auto/conseils-pratiques/impact-pare-brise.html",
    },
    {
      label: "Vroomly — Impact sur le pare-brise : réparation et prix (19 juillet 2023)",
      url: "https://www.vroomly.com/blog/impact-sur-le-pare-brise-reparation-et-prix/",
    },
    {
      label: "FNA — Instruction technique VL, fonction 3 « Visibilité » (contrôle technique)",
      url: "https://fna.fr/wp-content/uploads/2023/05/IT-VL-F3E-VISIBILITE-051119.pdf",
    },
  ],
};
