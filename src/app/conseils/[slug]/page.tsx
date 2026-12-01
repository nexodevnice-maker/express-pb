import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody, tocOf } from "@/components/ArticleBody";
import { ButtonLink, CallButton } from "@/components/Actions";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { DiagonalRule } from "@/components/Ui";
import { business } from "@/config/business";
import { articlePath, articles, getArticle } from "@/data/conseils";
import { rubriqueOf, rubriquePath } from "@/data/conseils/rubriques";
import { getPrestation, prestationPath } from "@/data/prestations";
import { villePath, villes } from "@/data/villes";
import { articleSchema, breadcrumbSchema, faqSchema, fitTitle } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  const path = articlePath(a);
  return {
    title: {
      absolute: fitTitle(
        `${a.title} — ${business.name}`,
        `${a.seoTitle ?? a.title} — ${business.name}`,
        a.seoTitle ?? a.title,
      ),
    },
    description: a.description,
    alternates: { canonical: path, types: { "application/rss+xml": "/conseils/rss.xml" } },
    /* L'image vient de `opengraph-image.tsx`, propre à l'article. */
    openGraph: {
      title: a.title,
      description: a.description,
      url: path,
      type: "article",
      locale: "fr_FR",
      siteName: business.name,
      publishedTime: a.publishedAt,
      modifiedTime: a.updatedAt,
      section: a.category,
    },
  };
}

const dateFr = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/** Un article « Conseils » (ADR-087). */
export default async function ArticlePage({ params }: { params: Params }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const path = articlePath(a);
  /* La même rubrique d'abord : c'est la suite logique de la lecture (ADR-088). */
  const others = articles.filter((o) => o.slug !== a.slug);
  const related = [...others.filter((o) => o.category === a.category), ...others.filter((o) => o.category !== a.category)].slice(0, 4);
  const cities = villes.filter((v) => v.dept === (business.mainCity.dept as string)).slice(0, 6);
  /* La rubrique de l'article, sa page, et les prestations qui vont avec (ADR-120). */
  const rubrique = rubriqueOf(a.category);
  const services = rubrique.prestations.map(getPrestation).filter((x) => x !== undefined);
  /* Un sommaire ne sert qu'à partir de trois parties. */
  const toc = tocOf(a.body);

  return (
    <article className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      <JsonLd
        data={[
          articleSchema({
            title: a.title,
            description: a.description,
            path,
            publishedAt: a.publishedAt,
            updatedAt: a.updatedAt,
            section: a.category,
          }),
          breadcrumbSchema([
            { name: "Accueil", path: "/" },
            { name: "Conseils", path: "/conseils" },
            { name: a.category, path: rubriquePath(rubrique) },
            { name: a.title, path },
          ]),
          ...(a.faq?.length ? [faqSchema(a.faq)] : []),
        ]}
      />
      <nav aria-label="Fil d'Ariane" className="text-[0.9375rem] text-[var(--color-muted)]">
        <Link href="/" className="py-3 underline-offset-4 hover:underline">Accueil</Link>
        <span aria-hidden="true"> / </span>
        <Link href="/conseils" className="py-3 underline-offset-4 hover:underline">Conseils</Link>
        <span aria-hidden="true"> / </span>
        <Link href={rubriquePath(rubrique)} className="py-3 underline-offset-4 hover:underline">{a.category}</Link>
      </nav>
      <h1 className="mt-6 text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.5rem]">
        {a.title}
      </h1>
      <DiagonalRule className="mt-5 w-20" />
      <p className="mt-4 text-[0.9375rem] text-[var(--color-muted)]">
        Par{" "}
        <Link href="/a-propos" className="underline underline-offset-4">
          {business.name}
        </Link>
        , spécialiste du pare-brise à domicile · mis à jour le{" "}
        <time dateTime={a.updatedAt}>{dateFr(a.updatedAt)}</time> · {a.readingMinutes} min de lecture
      </p>
      <p className="mt-6 text-[1.1875rem] leading-[1.6] text-[var(--color-fg-strong)]">{a.lead}</p>

      {/* « L'essentiel » (ADR-120) : la réponse avant la lecture. */}
      {a.summary && a.summary.length > 0 && (
        <aside aria-labelledby="essentiel" className="rs-glass mt-8 rounded-[var(--radius-card)] border-l-4 border-[var(--color-accent)] p-5 sm:p-6">
          <h2 id="essentiel" className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">
            L&apos;essentiel
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)] marker:text-[var(--color-accent)]">
            {a.summary.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </aside>
      )}

      {toc.length >= 3 && (
        <nav aria-labelledby="sommaire" className="mt-8">
          <h2 id="sommaire" className="text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
            Sommaire
          </h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[1rem] leading-[1.5] marker:text-[var(--color-muted)]">
            {toc.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="text-[var(--color-accent)] underline-offset-4 hover:underline">
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <ArticleBody blocks={a.body} />

      {a.faq && a.faq.length > 0 && (
        <section className="mt-14">
          <h2 className="text-[1.5rem] font-bold text-[var(--color-fg-strong)] sm:text-[1.75rem]">Questions fréquentes</h2>
          <div className="mt-5">
            <FaqAccordion items={a.faq} />
          </div>
        </section>
      )}

      <div className="rs-blueblock mt-14 rounded-[var(--radius-card)] p-7 text-white sm:p-9">
        <p className="font-display text-[1.625rem] font-bold leading-tight sm:text-[2rem]">Un impact, une fissure&nbsp;?</p>
        <p className="mt-3 text-[1.0625rem] leading-[1.6] text-white/90">
          On vient chez vous ou au travail, {business.hours.long}. Avec la garantie bris de glace, vous n&apos;avancez rien.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/rendez-vous" variant="inverse">Demander une intervention</ButtonLink>
          <CallButton variant="onDark" />
        </div>
      </div>

      {a.sources.length > 0 && (
        <section className="mt-12">
          <h2 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">Sources</h2>
          <ul className="mt-3 space-y-2 text-[0.9375rem] leading-[1.6] text-[var(--color-muted)]">
            {a.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.875rem] leading-[1.6] text-[var(--color-muted)]">
            Ces informations sont générales et ne remplacent pas les conditions de votre contrat ni un avis juridique.
          </p>
        </section>
      )}

      <section className="mt-12 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="text-[1.125rem] font-bold text-[var(--color-fg-strong)]">À lire aussi</h2>
          <ul className="mt-3 space-y-2.5">
            {related.map((o) => (
              <li key={o.slug}>
                <Link href={articlePath(o)} className="text-[1rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
                  {o.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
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
            <li>
              <Link href={rubriquePath(rubrique)} className="text-[1rem] text-[var(--color-accent)] underline-offset-4 hover:underline">
                Tous les guides « {a.category} »
              </Link>
            </li>
          </ul>
          <h2 className="mt-8 text-[1.125rem] font-bold text-[var(--color-fg-strong)]">Pare-brise à domicile</h2>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {cities.map((v) => (
              <li key={v.slug}>
                <Link href={villePath(v)} className="text-[1rem] text-[var(--color-accent)] underline-offset-4 hover:underline">
                  {v.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/pare-brise" className="text-[1rem] text-[var(--color-accent)] underline-offset-4 hover:underline">
                Toute la zone
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </article>
  );
}
