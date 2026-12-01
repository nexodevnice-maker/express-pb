import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonClass } from "@/components/Actions";
import { SubmitButton } from "@/components/SubmitButton";
import { loyalty, loyaltyEnabled, loyaltyEuros } from "@/data/offers";
import { DiagonalRule } from "@/components/Ui";
import { getDemande, verifyStaff, type StaffAction } from "@/lib/suivi-store";
import { confirmStaffAction } from "../actions";

export const metadata: Metadata = {
  title: "Suivi d'une demande",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

const COPY: Record<StaffAction, { ask: string; button: string; done: string }> = {
  confirmee: {
    ask: "Confirmer le rendez-vous ?",
    button: "Rendez-vous confirmé",
    done: "Rendez-vous confirmé",
  },
  realisee: {
    ask: "L'intervention est-elle faite ?",
    button: "Intervention faite",
    done: "Intervention enregistrée",
  },
  annulee: {
    ask: "Annuler cette demande ?",
    button: "Annuler la demande",
    done: "Demande annulée",
  },
  "bonus-verse": {
    ask: "Le bonus est-il versé ?",
    button: "Bonus versé",
    done: "Bonus enregistré comme versé",
  },
  "parrainage-verse": {
    ask: "Le parrainage est-il versé ?",
    button: "Parrainage versé",
    done: "Parrainage enregistré comme versé",
  },
};

const earned = `${loyalty.pointsPerClient} points, soit ${loyaltyEuros(loyalty.pointsPerClient)}`;

/** Ce que l'intervention a changé sur la carte du parrain (ADR-078). */
const POINTS: Record<string, string> = {
  ajoute: `${earned}, ajoutés au parrain. Il est prévenu par e-mail.`,
  deja: "Les points de ce parrainage étaient déjà comptés : rien n'a été ajouté.",
  sans: "Cette demande n'a pas de parrain : aucun point. Si elle vient d'un parrain, rattachez-la depuis sa carte, dans l'administration.",
  impact: "Une réparation d'impact ne rapporte aucun point.",
  verse: "Ce parrainage était déjà versé : aucun point.",
  erreur: "Les points n'ont pas pu être ajoutés. Ouvrez l'administration pour réessayer.",
};

function Message({ title, body }: { title: string; body: string }) {
  return (
    <>
      <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)]">
        {title}
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <p className="mt-5 text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">{body}</p>
    </>
  );
}

/**
 * Page ouverte depuis les boutons de l'e-mail d'une demande (ADR-068).
 * Un lien seul ne change rien : il faut appuyer sur le bouton. Les aperçus
 * de liens des messageries ne peuvent donc rien déclencher.
 */
async function Statut({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const done = one(sp.fait);

  if (done) {
    if (done in COPY) {
      const prevenu = one(sp.prevenu);
      const points = POINTS[one(sp.points) ?? ""];
      return (
        <>
          <Message
            title={COPY[done as StaffAction].done}
            body={
              prevenu === "deja"
                ? "C'était déjà enregistré : le client n'a pas été prévenu une seconde fois."
                : prevenu === "1"
                  ? "C'est enregistré, et le client est prévenu par e-mail."
                  : "C'est enregistré, mais aucun e-mail n'a été envoyé au client : pensez à le prévenir si besoin."
            }
          />
          {points && (
            <p className="mt-4 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-4 py-3 text-[1.0625rem] font-semibold leading-snug text-[var(--color-accent-dark)]">
              {points}
            </p>
          )}
          {done === "bonus-verse" && (
            <p className="mt-4 text-[1rem] leading-snug text-[var(--color-muted)]">
              Ce bonus est celui du client : il ne change pas les points de fidélité.
            </p>
          )}
          {loyaltyEnabled && (
            <Link href="/administration/sso" className={buttonClass("secondary", "mt-6 min-h-[52px] w-full sm:w-auto")}>
              Ouvrir l&apos;administration
            </Link>
          )}
        </>
      );
    }
    if (done === "introuvable") {
      return <Message title="Demande introuvable" body="Cette demande n'existe plus." />;
    }
    if (done === "erreur") {
      return (
        <Message
          title="Opération impossible"
          body="Rien n'a été modifié. Réessayez dans un instant depuis le lien de l'e-mail."
        />
      );
    }
    return <Message title="Lien invalide" body="Ce lien est incomplet ou n'est plus valable." />;
  }

  const owner = one(sp.c) ?? "";
  const id = one(sp.id) ?? "";
  const action = one(sp.action) ?? "";
  const sig = one(sp.sig) ?? "";

  if (!verifyStaff(owner, id, action, sig)) {
    return <Message title="Lien invalide" body="Ce lien est incomplet ou n'est plus valable." />;
  }

  const d = await getDemande(owner, id);
  if (!d) {
    return <Message title="Demande introuvable" body="Cette demande n'existe plus." />;
  }

  const copy = COPY[action];
  return (
    <>
      <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)]">
        {copy.ask}
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <div className="rs-glass mt-8 rounded-[var(--radius-card)] p-6">
        <p className="font-bold text-[var(--color-fg-strong)]">{d.name}</p>
        <p className="mt-1 text-[1rem] text-[var(--color-fg)]">
          {d.serviceLabel} · {d.vehicle}
        </p>
        <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
          {d.city ?? d.address}
        </p>
        {action === "realisee" && loyaltyEnabled && (
          <p className="mt-3 text-[0.9375rem] font-semibold leading-snug text-[var(--color-accent-dark)]">
            {d.referrer
              ? `Parrain : ${d.referrer.name ?? d.referrer.email}. S'il remplace un vitrage, ce client lui rapporte ${earned}.`
              : "Pas de parrain sur cette demande : aucun point."}
          </p>
        )}
        {action === "parrainage-verse" && d.referrer && (
          <p className="mt-3 text-[0.9375rem] text-[var(--color-fg)]">
            Parrain : <strong>{d.referrer.email}</strong>
          </p>
        )}
      </div>
      <form action={confirmStaffAction} className="mt-8">
        <input type="hidden" name="c" value={owner} />
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="action" value={action} />
        <input type="hidden" name="sig" value={sig} />
        <SubmitButton
          pendingLabel="Enregistrement…"
          className={`rs-press inline-flex min-h-[52px] items-center justify-center rounded-[var(--radius-pill)] px-6 text-[1.0625rem] font-semibold text-white ${
            action === "annulee"
              ? "bg-[var(--color-error)]"
              : "bg-[var(--color-accent)] hover:bg-[var(--color-accent-dark)]"
          }`}
        >
          {copy.button}
        </SubmitButton>
      </form>
    </>
  );
}

export default function StatutPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
      <Suspense fallback={null}>
        <Statut searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
