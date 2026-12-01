import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { JsonLd } from "@/components/JsonLd";
import { faqSchema, websiteSchema } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink, CallButton, WhatsAppButton } from "@/components/Actions";
import { FaqAccordion } from "@/components/FaqAccordion";
import { BookingForm } from "@/app/rendez-vous/BookingForm";
import { isBookingEnabled } from "@/app/rendez-vous/actions";
import { CountUp } from "@/components/CountUp";
import { ZoneTodo } from "@/components/ZoneTodo";
import { GlazingTabs } from "@/components/GlazingTabs";
import { CityFinder } from "@/components/CityFinder";
import { CoverageMap } from "@/components/CoverageMap";
import { ImpactDiagnostic } from "@/components/ImpactDiagnostic";
import { ReassuranceBar } from "@/components/ReassuranceBar";
import { MiniWindshield } from "@/components/GlassMotif";
import { InsuranceFlow } from "@/components/InsuranceFlow";
import { OffersCarousel } from "@/components/OffersCarousel";
import { Reviews } from "@/components/Reviews";
/* Illustration en attendant de vraies photos d'intervention d'Express PB (à fournir). */
import photoIntervention from "../../public/scene/pare-brise-couchant.webp";
import {
  DiagonalRule,
  Hl,
  IconCar,
  Section,
  SectionTitle,
  ZeroBand,
} from "@/components/Ui";
import { faqHome } from "@/data/faq";
import { activeOffers } from "@/data/offers";
import { areaCodesSpoken, areasIn, business } from "@/config/business";
import { mainCommunes } from "@/data/communes";
import { villeByName, villePath } from "@/data/villes";
import { prestationPath, prestations } from "@/data/prestations";
import { vehicles } from "@/data/services";
import { steps } from "@/data/steps";


/**
 * Accueil — ADR-033 (les 0 € en tête du titre) et ADR-034 (aucune
 * information inutile). Chaque section répond à une seule question, et une
 * information ne s'y lit qu'une fois.
 */

/* Le titre porte la recherche principale (« pare-brise Nice », ADR-087) ; le H1, lui,
   reste celui de la DA (ADR-013). Aucune offre ici (ADR-011). */
