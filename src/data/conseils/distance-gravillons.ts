import type { Article } from "./types";

export const distanceGravillons: Article = {
  slug: "gravillons-distance-securite-impact-pare-brise",
  title: "Gravillons et impacts : la distance qui protège votre pare-brise",
  seoTitle: "Gravillons : éviter un impact sur le pare-brise",
  category: "Sécurité",
  description:
    "La plupart des impacts viennent d'un gravillon projeté par le véhicule de devant. Deux secondes de distance (art. R412-12) protègent votre pare-brise.",
  lead:
    "Un claquement sec, puis une petite étoile dans le verre : le plus souvent, c'est un gravillon projeté par les roues du véhicule qui vous précède. La meilleure protection ne coûte rien : la distance.",
  publishedAt: "2026-11-05",
  updatedAt: "2026-11-05",
  readingMinutes: 3,
  body: [
    { type: "h2", text: "La règle des deux secondes" },
    {
      type: "p",
      text: "L'article R412-12 du Code de la route impose de garder avec le véhicule qui précède une distance de sécurité **correspondant au moins à la distance parcourue en deux secondes**. Plus la vitesse est élevée, plus cette distance s'allonge.",
    },
    {
      type: "table",
      head: ["Vitesse", "Distance parcourue en 2 secondes"],
      rows: [
        ["50 km/h", "environ 28 m"],
        ["90 km/h", "environ 50 m"],
        ["130 km/h", "environ 72 m"],
      ],
      caption: "Calcul : vitesse en mètres par seconde × 2.",
    },
    {
      type: "callout",
      title: "Le repère simple",
      text: "Choisissez un repère fixe (un panneau, un pont). Quand le véhicule de devant le passe, comptez « un, deux » : si vous l'atteignez avant d'avoir fini, vous êtes trop près.",
    },
    { type: "h2", text: "Pourquoi la distance protège le pare-brise" },
    {
      type: "ul",
      items: [
        "**Un gravillon projeté retombe vite** : plus vous êtes loin, plus il a perdu de sa vitesse, ou il est déjà au sol.",
        "**Derrière un poids lourd ou un chantier**, les projections sont plus nombreuses : laissez encore plus de place.",
        "**Sur route fraîchement gravillonnée**, ralentissez : la vitesse des autres projette les gravillons, la vôtre aussi.",
      ],
    },
    { type: "h2", text: "Ce que l'on risque à suivre de trop près" },
    {
      type: "p",
      text: "Ne pas respecter la distance de sécurité est une contravention de 4e classe : **135 € d'amende et 3 points** retirés.",
    },
    { type: "h2", text: "Un impact quand même ?" },
    {
      type: "p",
      text: "Agissez vite : un petit impact se répare souvent, s'il n'a pas eu le temps de s'étendre. Voir [que faire juste après un impact](/conseils/que-faire-apres-impact-pare-brise) et [impact réparable ou remplacement](/conseils/impact-pare-brise-reparable-ou-remplacement). Express PB intervient à domicile dans sa zone d'intervention (à remplir). [Demander une intervention](/rendez-vous)",
    },
  ],
  faq: [
    {
      q: "Quelle distance de sécurité sur autoroute à 130 km/h ?",
      a: "Au moins la distance parcourue en deux secondes, soit environ 72 mètres à 130 km/h (article R412-12 du Code de la route).",
    },
    {
      q: "Comment éviter un impact sur le pare-brise ?",
      a: "Gardez au moins deux secondes avec le véhicule de devant, davantage derrière un poids lourd ou un chantier, et ralentissez sur une route fraîchement gravillonnée.",
    },
  ],
  sources: [
    { label: "Légifrance — Code de la route, article R412-12", url: "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006842131" },
    { label: "Bison Futé (Sécurité routière) — Distances et vitesse", url: "https://www.bison-fute.gouv.fr/IMG/pdf/Distances_et_vitesse.pdf" },
  ],
};
