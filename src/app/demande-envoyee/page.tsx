import type { Metadata } from "next";
import Link from "next/link";
import { CallButton, WhatsAppButton } from "@/components/Actions";
import { DiagonalRule, Hl } from "@/components/Ui";
import { business } from "@/config/business";

export const metadata: Metadata = {
  title: "Votre demande est enregistrée",
  description:
    "Votre demande d'intervention est enregistrée. Nous vous rappelons pour vérifier votre prise en charge et fixer le créneau.",
  // Une page d'après-formulaire n'a rien à faire dans un moteur de recherche.
  robots: { index: false, follow: true },
};

/**
 * Confirmation après envoi du formulaire (ADR-040).
 *
 * Page générique, **sans aucune donnée personnelle dans l'URL** : elle dit ce
 * qui va se passer, d'où viendra l'appel et ce à quoi il sert. Aucun délai
 * chiffré tant que ceux d'Express PB ne sont pas confirmés (ADR-017).
 */
export default function DemandeEnvoyeePage() {
  const points = [
    {
      title: "L'appel viendra du " + business.phone.display,
      body: "C'est notre numéro, le même que pour WhatsApp. Enregistrez-le, vous saurez que c'est nous.",
    },
    {
      title: "Il dure quelques minutes",
      body: "Le temps de vérifier votre garantie bris de glace, d'identifier le vitrage exact de votre véhicule et de convenir d'un créneau.",
    },
    {
      title: "Rien n'est engagé",
      body: "Tant que vous n'avez pas confirmé, vous n'avez aucune démarche à faire auprès de votre assureur.",
    },
    /* ADR-068 : la porte d'entrée du suivi, au moment où on en a besoin. */
    {
      title: "Suivez votre demande en ligne",
      body: "Dans « Mon suivi », avec votre e-mail, vous voyez chaque étape et choisissez comment recevoir vos avantages.",
    },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
      <div className="rounded-[1.5rem] bg-[var(--color-bg)] p-6 text-center shadow-[0_24px_70px_-30px_rgb(17_32_66_/_0.45)] ring-1 ring-[var(--ring-hairline)] sm:p-10">
        <span
          aria-hidden="true"
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-accent-soft)]"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12.5 9 17.5 20 6.5" />
          </svg>
        </span>

        <h1 className="mt-6 text-[1.85rem] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.25rem]">
          Votre demande est enregistrée
          <span className="mt-1 block">
            <Hl>Nous vous rappelons</Hl>
          </span>
        </h1>
        <DiagonalRule className="mx-auto mt-5 w-20" />

        <dl className="mt-8 space-y-5 text-left">
          {points.map((p) => (
            <div key={p.title}>
              <dt className="text-[1.0625rem] font-bold text-[var(--color-fg-strong)]">
                {p.title}
              </dt>
              <dd className="mt-1 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
                {p.body}
              </dd>
            </div>
          ))}
        </dl>
        {/* Un vrai chargement : le proxy ouvre l'espace d'un client connecté (ADR-118). */}
        <a
          href="/mon-suivi"
          className="rs-press mt-7 inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-pill)] border-2 border-[var(--color-border-strong)] px-6 text-[1.0625rem] font-semibold text-[var(--color-fg)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
        >
          Ouvrir Mon suivi
        </a>
      </div>

      <div className="mt-8 text-center">
        <p className="text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
          Une photo du vitrage nous aide à préparer l&apos;intervention.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <WhatsAppButton label="Envoyer une photo par WhatsApp" />
          {/* Sur mobile, l'appel est déjà dans la barre du bas */}
          <div className="hidden md:block">
            <CallButton variant="secondary" label="" showNumber />
          </div>
        </div>
        <p className="mt-8">
          <Link
            href="/"
            className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
          >
            Revenir à l&apos;accueil
          </Link>
        </p>
      </div>
    </div>
  );
}