export const metadata: Metadata = {
  /* ≤ 60 caractères : le titre entier s'affiche dans Google (ADR-088). */
  /* La marque en tête (2026-11-06) : la recherche « Express PB » doit tomber sur ce site,
     et « pare-brise à domicile, Nice » reste dans le titre. */
  title: { absolute: "Express PB — pare-brise réparé ou remplacé à domicile" },
  description: "Express PB (Express Pare-Brise) : pare-brise réparé ou remplacé à domicile. Recalibrage ADAS, réglé par votre assurance bris de glace.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const bookingEnabled = await isBookingEnabled();
  const bonus = activeOffers.find((o) => o.id === "jusqu-a-400");
  const otherOffers = activeOffers.filter((o) => o !== bonus);

  return (
    <>
      <JsonLd data={[websiteSchema(), faqSchema(faqHome)]} />
      {/* ── Hero : bandeau photo, puis la carte remontée par-dessus (ADR-030).
             ⚠️ Photo provisoire (ADR-030, ASSET_INVENTORY) : elle sera
             remplacée par un vrai cliché d'intervention. ─────────────────── */}
      <section className="relative bg-[var(--color-page)]">
        <div className="rs-hero-photo relative h-[200px] w-full overflow-hidden sm:h-[300px] lg:h-[360px]">
          <Image
            src={photoIntervention}
            alt="Illustration : la route vue à travers un pare-brise, au coucher du soleil."
            fill
            priority
            sizes="100vw"
            placeholder="blur"
            className="object-cover object-[50%_45%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[rgb(17_32_66_/_0.3)] via-[rgb(17_32_66_/_0.1)] to-[rgb(17_32_66_/_0.04)]"
          />
          {/* Le « 0 € » en affiche posé ici (ADR-058) a été retiré le
              2026-10-30 à la demande de l'utilisateur (ADR-064) : la photo
              reste nue, le titre dit déjà « 0 € à avancer ». */}
        </div>

        <div className="relative mx-auto -mt-12 max-w-6xl px-4 pb-14 sm:-mt-16 sm:px-6 sm:pb-20">
          <div className="rounded-[1.5rem] bg-[var(--color-bg)] p-5 shadow-[0_24px_70px_-28px_rgb(17_32_66_/_0.45)] ring-1 ring-[var(--ring-hairline)] sm:p-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-start lg:gap-12 lg:p-12">
            <div className="lg:pt-6">
              {/* Sur le modèle de la référence (ADR-033) : la question, puis
                  la réponse en bleu. La vitre ferme le titre (ADR-027). */}
              {/* Chaque ligne sort de derrière son masque à la fin de
                  l'intro, l'une après l'autre (ADR-065, séquence relevée sur
                  la référence). `--i` : le rang de la ligne. */}
              <h1 className="text-[2rem] font-bold leading-[1.1] tracking-[-0.025em] text-[var(--color-fg-strong)] sm:text-[3rem] lg:text-[3.5rem]">
                {/* Plus de fissure derrière « cassé » : retirée à la demande
                    de l'utilisateur le 2026-10-30 (ADR-047). Le bris se
                    raconte à l'intro et au diagnostic ; dans le titre, il
                    encombrait la seule phrase qui doit se lire d'un coup. */}
                <span className="rs-hero-line" style={{ "--i": 0 } as CSSProperties}>
                  <span>Pare-brise cassé&nbsp;?</span>
                </span>
                <Hl block>
                  <span className="rs-hero-line" style={{ "--i": 1 } as CSSProperties}>
                    <span>On vient chez vous,</span>
                  </span>
                  <span className="rs-hero-line" style={{ "--i": 2 } as CSSProperties}>
                    <span>
                      0&nbsp;€ à avancer.
                      <MiniWindshield className="ml-3 h-[0.95em]" />
                    </span>
                  </span>
                </Hl>
              </h1>
              <DiagonalRule className="rs-hero-rule mt-5 w-24" />
              {/* La condition des 0 €, attachée au titre, jamais en astérisque */}
              {/* Réécrite le 2026-10-30 à la demande de l'utilisateur : elle
                  ouvrait sur une liste de départements. Elle ouvre désormais
                  sur ce qu'on fait pour le visiteur. Chaque fait vient des
                  données confirmées (horaires, zone) ; la condition des 0 €
                  reste attachée (ADR-033). */}
              <p
                className="rs-hero-in mt-5 max-w-md text-[1.125rem] leading-[1.6] text-[var(--color-fg)] sm:text-[1.25rem]"
                style={{ "--d": "700ms" } as CSSProperties}
              >
                On se déplace chez vous ou au travail,{" "}
                <strong className="whitespace-nowrap font-semibold text-[var(--color-fg-strong)]">
                  {business.hours.days7}
                </strong>
                , {business.mainCity.at} et partout dans {areaCodesSpoken}.
                Avec la garantie bris de glace, vous n&apos;avancez pas un
                centime&nbsp;: votre assureur nous paie directement.
              </p>
              {/* Sur mobile, le module de demande suit directement : WhatsApp
                  est proposé plus bas dans la page (ADR-069). */}
              <div
                className="rs-hero-in mt-8 hidden md:block"
                style={{ "--d": "850ms" } as CSSProperties}
              >
                <WhatsAppButton label="Envoyer une photo par WhatsApp" />
              </div>
            </div>

            {/* La demande se fait entièrement ici, à toutes les tailles
                (ADR-022, étendu par ADR-034). Elle arrive en dernier. */}
            <div
              className="rs-hero-in mt-8 md:max-w-xl lg:mt-0 lg:max-w-none"
              style={{ "--d": "1000ms" } as CSSProperties}
            >
              <BookingForm variant="module" enabled={bookingEnabled} />
            </div>
          </div>
        </div>
      </section>

      {/* Dix arguments courts qui défilent : on n'en lit pas dix empilés,
          on en attrape trois qui passent (ADR-045). */}
      <ReassuranceBar />

      {/* ── Combien ça coûte ─────────────────────────────────────────────── */}
      <Section id="prix" tone="white">
        <SectionTitle
          n="01"
          variant="big"
          eyebrow="Pourquoi le remplacement de pare-brise ne vous coûte rien"
        >
          Combien ça vous <Hl>coûte</Hl>&nbsp;?
        </SectionTitle>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="rs-curtain rs-glass rounded-[var(--radius-card)] p-6 sm:p-8">
            <p className="font-display tnum text-[4rem] font-extrabold leading-none tracking-[-0.045em] text-[var(--color-accent)] sm:text-[4.75rem]">
              0&nbsp;€
            </p>
            <p className="mt-3 text-[1.25rem] font-bold text-[var(--color-fg-strong)]">
              avec la garantie bris de glace
            </p>
            {/* Les trois puces d'avant disaient exactement ce que ce schéma
                montre — qui paie, à qui, et ce qu'il vous reste. Une seule
                lecture, et elle tient sur un écran de téléphone (ADR-042). */}
            <InsuranceFlow className="mt-7" />
          </div>

          <div className="rs-curtain rs-glass rounded-[var(--radius-card)] p-6 sm:p-8">
            <p className="text-[1.25rem] font-bold text-[var(--color-fg-strong)]">
              Sans cette garantie
            </p>
            <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
              Le prix varie beaucoup selon le véhicule et le vitrage : on
              établit un devis personnalisé, et vous le connaissez avant toute
              intervention.
            </p>
          </div>
        </div>

        <p className="mt-8 max-w-3xl text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
          <strong className="text-[var(--color-fg-strong)]">
            Vous choisissez votre réparateur.
          </strong>{" "}
          Votre assureur ne peut pas vous imposer le sien (article
          L.&nbsp;211-5-1 du Code des assurances).{" "}
          <Link
            href="/assurance"
            className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
          >
            Assurance et prix en détail
          </Link>
        </p>
      </Section>

      {/* ── Où on intervient (ADR-042) ────────────────────────────────────
             La zone n'avait jusqu'ici aucun endroit à elle : elle se lisait
             en passant, dans le hero et dans une étape. Elle est pourtant la
             première question d'une recherche locale. La carte montre la
             France en retrait et la seule zone réellement desservie, lue
             depuis `business.ts` — rien n'y est promis en plus. ─────────── */}
      <Section id="zone">
        <SectionTitle
          n="02"
          eyebrow={`Remplacement de pare-brise à domicile ${areasIn}`}
          lead="Indiquez votre ville : on vous répond tout de suite."
        >
          On vient <Hl>à vous</Hl>
        </SectionTitle>

        <ZoneTodo className="mt-10" />
        {business.zoneProvided && (<>
        {/* On indique sa ville, le site répond (ADR-074). */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-14">
          <CityFinder />
          <CoverageMap className="rs-curtain mx-auto w-full max-w-[21rem] lg:max-w-none" />
        </div>

        {/* La liste reste dans la page, repliée : personne ne cherche « pare-brise
            Alpes-Maritimes », tout le monde cherche « pare-brise Nice » (ADR-048). */}
        <details className="rs-cond mt-8">
          <summary className="rs-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[1rem] font-semibold text-[var(--color-accent)]">
            Voir les principales villes
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="rs-cond-chevron"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          {/* Une ville qui a sa page devient un lien (ADR-088) : c'est le chemin
              que suivent les visiteurs, et Google avec eux. */}
          <ul className="mt-3 flex flex-wrap gap-2">
            {business.areas.flatMap((a) => mainCommunes(a.code, 10)).map((c) => {
              const page = villeByName(c.name);
              const pill =
                "rounded-[var(--radius-pill)] bg-[var(--color-bg)] px-3.5 py-2 text-[0.9375rem] font-semibold ring-1 ring-[var(--ring-hairline)]";
              return (
                <li key={c.name}>
                  {page ? (
                    <Link
                      href={villePath(page)}
                      className={`${pill} inline-block text-[var(--color-accent)] underline-offset-4 hover:underline`}
                    >
                      {c.name}
                    </Link>
                  ) : (
                    <span className={`${pill} inline-block text-[var(--color-fg)]`}>{c.name}</span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3">
            <Link
              href="/pare-brise"
              className="text-[1rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              Toutes nos pages par ville →
            </Link>
          </p>
          <p className="mt-3 text-[1rem] leading-[1.6] text-[var(--color-muted)]">
            Nous intervenons partout {areasIn}.
          </p>
        </details>
        </>)}
      </Section>

      {/* La bande sépare la zone du diagnostic (demandé par l'utilisateur, ADR-082). */}
      <ZeroBand />

      {/* ── Diagnostic « impact ou fissure ? » (ADR-045) ──────────────────
             La question numéro un de quelqu'un qui vient de prendre un
             gravillon. Trois gestes y répondent mieux qu'une page de texte,
             et la réponse mène au rendez-vous avec le besoin déjà coché. */}
      <Section id="diagnostic" tone="white">
        <SectionTitle
          n="03"
          variant="big"
          eyebrow="Impact ou fissure sur le pare-brise : que faire ?"
          lead="Placez le dégât sur le pare-brise, donnez sa taille : on vous dit tout de suite ce qu'il faut faire."
        >
          Impact ou fissure&nbsp;? <Hl>On vous le dit.</Hl>
        </SectionTitle>
        <div className="mt-10">
          <ImpactDiagnostic />
        </div>
      </Section>

      {/* ── Interventions : une liste à filets, pas une grille de cartes ── */}
      <Section id="interventions">
        <SectionTitle
          n="04"
          align="center"
          eyebrow="Pare-brise, vitres latérales, lunette arrière, optiques et recalibrage ADAS"
        >
          Nos <Hl>interventions</Hl>
        </SectionTitle>

        {/* Les quatre cartes sont devenues des onglets sur un plan de
            voiture (ADR-048) : même information, mais on voit **où** se
            trouve le vitrage dont on parle. « Lunette arrière » est un mot ;
            une vitre qui s'allume à l'arrière, non. */}
        <div className="mt-10">
          <GlazingTabs />
        </div>

        <p className="mt-5 flex items-center gap-3 text-[1rem] text-[var(--color-muted)]">
          <IconCar />
          <span>{vehicles}</span>
        </p>
        {/* Chaque intervention a sa page (ADR-088). */}
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
          {prestations.map((p) => (
            <li key={p.slug}>
              <Link
                href={prestationPath(p)}
                className="text-[1rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
              >
                {p.name} →
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── Comment ça se passe : une frise, pas quatre cartes ──────────── */}
      <Section id="deroule" tone="white">
        <SectionTitle
          n="05"
          variant="big"
          eyebrow="Du premier message à la pose, étape par étape"
        >
          Comment ça <Hl>se passe</Hl>
        </SectionTitle>

        {/* La route et ses quatre panneaux (ADR-058) : on descend la page
            comme on suit une autoroute, panneau après panneau. Verticale sur
            téléphone, horizontale sur grand écran. */}
        <div className="relative mt-10 pl-[52px] lg:pb-[58px] lg:pl-0">
          <span aria-hidden="true" className="rs-route" />
          <ol
            data-stagger
            className="space-y-5 lg:grid lg:grid-cols-4 lg:gap-6 lg:space-y-0"
          >
            {steps.map((step) => (
              <li key={step.n} className="rs-curtain rs-sign">
                <span className="rs-sign-n tnum">
                  <span className="sr-only">Étape </span>
                  {step.n}
                </span>
                <h3 className="mt-3 text-[1.1875rem] font-bold leading-snug text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[1rem] leading-[1.55] text-white">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* ── Offres : jamais sans leurs conditions (ADR-011) ───────────────── */}
      {activeOffers.length > 0 && (
        <Section id="offres">
          <SectionTitle
            n="06"
            align="center"
            eyebrow="Franchise offerte, bonus et parrainage (à confirmer)"
          >
            Les offres <Hl>en cours</Hl>
          </SectionTitle>

          {/* Le montant mis en scène (ADR-048). La référence en fait son
              argument principal, et un chiffre qui monte se regarde là où un
              chiffre posé se survole. La condition est **sous** le nombre,
              pas en astérisque : « jusqu'à » et « selon votre contrat » font
              partie de l'offre (ADR-011). */}
          {bonus && (
            <div className="mt-10 overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-navy)] p-7 text-white sm:p-10">
              <p className="text-[1.25rem] font-bold leading-snug sm:text-[1.5rem]">
                Et pour vous remercier,
              </p>
              <p className="mt-1 flex items-baseline gap-2 text-[var(--color-accent-bright)]">
                {bonus.amount ? (
                  <CountUp
                    to={bonus.amount}
                    suffix=" €"
                    className="font-display text-[3.5rem] font-extrabold leading-none tracking-[-0.04em] sm:text-[5rem]"
                  />
                ) : (
                  <span className="font-display text-[2.25rem] font-extrabold leading-none tracking-[-0.03em] sm:text-[3.25rem]">
                    Montant à remplir
                  </span>
                )}
              </p>
              <p className="mt-4 max-w-md text-[1.0625rem] leading-[1.6] text-white/80">
                {bonus.claim}
              </p>
              <details className="rs-cond mt-3">
                <summary className="rs-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[0.9375rem] font-semibold text-white">
                  Voir les conditions
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="rs-cond-chevron">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <ul className="mt-1 max-w-xl list-disc space-y-1.5 pl-5 text-[0.9375rem] leading-snug text-white/80">
                  {bonus.conditions.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </details>
            </div>
          )}

          <OffersCarousel offers={otherOffers} />
        </Section>
      )}

      {/* ── Avis clients (ADR-035) ──────────────────────────────────────── */}
      <Reviews />

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <Section id="faq">
        <SectionTitle
          n="08"
          eyebrow="Questions fréquentes sur le remplacement de pare-brise"
        >
          Questions <Hl>fréquentes</Hl>
        </SectionTitle>
        <div className="mt-8 max-w-3xl">
          <FaqAccordion items={faqHome} />
          <p className="mt-6">
            {/* La page qui rassemble toutes les questions du site (ADR-089). */}
            <Link
              href="/questions-frequentes"
              className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
            >
              Toutes les questions
            </Link>
          </p>
        </div>
      </Section>

      {/* ── Dernier appel à l'action ─────────────────────────────────────── */}
      {/* Un grand aplat bleu pour finir (ADR-052) : la dernière chose qu'on
          voit avant le pied de page doit être une invitation franche, pas un
          bloc de plus sur fond blanc. Tout y passe en blanc — le blanc plein
          tient 5.18:1 sur ce bleu, le blanc à 85 % seulement 4.15:1. */}
      <Section tone="blue">
        <div className="max-w-2xl">
          <h2 className="text-[1.85rem] font-bold leading-[1.15] tracking-[-0.015em] text-white sm:text-[2.25rem]">
            Un impact, une vitre cassée&nbsp;? Envoyez‑nous une{" "}
            <span className="text-[var(--color-on-accent-hl)]">photo</span>.
          </h2>
          <DiagonalRule className="diagonal-rule-white mt-4 w-16" />
          <p className="mt-5 text-[1.0625rem] leading-[1.6] text-white">
            On vous dit si ça se répare et quand on peut venir. Même numéro
            pour l&apos;appel et WhatsApp.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href="#demande" variant="inverse">
              Prendre rendez-vous
            </ButtonLink>
            <WhatsAppButton />
            {/* Sur mobile, l'appel est dans la barre du bas */}
            <div className="hidden md:block">
              <CallButton variant="onDark" label="" showNumber />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
