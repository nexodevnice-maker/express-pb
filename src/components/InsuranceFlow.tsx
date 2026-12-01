import Image from "next/image";
import type { ReactNode } from "react";
import { business } from "@/config/business";
import { activeOffers } from "@/data/offers";
import { IconShield } from "@/components/Ui";
import logo from "../../public/brand/express-pb-wordmark.webp";

/**
 * Qui paie quoi — assurance → Express PB → vous (ADR-042).
 *
 * Trois cartes reliées par une ligne de points qui descend (ADR-083), et sur chaque
 * ligne ce qui circule. C'est la question que tout le monde se pose avant d'appeler, et
 * elle se lisait jusqu'ici en deux paragraphes : une chaîne la rend évidente
 * d'un coup d'œil, sur un écran de téléphone.
 *
 * Rien d'inventé : la prise en charge de la franchise n'apparaît que si
 * l'offre correspondante est active dans `offers.ts` (invariant 5), et aucun
 * montant n'est écrit ici — les montants vivent avec leurs conditions, dans
 * la section des offres.
 */

const franchiseCovered = () =>
  activeOffers.some((o) => o.id === "prise-en-charge");

/* Icône « user-round » de Lucide (licence ISC, voir `Ui.tsx`). */
function Person({ className = "" }: { className?: string }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <circle cx="12" cy="8" r="5" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  );
}

/** Le trait qui relie deux maillons, et ce qui y circule. */
function Connector({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-3">
      <span aria-hidden="true" className="rs-dotline" />
      <span className="text-center text-[0.6875rem] font-bold uppercase leading-snug tracking-[0.14em] text-[var(--color-accent)]">
        {children}
      </span>
      <svg
        width="14"
        height="9"
        viewBox="0 0 14 9"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M1 1.5 7 7.5 13 1.5" />
      </svg>
    </div>
  );
}

function Node({
  icon,
  title,
  body,
  strong = false,
}: {
  icon: ReactNode;
  /** Absent quand le logo dit déjà le nom. */
  title?: string;
  body: string;
  /** Le maillon Express PB : c'est le seul en bleu plein. */
  strong?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-[var(--radius-card)] p-4 sm:p-5 ${
        strong
          ? "bg-[var(--color-accent)] text-white shadow-[0_18px_40px_-18px_rgb(194_65_12_/_0.65)]"
          : "bg-[var(--color-bg)] text-[var(--color-fg)] ring-1 ring-[var(--ring-hairline)]"
      }`}
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-[0.75rem] ${
          strong
            ? "w-[112px] bg-white px-2.5 py-2"
            : "h-11 w-11 bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
        }`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        {title && (
          <p className="text-[1.0625rem] font-bold leading-snug text-[var(--color-fg-strong)]">
            {title}
          </p>
        )}
        <p
          className={`mt-0.5 text-[0.9375rem] leading-snug ${
            strong ? "text-white/85" : "text-[var(--color-muted)]"
          }`}
        >
          {body}
        </p>
      </div>
    </div>
  );
}

export function InsuranceFlow({ className = "" }: { className?: string }) {
  return (
    <ol className={`mx-auto max-w-sm lg:max-w-md ${className}`}>
      <li>
        <Node
          icon={<IconShield className="stroke-current" />}
          title="Votre assurance"
          body="Règle la facture du vitrage."
        />
        <Connector>Paie l&apos;intervention</Connector>
      </li>
      <li>
        <Node
          strong
          /* Le vrai logo (ADR-071), sur sa plaque blanche : le WebP a un fond
             blanc opaque. Il porte le nom, d'où l'absence de titre. */
          icon={
            <Image
              src={logo}
              alt={business.name}
              sizes="92px"
              className="block h-auto w-full"
            />
          }
          body="Répare ou remplace, chez vous."
        />
        <Connector>
          {franchiseCovered()
            ? "Franchise prise en charge"
            : "Franchise selon votre contrat"}
        </Connector>
      </li>
      <li>
        <Node
          icon={<Person className="stroke-current" />}
          title="Vous"
          body="Rien à avancer, bonus intact."
        />
      </li>
    </ol>
  );
}
