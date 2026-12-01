import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { DiagonalRule, Hl } from "@/components/Ui";
import { business } from "@/config/business";
import { articlePath, articles, CATEGORIES } from "@/data/conseils";
import { rubriqueOf, rubriquePath } from "@/data/conseils/rubriques";
import { prestationPath, prestations } from "@/data/prestations";
import { blogSchema, breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: `Conseils pare-brise : impact, assurance, ADAS — ${business.name}` },
  description:
    "Impact, fissure, vitre cassée, assurance bris de glace, libre choix du réparateur, recalibrage ADAS : nos guides sourcés pour décider vite et bien.",
  alternates: { canonical: "/conseils", types: { "application/rss+xml": "/conseils/rss.xml" } },
};

const dateFr = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/** L'index du blog (ADR-087). */
export default function ConseilsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      <JsonLd
        data={[
          blogSchema(articles.map((a) => ({ title: a.title, path: articlePath(a), publishedAt: a.publishedAt }))),
          breadcrumbSchema([
            { name: "Accueil", path: "/" },
            { name: "Conseils", path: "/conseils" },
          ]),
        ]}
      />
      <h1 className="text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
        Conseils <Hl>pare-brise</Hl>
      </h1>
      <DiagonalRule className="mt-5 w-20" />
      <p className="mt-5 max-w-2xl text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
        Un impact, une fissure, une question d&apos;assurance&nbsp;? Des réponses précises et sourcées, pour décider
        vite et bien.
      </p>
      {/* Rangés par rubrique (ADR-088) : un titre par sujet, que Google lit
          comme la carte du blog. */}
      {CATEGORIES.map((cat) => {
        const list = articles.filter((a) => a.category === cat);
        if (list.length === 0) return null;
        return (
          <section key={cat} className="mt-12">
            {/* Chaque rubrique a sa page (ADR-120) : le titre y mène. */}
            <h2 className="text-[1.375rem] font-bold text-[var(--color-fg-strong)] sm:text-[1.625rem]">
              <Link href={rubriquePath(rubriqueOf(cat))} className="underline-offset-4 hover:text-[var(--color-accent)] hover:underline">
                {cat}
              </Link>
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
        );
      })}

      <section className="mt-14">
        <h2 className="text-[1.375rem] font-bold text-[var(--color-fg-strong)] sm:text-[1.625rem]">Nos prestations</h2>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {prestations.map((p) => (
            <li key={p.slug}>
              <Link href={prestationPath(p)} className="text-[1.0625rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
