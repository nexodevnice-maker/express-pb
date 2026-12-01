import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { CallLine } from "@/components/Actions";
import { DiagonalRule } from "@/components/Ui";
import { readSession, SESSION_COOKIE } from "@/lib/suivi-store";
import { LoginForm } from "./LoginForm";
import { OpenEspace } from "./OpenEspace";

export const metadata: Metadata = {
  title: "Mon suivi",
  description: "Suivez votre demande d'intervention Express PB.",
  robots: { index: false, follow: false },
};

/** Déjà connecté : on file directement à l'espace, son intro comprise. */
async function AlreadyIn() {
  await connection();
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  return owner ? <OpenEspace /> : null;
}

/**
 * « Mon suivi » — connexion (ADR-068). Pas de compte ni de mot de passe :
 * l'adresse e-mail de la demande, et un code à 6 chiffres qu'on y reçoit.
 */
export default function MonSuiviPage() {
  return (
    <div className="mx-auto max-w-xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
      <Suspense fallback={null}>
        <AlreadyIn />
      </Suspense>

      <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
        Espace client
      </p>
      <h1 className="mt-3 text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.5rem]">
        Mon suivi
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <p className="mt-5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
        Retrouvez vos demandes, leur avancement, et choisissez comment
        recevoir vos avantages. Pas de mot de passe : on vous envoie un code
        par e-mail.
      </p>

      <div className="rs-glass mt-8 rounded-[var(--radius-card)] p-6 sm:p-8">
        <LoginForm />
      </div>

      <p className="mt-8 text-[0.9375rem] leading-[1.6] text-[var(--color-muted)]">
        Une question&nbsp;? Appelez-nous, on vous répond directement.
      </p>
      <CallLine className="mt-4" />
    </div>
  );
}
