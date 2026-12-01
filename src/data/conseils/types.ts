import type { FaqItem } from "@/data/faq";

/**
 * Un article du blog « Conseils » (ADR-087). Données TypeScript, comme le reste
 * du contenu (ADR-009) : pas de CMS, pas de dépendance.
 *
 * Texte enrichi minimal, lu par `ArticleBody` : `**gras**` et `[lien](/chemin)`.
 * Règle de contenu : chaque fait qui n'est pas une information d'Express PB est
 * sourcé dans `sources`, et rien n'est promis qu'Express PB n'a pas confirmé.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "callout"; title: string; text: string }
  | { type: "table"; head: string[]; rows: string[][]; caption?: string };

export type Article = {
  slug: string;
  /** Titre affiché (H1). */
  title: string;
  /**
   * `<title>` quand le titre affiché dépasse ce que Google montre (≈ 60
   * caractères, ADR-088). La recherche visée en tête.
   */
  seoTitle?: string;
  /** Meta description (≤ 155 caractères), sans offre commerciale (ADR-011). */
  description: string;
  /** Rubrique de l'article, pour l'index et les données structurées. */
  category: "Impact et fissure" | "Assurance" | "Intervention" | "Vitrages" | "Sécurité";
  /** Le chapeau, sous le titre. */
  lead: string;
  /**
   * « L'essentiel » : trois à cinq phrases qui répondent à la question avant
   * la lecture (ADR-120). C'est ce qu'un moteur ou un assistant cite en
   * premier ; rien n'y figure qui ne soit dans l'article.
   */
  summary?: string[];
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  body: Block[];
  faq?: FaqItem[];
  sources: { label: string; url: string }[];
};
