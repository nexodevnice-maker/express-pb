import { Check } from "@/components/Ui";
import type { Offer } from "@/data/offers";

/**
 * Les offres en carrousel de cartes illustrées (ADR-058).
 *
 * Sur téléphone, des cartes empilées faisaient un long mur de conditions. Côte à
 * côte, en défilement aimanté, on en voit une à la fois, et la suivante qui dépasse
 * du bord dit qu'il y en a d'autres. Sur grand écran, elles reviennent en grille.
 *
 * Les conditions restent attachées à chaque offre (ADR-011) : **la
 * condition essentielle est toujours visible** sur la carte, et la liste
 * complète s'ouvre sous « Voir les conditions », dans la carte même — on ne
 * quitte jamais l'offre pour lire ce qu'elle demande.
 */
export function OffersCarousel({ offers }: { offers: Offer[] }) {
  return (
    <>
      {/* Région focalisable : au clavier, les flèches font défiler. */}
      <div
        role="region"
        aria-label="Les offres en cours"
        tabIndex={0}
        className="rs-carousel -mx-4 mt-5 overflow-x-auto px-4 py-2 lg:mx-0 lg:overflow-visible lg:px-0"
      >
        <ul data-stagger className={`flex gap-4 lg:grid lg:gap-5 ${offers.length > 2 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
          {offers.map((offer) => (
            <li
              key={offer.id}
              className="rs-curtain w-[84%] max-w-[21rem] shrink-0 snap-start lg:w-auto lg:max-w-none"
            >
              <article className="rs-glass flex h-full flex-col overflow-hidden rounded-[var(--radius-card)]">
                <div
                  aria-hidden="true"
                  className="rs-blueblock relative grid h-[128px] place-items-center overflow-hidden"
                >
                  <OfferArt id={offer.id} />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-[1.375rem] font-bold leading-tight text-[var(--color-fg-strong)]">
                    {offer.title}
                  </h3>
                  <p className="mt-2 text-[1.0625rem] leading-[1.55] text-[var(--color-fg)]">
                    {offer.claim}
                  </p>
                  <p className="mt-4 flex gap-2.5 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-3.5 py-3 text-[0.9375rem] font-semibold leading-snug text-[var(--color-accent-dark)]">
                    <Check className="h-[18px] w-[18px]" />
                    <span>{offer.conditions[offer.essential]}</span>
                  </p>

                  <details className="rs-cond mt-auto pt-3">
                    <summary className="rs-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[0.9375rem] font-semibold text-[var(--color-accent)]">
                      Voir les conditions
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.25"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="rs-cond-chevron"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </summary>
                    <ul className="mt-1 space-y-2 text-[0.9375rem] leading-snug text-[var(--color-muted)]">
                      {offer.conditions.map((c) => (
                        <li key={c} className="flex gap-2.5">
                          <Check className="h-[18px] w-[18px]" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
      {offers.length > 1 && (
        <p className="mt-2 flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--color-muted)] lg:hidden">
          Faites glisser pour voir les {offers.length} offres
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </p>
      )}
    </>
  );
}

/**
 * Une illustration par offre, au trait blanc, même épaisseur que les
 * pictos : bouclier pour la franchise, billets pour le montant reversé, deux
 * personnes pour le parrainage. Une offre inconnue n'a pas de dessin plutôt
 * qu'un dessin qui ne lui correspond pas.
 */
function OfferArt({ id }: { id: string }) {
  const common = {
    viewBox: "0 0 64 64",
    width: 76,
    height: 76,
    fill: "none",
    stroke: "#ffffff",
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "relative drop-shadow-[0_6px_14px_rgb(10_20_48_/_0.35)]",
  };

  if (id === "prise-en-charge") {
    return (
      <svg {...common}>
        <path d="M32 6 52 13v15c0 13-9 23-20 27C21 51 12 41 12 28V13Z" />
        <path d="M38.5 24.5a8.5 8.5 0 1 0 0 13" />
        <path d="M23.5 29h12M23.5 33h12" />
      </svg>
    );
  }
  if (id === "jusqu-a-400") {
    return (
      <svg {...common}>
        <rect x="16" y="14" width="40" height="24" rx="3.5" />
        <rect x="8" y="24" width="40" height="24" rx="3.5" fill="#c2410c" />
        <circle cx="28" cy="36" r="6" />
        <path d="M14 30v.01M42 42v.01" strokeWidth="3.5" />
      </svg>
    );
  }
  if (id === "parrainage") {
    return (
      <svg {...common}>
        <circle cx="42" cy="22" r="6" />
        <path d="M34 37.5c2.2-1 4.8-1.5 7.5-1.5C48.4 36 54 41.4 54 48" />
        <circle cx="24" cy="21" r="7.5" />
        <path d="M9 50c0-8.3 6.7-15 15-15s15 6.7 15 15" />
        <path d="M51 6v9M46.5 10.5h9" />
      </svg>
    );
  }
  return null;
}
