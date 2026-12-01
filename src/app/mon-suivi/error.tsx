"use client";

import { CallLine } from "@/components/Actions";

/** Le stockage ne répond pas : le client sait quoi faire, et rien n'est effacé. */
export default function SuiviError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6" role="alert">
      <h1 className="font-display text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)]">
        Votre espace est momentanément indisponible
      </h1>
      <p className="mt-4 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
        Votre dossier n&apos;est pas perdu. Réessayez un peu plus tard, ou appelez-nous : nous avons tout
        sous la main.
      </p>
      <CallLine className="mt-6" />
      <button
        type="button"
        onClick={reset}
        className="rs-press mt-3 min-h-[48px] w-full font-semibold text-[var(--color-accent)] underline underline-offset-4"
      >
        Réessayer
      </button>
    </div>
  );
}
