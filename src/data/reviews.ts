/**
 * Avis clients publiés (ADR-035).
 *
 * Depuis ADR-036, les avis déposés sur le site sont contrôlés puis publiés
 * automatiquement dans le stockage Vercel Blob (`src/lib/reviews-store.ts`).
 * Cette liste ne sert plus qu'à un éventuel avis réel ajouté à la main.
 * La note moyenne et le nombre d'avis sont **calculés** — jamais saisis.
 */

export type ReviewService = "remplacement" | "impact" | "vitrage";

export type Review = {
  /** Prénom et initiale du nom, tels que le client les a donnés. */
  name: string;
  city?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  service: ReviewService;
  text: string;
  /** Mois de l'avis, AAAA-MM. */
  date: string;
};

export const reviews: Review[] = [];

export const reviewServiceLabel: Record<ReviewService, string> = {
  remplacement: "Pare-brise remplacé",
  impact: "Impact réparé",
  vitrage: "Autre vitrage",
};

export function reviewStats(list: Review[] = reviews) {
  const count = list.length;
  const average =
    count === 0 ? 0 : list.reduce((sum, r) => sum + r.rating, 0) / count;
  return { count, average };
}
