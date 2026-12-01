import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { ButtonLink, CallButton, WhatsAppButton } from "@/components/Actions";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { Check, DiagonalRule, Section } from "@/components/Ui";
import { areasIn, business } from "@/config/business";
import { articlePath, getArticle } from "@/data/conseils";
import { getPrestation, prestationPath, prestations } from "@/data/prestations";
import { vehicles } from "@/data/services";
import { villePath, villes } from "@/data/villes";
import { breadcrumbSchema, faqSchema, fitTitle, prestationSchema } from "@/lib/seo";

/**
 * Une prestation (ADR-088). Les engagements viennent des mêmes sources que
 * l'accueil ; l'explication renvoie aux articles « Conseils », sourcés.
 */

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return prestations.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = getPrestation((await params).slug);
  if (!p) return {};
  const path = prestationPath(p);
  return {
    title: {
      absolute: fitTitle(
        `${p.seoTitle} ${business.mainCity.at} — ${business.name}`,
        `${p.seoTitle} ${business.mainCity.at}`,
        p.seoTitle,
      ),
    },
    description: p.description,
    alternates: { canonical: path },
    openGraph: {
      title: `${p.name} — ${business.name}`,
      description: p.description,
      url: path,
      type: "website",
      locale: "fr_FR",
      siteName: business.name,
    },
  };
}

export default async function PrestationPage({ params }: { params: Params }) {
  const p = getPrestation((await params).slug);
  if (!p) notFound();
  const path = prestationPath(p);
  const guides = p.articles.map(getArticle).filter((a) => a !== undefined);
  const others = prestations.filter((o) => o.slug !== p.slug);
  /* Les liens vers les villes disent ce que l'on y trouve (ADR-120) : « impact
     pare-brise à Nice » mène à la section impact de la page de Nice, « remplacement
     pare-brise à Nice » à celle du remplacement. Les autres prestations gardent le nom seul. */
  const cityLabel =
    p.serviceId === "reparation-impact"
      ? "Impact pare-brise"
      : p.serviceId === "remplacement-pare-brise"
        ? "Remplacement pare-brise"
        : null;
  const cityAnchor =
    p.serviceId === "reparation-impact" ? "#impact" : p.serviceId === "remplacement-pare-brise" ? "#remplacement" : "";
  const cityHref = (v: (typeof villes)[number]) => `${villePath(v)}${cityAnchor}`;

  return (
    <>
      <JsonLd
        data={[
          prestationSchema({ name: p.name, description: p.description, path }),
          breadcrumbSchema([
            { name: "Accueil", path: "/" },
            { name: "Prestations", path: "/prestations" },
            { name: p.name, path },
          ]),
          faqSchema(p.faq),
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-16">
        <nav aria-label="Fil d'Ariane" className="text-[0.9375rem] text-[var(--color-muted)]">
          <Link href="/" className="py-3 underline-offset-4 hover:underline">Accueil</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/prestations" className="py-3 underline-offset-4 hover:underline">Prestations</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{p.name}</span>
        </nav>
        <p className="mt-6 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
          À domicile {areasIn}
        </p>
        <h1 className="mt-3 max-w-3xl text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
          {p.name}
        </h1>
        <DiagonalRule className="mt-5 w-20" />
        <p className="mt-5 max-w-2xl text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">{p.lead}</p>
        <ul className="mt-6 grid max-w-2xl gap-2.5 text-[1.0625rem] text-[var(--color-fg)] sm:grid-cols-2">
          {p.points.map((t) => (
            <li key={t} className="flex items-start gap-2.5">
              <Check className="mt-1 h-4 w-4 shrink-0" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/rendez-vous">Demander une intervention</ButtonLink>
          <CallButton />
          <WhatsAppButton message={`Bonjour, je souhaite un devis : ${p.name.toLowerCase()}.`} />
        </div>
      </div>

      <Section tone="white">
        <div className="max-w-3xl">
          <ArticleBody blocks={p.body} />
          <p className="mt-8 text-[1rem] leading-[1.6] text-[var(--color-muted)]">{vehicles}</p>
        </div>
      </Section>

      <Section>
        <h2 className="text-[1.5rem] font-bold text-[var(--color-fg-strong)] sm:text-[1.75rem]">Vos questions</h2>
        <div className="mt-6 max-w-3xl">
          <FaqAccordion items={p.faq} />
        </div>
      </Section>

      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-3">
          <div>
            <h2 className="text-[1.25rem] font-bold text-[var(--color-fg-strong)]">À lire</h2>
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
          <div>
            <h2 className="text-[1.25rem] font-bold text-[var(--color-fg-strong)]">Près de chez vous</h2>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              {villes.map((v) => (
                <li key={v.slug}>
                  <Link href={cityHref(v)} className="text-[1rem] text-[var(--color-accent)] underline-offset-4 hover:underline">
                    {cityLabel ? `${cityLabel} ${v.at}` : v.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[1.25rem] font-bold text-[var(--color-fg-strong)]">Nos autres prestations</h2>
            <ul className="mt-4 space-y-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={prestationPath(o)} className="text-[1.0625rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
                    {o.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="rs-blueblock rounded-[var(--radius-card)] p-7 text-white sm:p-10">
          <p className="font-display text-[1.75rem] font-bold leading-tight sm:text-[2.25rem]">On vient chez vous</p>
          <p className="mt-3 max-w-xl text-[1.0625rem] leading-[1.6] text-white/90">
            Envoyez une photo ou décrivez le dégât&nbsp;: on vous répond, et on fixe le créneau qui vous arrange,{" "}
            {business.hours.long}.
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
