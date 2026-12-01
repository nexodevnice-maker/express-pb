import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, CallButton } from "@/components/Actions";
import { JsonLd } from "@/components/JsonLd";
import { ZoneTodo } from "@/components/ZoneTodo";
import { DiagonalRule, Hl, Section, SectionTitle } from "@/components/Ui";
import { areasIn, business } from "@/config/business";
import { mainCommunes } from "@/data/communes";
import { villePath, villes } from "@/data/villes";
import { breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: `Zone d'intervention — ${business.name}` },
  description: `Pare-brise réparé ou remplacé à domicile par ${business.name} : les villes desservies.`,
  alternates: { canonical: "/pare-brise" },
};

/** Le point d'entrée des pages villes (ADR-087) : chaque département, ses villes, et la promesse que toutes les communes sont desservies. */
export default function ZonePage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Accueil", path: "/" },
          { name: "Zone d'intervention", path: "/pare-brise" },
        ])}
      />
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-16">
        <h1 className="max-w-3xl text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
          Pare-brise à domicile <Hl>{areasIn}</Hl>
        </h1>
        <DiagonalRule className="mt-5 w-20" />
        <p className="mt-5 max-w-2xl text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
          Toutes les communes de la zone sont desservies. On vient chez
          vous ou sur votre lieu de travail&nbsp;: vous n&apos;amenez votre véhicule nulle part.
        </p>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <ZoneTodo />
      </div>

      {business.areas.map((a) => a.code).map((dept, i) => {
        const area = business.areas.find((a) => a.code === dept);
        const pages = villes.filter((v) => v.dept === dept);
        const more = mainCommunes(dept, 24).filter((c) => !pages.some((p) => p.name === c.name));
        return (
          <Section key={dept} tone={i % 2 === 0 ? "white" : "page"}>
            <SectionTitle eyebrow={`Département ${dept}`}>
              {area?.label}
            </SectionTitle>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pages.map((v) => (
                <li key={v.slug}>
                  <Link
                    href={villePath(v)}
                    className="rs-glass flex min-h-[56px] items-center justify-between rounded-[var(--radius-card)] px-5 py-4 text-[1.0625rem] font-semibold text-[var(--color-fg-strong)] hover:text-[var(--color-accent)]"
                  >
                    Pare-brise {v.at}
                    <span aria-hidden="true" className="text-[var(--color-accent)]">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-3xl text-[1rem] leading-[1.7] text-[var(--color-muted)]">
              Et aussi&nbsp;: {more.map((c) => c.name).join(", ")}, et toutes les autres communes du {dept}.
            </p>
          </Section>
        );
      })}

      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-14 sm:flex-row sm:px-6">
        <ButtonLink href="/rendez-vous">Demander une intervention</ButtonLink>
        <CallButton />
      </div>
    </>
  );
}
