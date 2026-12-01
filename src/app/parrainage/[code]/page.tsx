import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DiagonalRule } from "@/components/Ui";
import { activeOffers } from "@/data/offers";
import { getReferralCode, normalizeReferralCode } from "@/lib/suivi-store";
import { JoinForm } from "../JoinForm";

export const metadata: Metadata = {
  title: "Votre invitation",
  description: "Un proche vous recommande Express PB.",
  robots: { index: false, follow: false },
};

/* Seule page à adresse variable du site : le menu commun lit l'adresse, cette
   page ne peut donc pas être préparée à l'avance. */
export const instant = false;

type Params = Promise<{ code: string }>;

const offer = activeOffers.find((o) => o.id === "parrainage");

async function Invitation({ params }: { params: Params }) {
  await connection();
  const code = normalizeReferralCode((await params).code);
  const referral = code && offer ? await getReferralCode(code).catch(() => null) : null;

  if (!code || !referral) {
    return (
      <>
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)]">
          Ce lien n&apos;est plus valable
        </h1>
        <DiagonalRule className="mt-4 w-20" />
        <p className="mt-5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
          Demandez à votre proche de vous le renvoyer. Vous pouvez aussi faire
          votre demande directement.
        </p>
        <Link
          href="/rendez-vous"
          className="rs-press mt-6 inline-flex min-h-[52px] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-6 font-semibold text-white"
        >
          Prendre rendez-vous
        </Link>
      </>
    );
  }

  return (
    <>
      <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
        Votre invitation
      </p>
      <h1 className="mt-3 text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.5rem]">
        <span className="text-[var(--color-accent)]">{referral.name}</span> vous
        recommande Express PB
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <p className="mt-5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
        Inscrivez-vous : votre espace client est créé, avec la mention « parrainé
        par {referral.name} ». L&apos;inscription est gratuite et ne vous engage à
        rien.
      </p>

      <div className="rs-glass relative mt-8 rounded-[var(--radius-card)] p-6 sm:p-8">
        <JoinForm referral={code} />
      </div>

      <p className="mt-6 text-[0.9375rem] leading-[1.6] text-[var(--color-muted)]">
        {referral.name} verra votre nom et où en est votre parrainage, jamais le
        détail de votre demande. Si vous remplacez un vitrage chez Express PB,{" "}
        {referral.name} reçoit 100&nbsp;€.{" "}
        <Link href="/mentions-legales#donnees" className="underline underline-offset-4">
          Vos données
        </Link>
      </p>
    </>
  );
}

/** La page du lien envoyé à un proche (ADR-076). */
export default function ParrainagePage({ params }: { params: Params }) {
  return (
    <div className="mx-auto max-w-xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
      <Suspense
        fallback={<p className="text-[1.0625rem] text-[var(--color-muted)]">Chargement de votre invitation…</p>}
      >
        <Invitation params={params} />
      </Suspense>
    </div>
  );
}
