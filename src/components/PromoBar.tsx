import Link from "next/link";
import { activeOffers } from "@/data/offers";

/**
 * Bandeau d'offre en haut d'écran (ADR-024).
 *
 * Garde-fous repris d'ADR-011, qui reste actif :
 *  - la **condition est dans le bandeau lui-même** (« selon votre contrat »),
 *    pas en astérisque et pas seulement derrière le lien ;
 *  - le bandeau est **piloté par `src/data/offers.ts`** : si `offersEnabled`
 *    passe à false, il disparaît sans toucher au code ;
 *  - il ne touche ni le `<title>`, ni le H1, ni la meta description.
 *
 * Il mène à `/assurance#offres`, où chaque offre est détaillée avec ses
 * conditions et ce qui reste à préciser.
 */
export function PromoBar() {
  const montant = activeOffers.find((o) => o.id === "jusqu-a-400");
  const franchise = activeOffers.find((o) => o.id === "prise-en-charge");

  // Rien à annoncer : pas de bandeau. (ADR-011 : extinction en une ligne.)
  if (!montant && !franchise) return null;

  const claim = [montant && "Bonus (montant à remplir)", franchise && "franchise offerte"]
    .filter(Boolean)
    .join(" + ");

  return (
    <Link
      href="/assurance#offres"
      className="flex min-h-[44px] items-center justify-center gap-x-2 gap-y-0.5 bg-[var(--color-accent)] px-4 py-2 text-center text-white transition-colors duration-150 hover:bg-[var(--color-accent-dark)]"
    >
      <span className="flex flex-wrap items-center justify-center gap-x-2">
        <span className="text-[0.9375rem] font-bold">{claim}</span>
        {/* Blanc plein : à 85 %, le contraste sur le bleu passait sous AA (Lighthouse, ADR-089). */}
        <span className="text-[0.875rem] text-white">
          selon votre contrat d&apos;assurance
        </span>
        <span className="inline-flex items-center gap-1 text-[0.875rem] font-semibold underline underline-offset-4">
          Conditions
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 5 7 7-7 7" />
          </svg>
        </span>
      </span>
    </Link>
  );
}
