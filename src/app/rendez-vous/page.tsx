import type { Metadata } from "next";
import { Suspense } from "react";
import { CallButton, WhatsAppButton } from "@/components/Actions";
import { DiagonalRule, Todo } from "@/components/Ui";
import { areaCodesSpoken, business } from "@/config/business";
import { BookingForm } from "./BookingForm";
import { isBookingEnabled } from "./actions";

export const metadata: Metadata = {
  title: "Rendez-vous pare-brise à domicile",
  alternates: { canonical: "/rendez-vous" },
  /* ≤ 155 caractères (ADR-088) : la zone en codes, « dans le 06, le 83 et le 13 ». */
  description: `Pare-brise, impact ou autre vitrage : votre demande en trois étapes. Intervention à domicile ${business.mainCity.at}, dans ${areaCodesSpoken}.`,
};

/**
 * `?besoin=remplacement|impact|vitrage` (lien entrant) pré-coche la réponse :
 * le visiteur ne refait pas un choix qu'il vient de faire.
 */
function readBesoin(value: string | string[] | undefined) {
  const v = Array.isArray(value) ? value[0] : value;
  return v === "remplacement" || v === "impact" || v === "vitrage"
    ? v
    : undefined;
}

/**
 * Lire un paramètre d'URL est une donnée de requête : avec les Cache
 * Components de Next 16, cela doit vivre dans une frontière `<Suspense>`,
 * sinon la page entière cesse d'être prérendable. (`export const dynamic`
 * est refusé dans ce mode.) Le reste de la page reste donc statique.
 */
async function PrefilledBookingForm({
  enabled,
  searchParams,
}: {
  enabled: boolean;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <BookingForm enabled={enabled} initialService={readBesoin(params.besoin)} />
  );
}

/** Repère d'étapes figé, le temps que le formulaire arrive. */
function FormSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="mb-8 flex items-center gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-1 items-center gap-2">
            <div className="h-8 w-8 shrink-0 rounded-full bg-[var(--color-border)]" />
            {i < 2 && <div className="ml-1 h-px flex-1 bg-[var(--color-border)]" />}
          </div>
        ))}
      </div>
      <div className="h-4 w-40 rounded bg-[var(--color-border)]" />
      <div className="mt-4 h-12 rounded-[var(--radius-btn)] bg-[var(--color-border)]" />
      <div className="mt-6 h-12 rounded-[var(--radius-btn)] bg-[var(--color-border)]" />
      <div className="mt-3 h-12 rounded-[var(--radius-btn)] bg-[var(--color-border)]" />
    </div>
  );
}

export default async function RendezVousPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const enabled = await isBookingEnabled();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="text-[2rem] font-bold leading-tight text-[var(--color-fg-strong)] sm:text-[2.5rem]">
        Demander une intervention
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <p className="mt-5 text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
        Trois étapes. Nous vous rappelons pour fixer le créneau et vérifier
        votre prise en charge.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <CallButton variant="secondary" label="" showNumber />
        <WhatsAppButton />
      </div>

      {!enabled && (
        <div className="mt-8">
          <Todo label="Formulaire pas encore branché">
            <p>
              L&apos;envoi des demandes n&apos;est pas encore configuré : si
              vous remplissez ce formulaire maintenant,{" "}
              <strong>votre demande ne sera pas transmise</strong>.
            </p>
            <p className="mt-2">
              Utilisez le téléphone ou WhatsApp ci-dessus.
            </p>
          </Todo>
        </div>
      )}

      <div className="mt-10">
        <Suspense fallback={<FormSkeleton />}>
          <PrefilledBookingForm
            enabled={enabled}
            searchParams={searchParams}
          />
        </Suspense>
      </div>
    </div>
  );
}
