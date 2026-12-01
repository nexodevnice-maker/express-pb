import { isReviewEnabled } from "@/app/avis/actions";
import { ReviewForm } from "@/components/ReviewForm";
import { Stars } from "@/components/Stars";
import { Hl, Section, SectionTitle } from "@/components/Ui";
import { business } from "@/config/business";
import { reviewServiceLabel, reviewStats, reviews as staticReviews } from "@/data/reviews";
import { getPublishedReviews } from "@/lib/reviews-store";

function monthLabel(date: string) {
  const [y, m] = date.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, 1).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });
}

/**
 * Avis clients (ADR-035) — sur le modèle de la référence : note moyenne,
 * nombre d'avis, cartes, puis le bouton pour en déposer un.
 *
 * Note et nombre sont calculés depuis les avis publiés : ceux du stockage
 * (contrôlés et publiés automatiquement, ADR-036) et ceux de `reviews.ts`.
 * Tant qu'aucun avis n'est publié, la section se réduit à l'invitation.
 */
export async function Reviews() {
  const enabled = await isReviewEnabled();
  const reviews = [...(await getPublishedReviews()), ...staticReviews];
  const { count, average } = reviewStats(reviews);
  const avg = average.toLocaleString("fr-FR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <Section id="avis" tone="white">
      {count > 0 ? (
        <>
          <SectionTitle n="07" variant="big" eyebrow="Avis clients sur nos interventions">
            Ce que disent nos <Hl>clients</Hl>
          </SectionTitle>

          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="tnum text-[2.25rem] font-bold leading-none tracking-[-0.02em] text-[var(--color-fg-strong)]">
              {avg}
            </span>
            <Stars value={average} starClassName="h-6 w-6" />
            <span className="tnum text-[1rem] text-[var(--color-muted)]">
              {count} avis
            </span>
          </div>

          <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <li
                key={`${r.name}-${r.date}-${r.text.slice(0, 16)}`}
                className="rs-curtain rs-glass flex flex-col rounded-[var(--radius-card)] p-6"
              >
                <Stars value={r.rating} starClassName="h-[18px] w-[18px]" />
                <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
                  «&nbsp;{r.text}&nbsp;»
                </p>
                <div className="mt-auto flex items-center gap-3 pt-5">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[1rem] font-bold text-[var(--color-accent-dark)]"
                  >
                    {r.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-[var(--color-fg-strong)]">
                      {r.name}
                    </p>
                    <p className="text-[0.875rem] text-[var(--color-muted)]">
                      {[r.city, reviewServiceLabel[r.service], monthLabel(r.date)]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-[0.9375rem] text-[var(--color-muted)]">
            Avis contrôlés avant publication, quelle que soit leur note.
          </p>
        </>
      ) : (
        <SectionTitle n="07" variant="big" lead="Nous sommes intervenus chez vous ? Dites comment ça s'est passé.">
          Votre <Hl>avis</Hl>
        </SectionTitle>
      )}

      <div className="mt-8">
        <ReviewForm enabled={enabled} />
      </div>

      {/* La fiche Google, validée le 2026-11-04 (ADR-090) : un avis déposé là compte
          pour le classement local. Aucune contrepartie n'est proposée (CONFORMITE §5). */}
      {business.googleReviewUrl && (
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <a
            href={business.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
          >
            Laisser un avis sur Google
          </a>
          {business.googleBusinessUrl && (
            <a
              href={business.googleBusinessUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
            >
              Voir notre fiche Google
            </a>
          )}
        </p>
      )}
    </Section>
  );
}
