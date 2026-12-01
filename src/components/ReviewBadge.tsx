import Link from "next/link";
import { Stars, StarShape } from "@/components/Stars";
import { reviewStats, reviews as staticReviews } from "@/data/reviews";
import { getPublishedReviews } from "@/lib/reviews-store";

/**
 * Pastille d'avis de l'en-tête (ADR-041).
 *
 * Reprend la place de la pastille Google de la référence : en haut, visible
 * dès le premier écran, et elle mène à la section d'avis et à son formulaire.
 *
 * Deux états, et aucun entre-deux inventé :
 *  - des avis publiés → la vraie note et le vrai nombre ;
 *  - aucun avis → une invitation à en déposer un, sans étoiles remplies ni
 *    « 0 avis », qui donneraient une impression de vide ou de note nulle.
 */
export async function ReviewBadge({
  className = "",
  compact = false,
}: {
  className?: string;
  /**
   * Posée à côté du rétroviseur (ADR-053), la pastille dispose d environ
   * 75 px. Une variante plutôt que des classes ajoutées : `px-2.5` passé de
   * l extérieur n écraserait pas le `px-3` de la base — deux utilitaires de
   * même nature, c est l ordre de la feuille de styles qui tranche.
   */
  compact?: boolean;
}) {
  const reviews = [...(await getPublishedReviews()), ...staticReviews];
  const { count, average } = reviewStats(reviews);

  const base = `inline-flex shrink-0 items-center rounded-[var(--radius-pill)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] transition-colors ${compact ? "gap-1.5 px-2.5 py-1" : "gap-2 px-3 py-1.5"} duration-150 hover:border-[var(--color-accent)] active:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)] ${className}`;

  if (count === 0) {
    return (
      <Link href="/#avis" className={base}>
        <StarShape filled className="h-[18px] w-[18px]" />
        {/* Sur un écran de 375 px, l'étiquette longue pousse la pastille
            hors du bandeau : on la raccourcit au lieu de la couper. */}
        <span className="whitespace-nowrap text-[0.9375rem] font-semibold text-[var(--color-fg)]">
          <span className="sm:hidden">Avis</span>
          <span className="hidden sm:inline">Donner mon avis</span>
        </span>
      </Link>
    );
  }

  const avg = average.toLocaleString("fr-FR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <Link href="/#avis" className={base}>
      {/* Sur un écran de 375 px, les cinq étoiles et le nombre d'avis font
          180 px et écrasent le logo : on garde une étoile et la note, le
          reste réapparaît dès qu'il y a la place. */}
      <span aria-hidden="true" className="sm:hidden">
        <StarShape filled className="h-[15px] w-[15px]" />
      </span>
      <span className="hidden sm:inline-flex">
        <Stars value={average} starClassName="h-[15px] w-[15px]" />
      </span>
      <span className="tnum whitespace-nowrap text-[0.9375rem] font-bold text-[var(--color-fg-strong)]">
        {avg}
        <span className="sr-only"> sur 5</span>
      </span>
      <span className="tnum hidden whitespace-nowrap text-[0.875rem] text-[var(--color-muted)] sm:inline">
        {count} avis
      </span>
      <span className="sr-only sm:hidden">
        , {count} avis
      </span>
    </Link>
  );
}
