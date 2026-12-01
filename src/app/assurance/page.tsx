import type { Metadata } from "next";
import { ButtonLink, CallButton, WhatsAppButton } from "@/components/Actions";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Check, DiagonalRule, Hl, Section, SectionTitle } from "@/components/Ui";
import { faq } from "@/data/faq";
import { JsonLd } from "@/components/JsonLd";
import { faqSchema } from "@/lib/seo";
import { activeOffers } from "@/data/offers";

export const metadata: Metadata = {
  /* Le titre porte la recherche (« assurance bris de glace pare-brise »), le H1
     reste « Assurance et prix » (ADR-088). */
  title: "Pare-brise et assurance bris de glace",
  alternates: { canonical: "/assurance" },
  // Aucune offre commerciale dans la description (ADR-011).
  description:
    "Ce que vous payez pour un bris de glace, comment l'assurance règle le pare-brise, et votre droit de choisir le réparateur (art. L211-5-1).",
};

/**
 * Assurance et prix — chaque point n'y est dit qu'une fois (ADR-034) :
 * ce que vous payez, puis le mécanisme, puis les offres, puis les questions.
 */
export default function AssurancePage() {
  const franchiseOffered = activeOffers.some((o) => o.id === "prise-en-charge");

  const points = [
    {
      title: "La garantie bris de glace",
      body: "Elle couvre le pare-brise et, selon les contrats, les autres vitrages. Elle figure dans la plupart des formules tous risques, en option ailleurs. Votre attestation d'assurance l'indique, et nous pouvons le vérifier avec vous.",
    },
    {
      title: "La franchise",
      body: franchiseOffered
        ? "C'est la part qui reste normalement à votre charge. Express PB la prend en charge dans son intégralité : vous ne la payez pas. Si elle est très élevée, le montant qui vous reste offert en plus peut être moins important — chaque dossier est étudié au cas par cas."
        : "C'est la part qui reste à votre charge, selon votre contrat.",
    },
    {
      title: "Votre bonus-malus",
      /* Formulation validée par Express PB le 2026-10-30 : aucune promesse
         générale sur le malus ni sur la prime. */
      body: "Un bris de glace n'est pas un sinistre responsable : il est en général sans malus, selon votre contrat. L'évolution de votre prime au renouvellement dépend de votre contrat et de votre assureur : nous ne pouvons pas la garantir.",
    },
    {
      title: "Le choix du réparateur",
      body: "L'article L. 211-5-1 du Code des assurances oblige votre assureur à vous rappeler que vous êtes libre de choisir votre réparateur. Votre prise en charge reste la même.",
    },
  ];

  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-16">
        <h1 className="text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
          Assurance et prix
        </h1>
        <DiagonalRule className="mt-4 w-20" />
        <p className="mt-5 max-w-2xl text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
          Ce que vous payez, et ce qui le détermine.
        </p>
      </div>

      {/* ── Ce que vous payez ────────────────────────────────────────────── */}
      <Section>
        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="rs-glass rounded-[var(--radius-card)] p-6 sm:p-8">
            <p className="font-display tnum text-[4rem] font-extrabold leading-none tracking-[-0.045em] text-[var(--color-accent)] sm:text-[4.75rem]">
              0&nbsp;€
            </p>
            <p className="mt-3 text-[1.25rem] font-bold text-[var(--color-fg-strong)]">
              avec la garantie bris de glace
            </p>
            <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
              Votre assureur nous paie directement&nbsp;: vous n&apos;avancez pas un centime.
              Si certains frais ne sont pas couverts, on vous les précise avant
              l&apos;intervention.
            </p>
          </div>
          <div className="rs-glass rounded-[var(--radius-card)] p-6 sm:p-8">
            <p className="text-[1.25rem] font-bold text-[var(--color-fg-strong)]">
              Sans cette garantie
            </p>
            <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
              L&apos;intervention vous est facturée. Le prix varie beaucoup
              selon le véhicule et le vitrage (capteur de pluie, dégivrage,
              caméra) : on établit un devis personnalisé, et vous le
              connaissez avant toute intervention.
            </p>
          </div>
        </div>
      </Section>

      {/* ── Le mécanisme : quatre points, une liste à filets ──────────────── */}
      <Section tone="white">
        <SectionTitle>
          Comment ça <Hl>marche</Hl>
        </SectionTitle>
        <ol className="mt-10 max-w-3xl divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          {points.map((point, i) => (
            <li key={point.title} className="flex gap-5 py-6">
              <span
                aria-hidden="true"
                className="tnum w-6 shrink-0 pt-0.5 text-[1.125rem] font-bold text-[var(--color-accent)]"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">
                  {point.title}
                </h3>
                <p className="mt-1.5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
                  {point.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── Offres : jamais sans leurs conditions (ADR-011) ───────────────── */}
      {activeOffers.length > 0 && (
        <Section id="offres">
          <SectionTitle>
            Les offres <Hl>en cours</Hl>
          </SectionTitle>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {activeOffers.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col rs-glass rounded-[var(--radius-card)] p-6 sm:p-7"
              >
                <h3 className="text-[1.25rem] font-bold text-[var(--color-fg-strong)]">
                  {offer.title}
                </h3>
                <p className="mt-2 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
                  {offer.claim}
                </p>
                <p className="mt-5 text-[0.9375rem] font-semibold text-[var(--color-fg-strong)]">
                  Conditions
                </p>
                <ul className="mt-2 space-y-2 text-[0.9375rem] leading-snug text-[var(--color-muted)]">
                  {offer.conditions.map((c) => (
                    <li key={c} className="flex gap-2.5">
                      <Check className="h-[18px] w-[18px]" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ── FAQ complète ─────────────────────────────────────────────────── */}
      <Section id="faq" tone="white">
        <SectionTitle>
          Toutes les <Hl>questions</Hl>
        </SectionTitle>
        <div className="mt-8 max-w-3xl">
          <FaqAccordion items={faq} />
        </div>
      </Section>

      <Section>
        <div className="max-w-2xl">
          <h2 className="text-[1.85rem] font-bold leading-[1.15] tracking-[-0.015em] text-[var(--color-fg-strong)] sm:text-[2.25rem]">
            Vous voulez savoir si vous êtes <Hl>couvert</Hl>&nbsp;?
          </h2>
          <DiagonalRule className="mt-4 w-16" />
          <p className="mt-5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
            Donnez-nous votre véhicule et votre assureur : on vérifie avec vous.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href="/rendez-vous" variant="primary">
              Prendre rendez-vous
            </ButtonLink>
            <WhatsAppButton />
            <div className="hidden md:block">
              <CallButton variant="secondary" label="" showNumber />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
