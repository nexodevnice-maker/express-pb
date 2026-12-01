import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, CallButton } from "@/components/Actions";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { DiagonalRule, Hl } from "@/components/Ui";
import { articlePath, articles } from "@/data/conseils";
import { faq, type FaqItem } from "@/data/faq";
import { prestationPath, prestations } from "@/data/prestations";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Questions fréquentes pare-brise et assurance",
  description:
    "Assurance bris de glace, franchise, malus, impact réparable, délai, recalibrage ADAS, vitre cassée : toutes nos réponses, au même endroit.",
  alternates: { canonical: "/questions-frequentes" },
};

/**
 * Toutes les questions du site sur une page (ADR-089) : celles de l'accueil et
 * de l'assurance, des prestations et des articles. Les réponses sont celles des
 * pages d'origine, qui restent liées : rien n'est réécrit ici.
 */
export default function FaqPage() {
  const seen = new Set<string>();
  const unique = (items: FaqItem[]) =>
    items.filter((f) => (seen.has(f.q) ? false : (seen.add(f.q), true)));

  const groups = [
    { title: "Assurance, prix et intervention", items: unique(faq), links: [{ href: "/assurance", label: "Assurance et prix" }] },
    ...prestations.map((p) => ({
      title: p.name,
      items: unique(p.faq),
      links: [{ href: prestationPath(p), label: p.name }],
    })),
    {
      title: "Impact, fissure et vitrages",
      items: unique(articles.flatMap((a) => a.faq ?? [])),
      links: articles.filter((a) => a.faq?.length).map((a) => ({ href: articlePath(a), label: a.title })),
    },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      <JsonLd
        data={[
          faqSchema(groups.flatMap((g) => g.items)),
          breadcrumbSchema([
            { name: "Accueil", path: "/" },
            { name: "Questions fréquentes", path: "/questions-frequentes" },
          ]),
        ]}
      />
      <h1 className="text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
        Questions <Hl>fréquentes</Hl>
      </h1>
      <DiagonalRule className="mt-5 w-20" />
      <p className="mt-5 text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
        Pare-brise, vitres, assurance, délais&nbsp;: les réponses que nous donnons tous les jours. Une question qui
        n&apos;est pas ici&nbsp;? Appelez-nous ou écrivez-nous sur WhatsApp.
      </p>
      {groups.map((g) => (
        <section key={g.title} className="mt-12">
          <h2 className="text-[1.375rem] font-bold text-[var(--color-fg-strong)] sm:text-[1.625rem]">{g.title}</h2>
          <div className="mt-5">
            <FaqAccordion items={g.items} />
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {g.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-[1rem] font-semibold text-[var(--color-accent)] underline-offset-4 hover:underline">
                  {l.label} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="mt-14 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/rendez-vous">Demander une intervention</ButtonLink>
        <CallButton />
      </div>
    </div>
  );
}
