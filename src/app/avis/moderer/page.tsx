import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Stars } from "@/components/Stars";
import { SubmitButton } from "@/components/SubmitButton";
import { DiagonalRule } from "@/components/Ui";
import { reviewServiceLabel } from "@/data/reviews";
import { getReview, verify, type ModerationAction } from "@/lib/reviews-store";
import { confirmModeration } from "./actions";

export const metadata: Metadata = {
  title: "Modération d'un avis",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function Message({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)]">
        {title}
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <p className="mt-5 text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
        {body}
      </p>
      {children}
    </>
  );
}

const linkCls =
  "font-semibold text-[var(--color-accent)] underline underline-offset-4";

/**
 * Page de confirmation des liens envoyés à Express PB (ADR-036). Un lien seul
 * ne fait rien : il faut cliquer sur le bouton. Les aperçus de liens des
 * messageries ne peuvent donc ni publier ni retirer un avis.
 */
async function Moderation({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const done = one(sp.fait);
  const id = one(sp.id) ?? "";
  const sig = one(sp.sig) ?? "";

  if (done === "publie") {
    return (
      <Message title="Avis publié" body="Il apparaît maintenant sur la page d'accueil.">
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/#avis" className={linkCls}>
            Voir les avis
          </Link>
          {verify("retirer", id, sig) && (
            <Link
              href={`/avis/moderer?action=retirer&id=${id}&sig=${sig}`}
              className={linkCls}
            >
              Annuler : retirer cet avis
            </Link>
          )}
        </p>
      </Message>
    );
  }
  if (done === "retire") {
    return <Message title="Avis retiré" body="Il n'apparaît plus sur le site." />;
  }
  if (done === "erreur") {
    return (
      <Message
        title="Opération impossible"
        body="L'avis n'a pas pu être modifié. Réessayez dans un instant depuis le lien de l'e-mail."
      />
    );
  }

  const action = one(sp.action);
  if (
    (action !== "publier" && action !== "retirer") ||
    !verify(action as ModerationAction, id, sig)
  ) {
    return (
      <Message title="Lien invalide" body="Ce lien est incomplet ou n'est plus valable." />
    );
  }

  const review = await getReview(id, action === "publier" ? "attente" : "publie");
  if (!review) {
    return (
      <Message
        title={action === "publier" ? "Avis déjà traité" : "Avis déjà retiré"}
        body="Il n'y a plus rien à faire pour cet avis."
      />
    );
  }

  return (
    <>
      <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)]">
        {action === "publier" ? "Publier cet avis ?" : "Retirer cet avis ?"}
      </h1>
      <DiagonalRule className="mt-4 w-20" />

      <div className="mt-8 rounded-[var(--radius-card)] bg-[var(--color-bg)] p-6 ring-1 ring-[var(--ring-hairline)]">
        <Stars value={review.rating} starClassName="h-5 w-5" />
        <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
          «&nbsp;{review.text}&nbsp;»
        </p>
        <p className="mt-4 font-bold text-[var(--color-fg-strong)]">{review.name}</p>
        <p className="text-[0.9375rem] text-[var(--color-muted)]">
          {[review.city, reviewServiceLabel[review.service]]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>

      <form action={confirmModeration} className="mt-8">
        <input type="hidden" name="action" value={action} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="sig" value={sig} />
        <SubmitButton
          pendingLabel="Enregistrement…"
          className={`rs-press inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-pill)] px-6 text-[1.0625rem] font-semibold text-white ${
            action === "publier"
              ? "bg-[var(--color-accent)] hover:bg-[var(--color-accent-dark)]"
              : "bg-[var(--color-error)] hover:brightness-95"
          }`}
        >
          {action === "publier" ? "Publier cet avis" : "Retirer cet avis"}
        </SubmitButton>
      </form>
    </>
  );
}

export default function ModerationPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <Suspense fallback={null}>
        <Moderation searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
