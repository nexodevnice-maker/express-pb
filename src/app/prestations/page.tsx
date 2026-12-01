import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, CallButton } from "@/components/Actions";
import { JsonLd } from "@/components/JsonLd";
import { DiagonalRule, Hl } from "@/components/Ui";
import { areasIn, business } from "@/config/business";
import { prestationPath, prestations } from "@/data/prestations";
import { breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: `Prestations pare-brise, vitres et ADAS — ${business.name}` },
  description:
    "Remplacement de pare-brise, réparation d'impact, vitres latérales, lunette arrière, optiques et recalibrage ADAS, chez vous ou au travail.",
  alternates: { canonical: "/prestations" },
};

/** L'index des prestations (ADR-088). */
export default function PrestationsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Accueil", path: "/" },
          { name: "Prestations", path: "/prestations" },
        ])}
      />
      <h1 className="text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.75rem]">
        Nos <Hl>prestations</Hl>
      </h1>
      <DiagonalRule className="mt-5 w-20" />
      <p className="mt-5 max-w-2xl text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
        Tous les vitrages de votre véhicule, réparés ou remplacés chez vous ou sur votre lieu de travail, {areasIn}.
      </p>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2">
        {prestations.map((p) => (
          <li key={p.slug}>
            <Link href={prestationPath(p)} className="rs-glass group block h-full rounded-[var(--radius-card)] p-6 sm:p-7">
              <h2 className="text-[1.25rem] font-bold leading-snug text-[var(--color-fg-strong)] group-hover:text-[var(--color-accent)]">
                {p.name}
              </h2>
              <p className="mt-2 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">{p.description}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-12 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/rendez-vous">Demander une intervention</ButtonLink>
        <CallButton />
      </div>
    </div>
  );
}
