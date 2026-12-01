import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, CallButton, WhatsAppButton } from "@/components/Actions";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { Check, DiagonalRule, Hl, Section, SectionTitle } from "@/components/Ui";
import { business } from "@/config/business";
import { commitments } from "@/data/commitments";
import { faq } from "@/data/faq";
import { services, vehicles } from "@/data/services";
import { steps } from "@/data/steps";
import { allVilles, getVille, postalCodes, villeByName, villePath, villes } from "@/data/villes";
import { articles, articlePath } from "@/data/conseils";
import { prestationPath, prestations } from "@/data/prestations";
import { breadcrumbSchema, cityServiceSchema, faqSchema, fitDescription, fitTitle } from "@/lib/seo";

/**
 * « Pare-brise à <ville> » (ADR-087). Une page par grande ville de la zone, au
 * contenu propre à la ville (`villes.ts`) ; le reste — services, déroulé,
 * assurance — vient des mêmes sources que l'accueil, pour ne jamais dire
 * deux choses différentes.
 */

type Params = Promise<{ ville: string }>;

export function generateStaticParams() {
  /* Toujours au moins une page générée (exigence du build) : `getVille`
     renvoie un 404 tant que la zone n'est pas fournie. */
  return allVilles.map((v) => ({ ville: v.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const v = getVille((await params).ville);
  if (!v) return {};
  const path = villePath(v);
  return {
    /* La recherche de la ville en tête, puis les deux intentions mesurées :
       l'impact à réparer et le remplacement (ADR-120). La marque suit quand
       elle tient dans les 60 caractères (ADR-088). */
    title: {
      absolute: fitTitle(
        `Pare-brise ${v.name} : impact réparé ou remplacement à domicile`,
        `Pare-brise ${v.name} : impact, remplacement à domicile`,
        `Pare-brise ${v.name} : impact et remplacement — ${business.name}`,
        `Pare-brise ${v.name} : impact et remplacement`,
        `Pare-brise ${v.name} — ${business.name}`,
      ),
    },
    description: fitDescription(
      `Impact ou fissure sur le pare-brise ${v.at} ? Réparation d'impact ou remplacement chez vous ou au travail, ${business.hours.days7}. Réglé par votre assurance bris de glace.`,
      `Impact ou fissure sur le pare-brise ${v.at} ? Réparation ou remplacement chez vous, ${business.hours.days7}. Réglé par votre assurance bris de glace.`,
      `Pare-brise ${v.at} : impact réparé ou pare-brise remplacé chez vous, ${business.hours.days7}. Réglé par votre assurance.`,
    ),
    alternates: { canonical: path },
    /* L'image vient de `opengraph-image.tsx`, propre à la ville. */
    openGraph: {
      title: `Pare-brise ${v.at} : impact réparé ou remplacement — ${business.name}`,
      description: `Réparation d'impact et remplacement de pare-brise à domicile ${v.at}.`,
      url: path,
      type: "website",
      locale: "fr_FR",
      siteName: business.name,
    },
  };
}

/* Les questions générales qui comptent partout ; celles propres à la ville passent devant. */
const SHARED_FAQ = [
  "Est-ce que mon assurance paie ?",
  "Mon assureur peut-il m'imposer son réparateur ?",
  "Est-ce que mon malus va augmenter ?",
  "Vous recalibrez les caméras ADAS ?",
  "Mon impact peut-il être réparé, ou faut-il changer le pare-brise ?",
];

/* Les critères couramment retenus, les mêmes que sur la page de la prestation
   et dans l'article sourcé « impact réparable ou remplacement ». */
const IMPACT_CRITERIA = [
  "il est plus petit qu'une pièce de 2 € (environ 2,5 cm) ;",
  "il n'est pas dans le champ de vision du conducteur ;",
  "il est à plus de 5 cm du bord du pare-brise ;",
  "aucune fissure n'en est partie.",
];

export default async function VillePage({ params }: { params: Params }) {
  const v = getVille((await params).ville);
  if (!v) notFound();

  const path = villePath(v);
  const codes = postalCodes(v);
  /* La question de l'impact, posée pour la ville (ADR-120) : c'est la recherche
     « impact pare-brise <ville> ». La réponse ne promet rien de plus que le site. */
  const impactFaq = {
    q: `Un impact sur le pare-brise ${v.at} : venez-vous le réparer sur place ?`,
    a: `Oui. Quand l'éclat est petit, loin du bord et hors du champ de vision du conducteur, on le comble à la résine là où le véhicule est garé ${v.at}, chez vous ou sur votre lieu de travail : votre pare-brise est conservé. Envoyez une photo sur WhatsApp, on vous dit avant de venir s'il se répare ou s'il faut remplacer le pare-brise.`,
  };
  const items = [...v.faq, impactFaq, ...faq.filter((f) => SHARED_FAQ.includes(f.q))];
  const impactPage = prestations.find((p) => p.serviceId === "reparation-impact");
  const others = villes.filter((o) => o.slug !== v.slug && o.dept === v.dept);
  /* Les trois lectures les plus utiles juste après un impact (ADR-088). */
  const guides = ["que-faire-apres-impact-pare-brise", "impact-pare-brise-reparable-ou-remplacement", "bris-de-glace-assurance-prise-en-charge"]
    .map((slug) => articles.find((a) => a.slug === slug))
    .filter((a) => a !== undefined);

  return (
    <>
      <JsonLd
        data={[
          ...cityServiceSchema({ name: v.name, at: v.at, path, deptLabel: v.deptLabel }),
          breadcrumbSchema([
            { name: "Accueil", path: "/" },
            { name: "Zone d'intervention", path: "/pare-brise" },
            { name: `Pare-brise ${v.at}`, path },
          ]),
          faqSchema(items),
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-16">
        <nav aria-label="Fil d'Ariane" className="text-[0.9375rem] text-[var(--color-muted)]">
          <Link href="/" className="py-3 underline-offset-4 hover:underline">Accueil</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/pare-brise" className="py-3 underline-offset-4 hover:underline">Zone d&apos;intervention</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{v.name}</span>
        </nav>
        <p className="mt-6 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          {v.deptLabel} ({v.dept})
        </p>
        <h1 className="mt-3 max-w-3xl text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
          Pare-brise {v.at}&nbsp;: <Hl>impact réparé ou pare-brise remplacé chez vous</Hl>
        </h1>
        <DiagonalRule className="mt-5 w-20" />
        <p className="mt-5 max-w-2xl text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">{v.intro}</p>
        <ul className="mt-6 grid max-w-2xl gap-2.5 text-[1.0625rem] text-[var(--color-fg)] sm:grid-cols-2">
          {[
            "0 € à avancer avec la garantie bris de glace",
            `Intervention en moyenne sous ${commitments.delay}`,
            `${business.hours.short}`,
            `Pièces et pose garanties ${commitments.warranty}`,
          ].map((t) => (
            <li key={t} className="flex items-start gap-2.5">
              <Check className="mt-1 h-4 w-4 shrink-0" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/rendez-vous">Demander une intervention</ButtonLink>
          <CallButton />
          <WhatsAppButton message={`Bonjour, j'ai un impact sur mon pare-brise, je suis ${v.at}.`} />
        </div>
      </div>

      <Section tone="white">
        <SectionTitle eyebrow={`Pare-brise à domicile ${v.at}`}>
          Où on intervient <Hl>{v.at}</Hl>
        </SectionTitle>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">Tous les quartiers de {v.name}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {v.quartiers.map((q) => (
                <li key={q} className="rounded-[var(--radius-pill)] border border-[var(--color-border)] px-3.5 py-1.5 text-[0.9375rem] text-[var(--color-fg)]">
                  {q}
                </li>
              ))}
            </ul>
            {codes.length > 0 && (
              <p className="mt-4 text-[1rem] leading-[1.6] text-[var(--color-muted)]">
                Codes postaux&nbsp;: <span className="tnum">{codes.join(", ")}</span>.
              </p>
            )}
          </div>
          <div>
            <h3 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">Et autour de {v.name}</h3>
            <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
              {v.voisines.map((name, i) => {
                const page = villeByName(name);
                return (
                  <span key={name}>
                    {i > 0 && (i === v.voisines.length - 1 ? " et " : ", ")}
                    {page ? (
                      <Link href={villePath(page)} className="font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
                        {name}
                      </Link>
                    ) : (
                      name
                    )}
                  </span>
                );
              })}
              , comme toutes les communes du {v.dept}.
            </p>
            <h3 className="mt-7 text-[1.125rem] font-bold text-[var(--color-fg-strong)]">Sur la route</h3>
            <p className="mt-3 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">{v.route}</p>
          </div>
        </div>
      </Section>

      {/* L'impact, vu de la ville (ADR-120) : la recherche « impact pare-brise
          <ville> » trouve ici sa réponse, sans page satellite à côté. */}
      <Section id="impact">
        <SectionTitle eyebrow="Réparation d'impact à domicile">
          Impact sur le pare-brise {v.at}&nbsp;: <Hl>réparé sur place</Hl>
        </SectionTitle>
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-[1.0625rem] leading-[1.7] text-[var(--color-fg)]">{v.impact}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <WhatsAppButton message={`Bonjour, j'ai un impact sur mon pare-brise ${v.at}. Je vous envoie une photo.`} />
              {impactPage && (
                <ButtonLink href={prestationPath(impactPage)} variant="secondary">
                  La réparation d&apos;impact
                </ButtonLink>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">Un impact se répare quand…</h3>
            <ul className="mt-3 space-y-2.5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
              {IMPACT_CRITERIA.map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[1rem] leading-[1.6] text-[var(--color-muted)]">
              Fissure, impact devant le conducteur ou trop grand&nbsp;: le pare-brise se remplace, chez vous aussi.
              Le détail des critères&nbsp;:{" "}
              <Link
                href="/conseils/impact-pare-brise-reparable-ou-remplacement"
                className="font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
              >
                impact réparable ou remplacement
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      <Section tone="white" id="remplacement">
        <SectionTitle eyebrow={vehicles}>
          Remplacement de pare-brise et vitrages <Hl>{v.at}</Hl>
        </SectionTitle>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {services.map((s) => {
            const page = prestations.find((p) => p.serviceId === s.id);
            return (
              <div key={s.id} className="rs-glass rounded-[var(--radius-card)] p-6">
                <h3 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">{s.title}</h3>
                <p className="mt-2 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">{s.detail}</p>
                {s.duration && (
                  <p className="mt-3 text-[0.9375rem] font-semibold text-[var(--color-accent)]">Durée : {s.duration}</p>
                )}
                {page && (
                  <Link
                    href={prestationPath(page)}
                    className="mt-3 inline-block text-[1rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline"
                  >
                    {page.name} {v.at} →
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      <Section>
        <SectionTitle>
          Comment ça <Hl>se passe</Hl>
        </SectionTitle>
        <ol className="mt-10 grid max-w-4xl gap-6 sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.n} className="flex gap-4">
              <span aria-hidden="true" className="tnum w-6 shrink-0 text-[1.125rem] font-bold text-[var(--color-accent)]">
                {s.n}
              </span>
              <div>
                <h3 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">{s.title}</h3>
                <p className="mt-1.5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-2xl text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
          Votre assurance, la franchise, le bonus-malus et le choix du réparateur&nbsp;: tout est expliqué sur la page{" "}
          <Link href="/assurance" className="font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
            Assurance et prix
          </Link>
          .
        </p>
      </Section>

      <Section tone="white">
        <SectionTitle>
          Vos questions <Hl>{v.at}</Hl>
        </SectionTitle>
        <div className="mt-8 max-w-3xl">
          <FaqAccordion items={items} />
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-[1.5rem] font-bold text-[var(--color-fg-strong)]">À lire avant d&apos;intervenir</h2>
            <ul className="mt-4 space-y-3">
              {guides.map((a) => (
                <li key={a.slug}>
                  <Link href={articlePath(a)} className="text-[1.0625rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {others.length > 0 && (
            <div>
              <h2 className="text-[1.5rem] font-bold text-[var(--color-fg-strong)]">Ailleurs dans le {v.dept}</h2>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={villePath(o)} className="text-[1.0625rem] text-[var(--color-accent)] underline-offset-4 hover:underline">
                      Pare-brise {o.at}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="rs-blueblock rounded-[var(--radius-card)] p-7 text-white sm:p-10">
          <p className="font-display text-[1.75rem] font-bold leading-tight sm:text-[2.25rem]">
            Un impact, une fissure {v.at}&nbsp;?
          </p>
          <p className="mt-3 max-w-xl text-[1.0625rem] leading-[1.6] text-white/90">
            Envoyez une photo ou décrivez le dégât&nbsp;: on vous dit s&apos;il se répare, et on fixe le créneau qui vous arrange.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/rendez-vous" variant="inverse">Demander une intervention</ButtonLink>
            <CallButton variant="onDark" />
          </div>
        </div>
      </div>
    </>
  );
}
