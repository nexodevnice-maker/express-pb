import type { Article } from "./types";

/**
 * Les rubriques du blog « Conseils », chacune avec sa page (ADR-120).
 *
 * Pourquoi : les recherches larges (« impact pare-brise », « bris de glace »,
 * « pare-brise fissuré ») ne se gagnent pas avec un article isolé, mais avec
 * une page qui rassemble tout ce que le site sait du sujet. Chaque rubrique a
 * un texte d'introduction propre ; les articles s'y rangent d'eux-mêmes par
 * leur champ `category`.
 *
 * Règle de contenu inchangée : rien n'y est promis qu'Express PB n'a pas
 * confirmé, aucune offre (ADR-011), aucun prix d'Express PB.
 */
export type Rubrique = {
  slug: string;
  /** La valeur de `Article["category"]` que la rubrique rassemble. */
  category: Article["category"];
  /** H1 de la page. */
  title: string;
  /** `<title>` (≤ 60 caractères avec la marque quand elle tient). */
  seoTitle: string;
  /** Meta description (≤ 155 caractères). */
  description: string;
  /** Deux à trois paragraphes propres à la rubrique. `**gras**` et `[lien](/chemin)`. */
  intro: string[];
  /** Les prestations liées, par leur slug. */
  prestations: string[];
};

export const rubriques: Rubrique[] = [
  {
    slug: "impact-et-fissure",
    category: "Impact et fissure",
    title: "Impact et fissure de pare-brise : tous nos guides",
    seoTitle: "Impact et fissure de pare-brise : les guides",
    description:
      "Impact réparable ou non, petit éclat, fissure qui s'étend, contrôle technique, kit de réparation : tout ce qu'il faut savoir avant de décider.",
    intro: [
      "Un gravillon, un claquement, et une étoile apparaît sur le verre. La première question est toujours la même : **est-ce que ça se répare, ou faut-il changer le pare-brise ?** La réponse tient à quatre choses : la taille de l'éclat, sa position, sa distance du bord et la présence d'une caméra ou d'un capteur à proximité.",
      "Ces guides vont du plus urgent au plus précis : les gestes des premières heures, les critères de réparation, ce qui transforme un impact en fissure, ce que regarde le contrôle technique, et ce que valent les kits vendus en magasin. Chaque fait est sourcé en bas d'article.",
      "Un doute sur votre pare-brise ? Une photo envoyée sur WhatsApp suffit : on vous dit si l'impact se répare avant de se déplacer. Voir [la réparation d'impact à domicile](/prestations/reparation-impact-pare-brise).",
    ],
    prestations: ["reparation-impact-pare-brise", "remplacement-pare-brise"],
  },
  {
    slug: "assurance-bris-de-glace",
    category: "Assurance",
    title: "Assurance bris de glace et prix du pare-brise : nos guides",
    seoTitle: "Assurance bris de glace et prix du pare-brise",
    description:
      "Garantie bris de glace, franchise, déclaration, bonus-malus, libre choix du réparateur, prix d'un pare-brise : les règles expliquées, sources à l'appui.",
    intro: [
      "Qui paie, combien, et faut-il passer par le réparateur que propose l'assureur ? Ce sont les questions que l'on nous pose le plus. La réponse dépend d'une ligne de votre contrat : **la garantie bris de glace**. Quand elle y figure, l'assureur règle la réparation ou le remplacement, moins une éventuelle franchise.",
      "Ces guides expliquent ce que couvre la garantie, dans quel délai déclarer, ce qu'un bris de glace change (ou non) à votre bonus, combien coûte un pare-brise quand on n'est pas couvert, et ce que dit la loi sur le **libre choix du réparateur**. Ils citent les assureurs, le Code des assurances et le service public.",
      "Pour le fonctionnement chez Express PB, la page [Assurance et prix](/assurance) résume tout en une lecture.",
    ],
    prestations: ["remplacement-pare-brise", "reparation-impact-pare-brise"],
  },
  {
    slug: "vitrages",
    category: "Vitrages",
    title: "Vitres, lunette arrière, custode : comprendre ses vitrages",
    seoTitle: "Vitres de voiture, lunette arrière, custode",
    description:
      "Vitre latérale cassée, lunette arrière, vitre de custode, pare-brise athermique ou chauffant, marquages d'homologation : reconnaître et faire remplacer.",
    intro: [
      "Un véhicule ne porte pas un seul type de verre. **Le pare-brise est feuilleté** : il se fend, mais reste en place, et un petit éclat se répare. **Les vitres latérales, la custode et la lunette arrière sont le plus souvent en verre trempé** : elles éclatent en petits morceaux et se remplacent, toujours.",
      "Ces guides aident à reconnaître ce que l'on a sur sa voiture (athermique, chauffant, acoustique, teinté), à lire les marquages gravés dans le coin du verre, et à savoir quoi faire quand une vitre casse : premiers gestes, assurance, remplacement.",
    ],
    prestations: ["vitre-laterale-lunette-arriere", "remplacement-pare-brise"],
  },
  {
    slug: "intervention-a-domicile",
    category: "Intervention",
    title: "Pare-brise à domicile : comment se passe l'intervention",
    seoTitle: "Pare-brise à domicile : le déroulé de l'intervention",
    description:
      "Remplacement de pare-brise à domicile ou au travail : déroulé, durée sur place, temps de séchage de la colle et délai avant de reprendre la route.",
    intro: [
      "Faire remplacer son pare-brise sans déposer sa voiture dans un atelier : c'est tout l'objet de l'intervention à domicile. Le technicien vient avec le vitrage et le matériel, là où le véhicule est garé, chez vous ou sur le parking de votre travail.",
      "Ces guides décrivent le déroulé étape par étape, **la durée à prévoir**, et le point que l'on oublie souvent : le pare-brise est collé, et la colle doit prendre avant de reprendre la route.",
    ],
    prestations: ["remplacement-pare-brise", "recalibrage-adas"],
  },
  {
    slug: "securite-et-entretien",
    category: "Sécurité",
    title: "Sécurité et entretien du pare-brise : nos conseils",
    seoTitle: "Sécurité et entretien du pare-brise : conseils",
    description:
      "Caméra ADAS à recalibrer, distance de sécurité et gravillons, essuie-glaces, buée et givre, vignettes et badges : bien voir, et garder son pare-brise.",
    intro: [
      "Le pare-brise n'est pas qu'une vitre : il porte la caméra des aides à la conduite, participe à la rigidité de la caisse et conditionne ce que voit le conducteur. L'entretenir, c'est d'abord **éviter ce qui l'abîme** : suivre de trop près, des balais usés, un dégivrage brutal.",
      "Ces guides rassemblent les règles du Code de la route et les conseils des fabricants, sources à l'appui.",
    ],
    prestations: ["recalibrage-adas", "reparation-impact-pare-brise"],
  },
];

export const rubriquePath = (r: Rubrique) => `/conseils/rubrique/${r.slug}`;

export function getRubrique(slug: string): Rubrique | undefined {
  return rubriques.find((r) => r.slug === slug);
}

export function rubriqueOf(category: Article["category"]): Rubrique {
  const r = rubriques.find((x) => x.category === category);
  if (!r) throw new Error(`Rubrique manquante pour « ${category} »`);
  return r;
}
