import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, CallButton, WhatsAppButton } from "@/components/Actions";
import { JsonLd } from "@/components/JsonLd";
import { Check, DiagonalRule, Hl, Section } from "@/components/Ui";
import { areasIn, areasSentence, business, isProvided } from "@/config/business";
import { siteUrl } from "@/config/site";
import { commitments } from "@/data/commitments";
import { prestationPath, prestations } from "@/data/prestations";
import { suppliers, vehicles } from "@/data/services";
import { villePath, villes } from "@/data/villes";
import { identity } from "@/data/faq";
import { BUSINESS_ID, breadcrumbSchema, faqSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "À propos d'Express PB, vitrage automobile à domicile" },
  /* L'identité qui distingue Express PB de ses homonymes (2026-11-06). */
  description:
    "Express PB (Express Pare-Brise) : pare-brise remplacé ou réparé à domicile ou sur votre lieu de travail.",
  alternates: { canonical: "/a-propos" },
};

/**
 * À propos (ADR-089) : qui est Express PB, en faits vérifiables seulement — ceux
 * du Kbis, de `business.ts` et des engagements confirmés. Ni date de création,
 * ni nombre d'interventions, ni ancienneté : Express PB ne les a pas donnés.
 */
export default function AProposPage() {
  const { legal } = business;
  const rules = [
    `Pièces et pose garanties ${commitments.warranty}, selon les conditions applicables.`,
    "Un devis personnalisé : vous connaissez le prix avant toute intervention.",
    "Avec la garantie bris de glace, vous n'avancez pas un centime : votre assureur nous paie directement.",
    "Vous choisissez votre réparateur : votre assureur ne peut pas vous imposer le sien.",
    "Seuls de vrais avis de clients sont publiés, jamais d'avis rédigés ou achetés.",
    "Les conditions de chaque offre sont écrites en clair, à côté de l'offre.",
  ];

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            url: `${siteUrl()}/a-propos`,
            name: `À propos de ${business.name}`,
            inLanguage: "fr-FR",
            mainEntity: { "@id": BUSINESS_ID() },
          },
          breadcrumbSchema([
            { name: "Accueil", path: "/" },
            { name: "À propos", path: "/a-propos" },
          ]),
          faqSchema([identity]),
        ]}
      />
      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 sm:pt-16">
        <h1 className="text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
          {business.name}, <Hl>{business.tagline.toLowerCase()}</Hl>
        </h1>
        <DiagonalRule className="mt-5 w-20" />
        <p className="mt-5 max-w-2xl text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
          {business.name} répare et remplace les vitrages automobiles là où se trouve votre véhicule&nbsp;: devant chez
          vous ou sur votre lieu de travail, {areasIn}. Pas d&apos;atelier où déposer la voiture, pas de demi-journée
          perdue&nbsp;: on vient à vous, avec le vitrage et le matériel.
        </p>
      </div>

      <Section tone="white">
        <div className="grid max-w-5xl gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-[1.5rem] font-bold text-[var(--color-fg-strong)]">Ce que nous faisons</h2>
            <ul className="mt-4 space-y-3">
              {prestations.map((p) => (
                <li key={p.slug}>
                  <Link href={prestationPath(p)} className="text-[1.0625rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">{vehicles}</p>
            <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
              Nous travaillons avec les fournisseurs professionnels {suppliers}. Le recalibrage des caméras d&apos;aide à la
              conduite est fait par nous quand c&apos;est possible, par un spécialiste partenaire pour les cas plus complexes.
            </p>
          </div>
          <div>
            <h2 className="text-[1.5rem] font-bold text-[var(--color-fg-strong)]">Nos règles</h2>
            <ul className="mt-4 space-y-2.5">
              {rules.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
                  <Check className="mt-1.5 h-4 w-4 shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section>
        <h2 className="text-[1.5rem] font-bold text-[var(--color-fg-strong)]">Où nous intervenons</h2>
        <p className="mt-3 max-w-2xl text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
          Zone d&apos;intervention&nbsp;: {areasSentence.toLowerCase()}, {business.hours.long}. En moyenne sous{" "}
          {commitments.delay}, selon la disponibilité des pièces et des rendez-vous.
        </p>
        <ul className="mt-5 flex max-w-4xl flex-wrap gap-x-5 gap-y-2">
          {villes.map((v) => (
            <li key={v.slug}>
              <Link href={villePath(v)} className="text-[1rem] text-[var(--color-accent)] underline-offset-4 hover:underline">
                {v.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="white">
        <h2 className="text-[1.5rem] font-bold text-[var(--color-fg-strong)]">L&apos;entreprise</h2>
        <dl className="mt-5 grid max-w-3xl gap-x-8 gap-y-3 text-[1.0625rem] sm:grid-cols-[12rem_1fr]">
          <dt className="font-semibold text-[var(--color-fg-strong)]">Raison sociale</dt>
          <dd className="text-[var(--color-fg)]">{isProvided(legal.legalName) ? `${legal.legalName}, ${legal.legalForm}` : "À remplir"}</dd>
          <dt className="font-semibold text-[var(--color-fg-strong)]">Immatriculation</dt>
          <dd className="text-[var(--color-fg)]">{legal.rcs}</dd>
          <dt className="font-semibold text-[var(--color-fg-strong)]">Siège</dt>
          <dd className="text-[var(--color-fg)]">
            {isProvided(legal.addressStreet) ? `${legal.addressStreet}, ${legal.addressPostalCode} ${legal.addressCity}` : "À remplir"} — sans accueil du public, nous venons à vous
          </dd>
          <dt className="font-semibold text-[var(--color-fg-strong)]">Président</dt>
          <dd className="text-[var(--color-fg)]">{legal.publicationManager.replace(/, président$/, "")}</dd>
        </dl>
        {isProvided(legal.legalName) && (
        <p className="mt-5 max-w-3xl text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
          {business.name}, le spécialiste du pare-brise à
          domicile, est la société {legal.legalName} immatriculée au {legal.rcs}, dont le siège est à {legal.addressCity}.
        </p>
        )}
        <p className="mt-3 text-[1rem] text-[var(--color-muted)]">
          Toutes les informations légales&nbsp;:{" "}
          <Link href="/mentions-legales" className="underline underline-offset-4">mentions légales</Link>.
        </p>
      </Section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/rendez-vous">Demander une intervention</ButtonLink>
          <CallButton />
          <WhatsAppButton message="Bonjour, j'ai une question sur un pare-brise." />
        </div>
      </div>
    </>
  );
}
