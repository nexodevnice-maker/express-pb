import Link from "next/link";
import { ButtonLink, CallButton, WhatsAppButton } from "@/components/Actions";
import { DiagonalRule } from "@/components/Ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <p className="tnum text-[0.8125rem] font-bold uppercase tracking-[0.2em] text-[var(--color-accent)]">
        Erreur 404
      </p>
      <h1 className="mt-4 text-[2rem] font-bold leading-tight text-[var(--color-fg-strong)] sm:text-[2.5rem]">
        Cette page n&apos;existe pas
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <p className="mt-5 text-[1.0625rem] leading-relaxed text-[var(--color-muted)]">
        Si vous cherchiez à nous joindre pour un pare-brise, le plus rapide
        reste le téléphone ou WhatsApp.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <ButtonLink href="/rendez-vous" variant="primary">
          Demander une intervention
        </ButtonLink>
        <WhatsAppButton />
        <CallButton variant="secondary" label="" showNumber />
      </div>
      <p className="mt-8">
        <Link
          href="/"
          className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
        >
          Retour à l&apos;accueil
        </Link>
      </p>
    </div>
  );
}
