import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/ArticleBody";
import { ButtonLink, CallButton } from "@/components/Actions";
import { JsonLd } from "@/components/JsonLd";
import { DiagonalRule } from "@/components/Ui";
import { business } from "@/config/business";
import { articlePath, articles } from "@/data/conseils";
import { getRubrique, rubriquePath, rubriques } from "@/data/conseils/rubriques";
import { getPrestation, prestationPath } from "@/data/prestations";
import { breadcrumbSchema, fitTitle, rubriqueSchema } from "@/lib/seo";

/**
 * Une rubrique du blog (ADR-120) : son introduction, puis tous ses articles.
 * C'est la page qui porte la recherche large (« impact pare-brise », « bris de
 * glace »…) ; les articles portent les questions précises.
 */

type Params = Promise<{ rubrique: string }>;

export function generateStaticParams() {
  return rubriques.map((r) => ({ rubrique: r.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const r = getRubrique((await params).rubrique);
  if (!r) return {};
  const path = rubriquePath(r);
  return {
    title: { absolute: fitTitle(`${r.seoTitle} — ${business.name}`, r.seoTitle) },
    description: r.description,
    alternates: { canonical: path, types: { "application/rss+xml": "/conseils/rss.xml" } },
    openGraph: {
      title: r.title,
      description: r.description,
      url: path,
      type: "website",
      locale: "fr_FR",
      siteName: business.name,
    },
  };
}

const dateFr = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default async function RubriquePage({ params }: { params: Params }) {
  const r = getRubrique((await params).rubrique);
  if (!r) notFound();
  const path = rubriquePath(r);
  const list = articles.filter((a) => a.category === r.category);
  const services = r.prestations.map(getPrestation).filter((p) => p !== undefined);
  const others = rubriques.filter((o) => o.slug !== r.slug);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      <JsonLd
        data={[
          rubriqueSchema({
            name: r.title,
            description: r.description,
            path,
            posts: list.map((a) => ({ title: a.title, path: articlePath(a) })),
          }),
          breadcrumbSchema([
            { name: "Accueil", path: "/" },
            { name: "Conseils", path: "/conseils" },
            { name: r.category, path },
          ]),
        ]}
      />
      <nav aria-label="Fil d'Ariane" className="text-[0.9375rem] text-[var(--color-muted)]">
        <Link href="/" className="py-3 underline-offset-4 hover:underline">Accueil</Link>
        <span aria-hidden="true"> / </span>
        <Link href="/conseils" className="py-3 underline-offset-4 hover:underline">Conseils</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{r.category}</span>
      </nav>
      <h1 className="mt-6 text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
        {r.title}
      </h1>
      <DiagonalRule className="mt-5 w-20" />
      <div className="mt-2 max-w-3xl">
        <ArticleBody blocks={r.intro.map((text) => ({ type: "p" as const, text }))} />
      </div>

      <section className="mt-12">
        <h2 className="text-[1.375rem] font-bold text-[var(--color-fg-strong)] sm:text-[1.625rem]">
          {list.length} guides « {r.category} »
        </h2>
        <ul className="mt-5 grid gap-5">
          {list.map((a) => (
            <li key={a.slug}>
              <Link href={articlePath(a)} className="rs-glass group block rounded-[var(--radius-card)] p-6 sm:p-7">
                <h3 className="text-[1.25rem] font-bold leading-snug text-[var(--color-fg-strong)] group-hover:text-[var(--color-accent)] sm:text-[1.375rem]">
                  {a.title}
                </h3>
                <p className="mt-2 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">{a.description}</p>
                <p className="mt-3 text-[0.9375rem] text-[var(--color-muted)]">
                  <time dateTime={a.updatedAt}>{dateFr(a.updatedAt)}</time> · {a.readingMinutes} min de lecture
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="rs-blueblock mt-14 rounded-[var(--radius-card)] p-7 text-white sm:p-9">
        <p className="font-display text-[1.625rem] font-bold leading-tight sm:text-[2rem]">Une question sur votre vitrage&nbsp;?</p>
        <p className="mt-3 text-[1.0625rem] leading-[1.6] text-white/90">
          Envoyez une photo ou décrivez le dégât&nbsp;: on vous répond, {business.hours.long}.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/rendez-vous" variant="inverse">Demander une intervention</ButtonLink>
          <CallButton variant="onDark" />
        </div>
      </div>

      <section className="mt-12 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">Nos prestations</h2>
          <ul className="mt-3 space-y-2.5">
            {services.map((p) => (
              <li key={p.slug}>
                <Link href={prestationPath(p)} className="text-[1rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">Les autres rubriques</h2>
          <ul className="mt-3 space-y-2.5">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={rubriquePath(o)} className="text-[1rem] text-[var(--color-accent)] underline-offset-4 hover:underline">
                  {o.category}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/conseils" className="text-[1rem] text-[var(--color-accent)] underline-offset-4 hover:underline">
                Tous les conseils
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
