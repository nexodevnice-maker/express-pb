import Link from "next/link";
import { isReviewEnabled } from "@/app/avis/actions";
import { ReviewForm } from "@/components/ReviewForm";
import { business } from "@/config/business";
import { espaceData } from "../espace-data";
import { ESPACE } from "../paths";
import { reviewName, reviewService } from "../EspaceViews";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Le dépôt d'un avis depuis l'espace (ADR-085) : la même chose pour tous, quelle que soit la note. */
export default async function AvisPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const data = await espaceData();
  const d = data.demandes.find((x) => x.id === one(sp.d) && x.status === "realisee");
  const note = Number(one(sp.note));

  return (
    <div className="rs-e-page">
      <Link href={ESPACE} className="inline-flex min-h-[44px] items-center font-semibold text-[var(--color-accent)]">
        ← Mon espace
      </Link>
      <h1 className="font-display mt-1 text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)]">
        Votre avis
      </h1>
      {d ? (
        <>
          <p className="mt-3 mb-5 text-[1.0625rem] leading-[1.5] text-[var(--color-fg)]">
            {d.serviceLabel}. Relu avant publication, quelle que soit la note. Il ne change rien à vos avantages.
          </p>
          <ReviewForm
            enabled={await isReviewEnabled()}
            defaults={{
              demande: d.id,
              rating: note >= 1 && note <= 5 ? note : undefined,
              service: reviewService(d.serviceLabel),
              name: reviewName(d.name),
              city: d.city,
            }}
          />
          {(business.googleReviewUrl ?? business.googleBusinessUrl) && (
            <p className="mt-5">
              <a
                href={business.googleReviewUrl ?? business.googleBusinessUrl ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
              >
                Ou déposez-le sur notre fiche Google
              </a>
            </p>
          )}
        </>
      ) : (
        <p className="mt-3 text-[1.0625rem] leading-[1.5] text-[var(--color-fg)]">
          Vous pourrez donner votre avis une fois l&apos;intervention faite.
        </p>
      )}
    </div>
  );
}
