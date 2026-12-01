"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { business, telHref } from "@/config/business";

/**
 * Barre de navigation du bas, sur mobile (ADR-053).
 *
 * L'accueil y est un onglet comme les autres — c'est la demande, et c'est le geste
 * qu'attend un téléphone : on revient au début d'un pouce, sans chercher le
 * logo en haut.
 *
 * Cinq places, pas une de plus : au-delà, les libellés ne tiennent plus sur
 * un écran de 375 px. Le rendez-vous est **au centre et surélevé**, parce
 * que c'est la seule action qui doit aboutir.
 *
 * Depuis ADR-069 : Accueil · Mon suivi · Rendez-vous · Assurance · Appeler.
 */

type Tab = {
  label: string;
  icon: ReactNode;
  href: string;
  /** Une action (appel, WhatsApp) n'est jamais « la page en cours ». */
  match?: (path: string) => boolean;
  external?: boolean;
  /** Un vrai chargement de page : « Mon suivi » passe par le proxy, qui ouvre
      directement l'espace d'un client connecté (ADR-118). */
  reload?: boolean;
};

const stroke = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
};

const TABS: Tab[] = [
  {
    label: "Accueil",
    href: "/",
    match: (p) => p === "/",
    icon: (
      <svg {...stroke}>
        <path d="M4 10.5 12 4l8 6.5" />
        <path d="M6 9.5V20h12V9.5" />
        <path d="M10 20v-5.5h4V20" />
      </svg>
    ),
  },
  {
    label: "Mon suivi",
    href: "/mon-suivi",
    match: (p) => p.startsWith("/mon-suivi"),
    reload: true,
    icon: (
      <svg {...stroke}>
        <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
        <path d="M9 3.5h6v2.5H9z" />
        <path d="m8.8 13 2.2 2.2 4.2-4.4" />
      </svg>
    ),
  },
  // Le rendez-vous est rendu à part, au centre (voir plus bas).
  /* « Assurance » revient à la place de « WhatsApp », à la demande de
     l'utilisateur (ADR-069). WhatsApp reste proposé dans les pages. */
  {
    label: "Assurance",
    href: "/assurance",
    match: (p) => p.startsWith("/assurance"),
    icon: (
      <svg {...stroke}>
        <path d="M12 3.2 19 5.6v5.5c0 4-2.9 7.1-7 8.4-4.1-1.3-7-4.4-7-8.4V5.6Z" />
        <path d="m9 11.6 2.1 2.1 4-4.1" />
      </svg>
    ),
  },
  {
    label: "Appeler",
    href: telHref,
    external: true,
    icon: (
      <svg {...stroke}>
        <path d="M4 4h4l2 5-2.5 1.5a12 12 0 0 0 6 6L15 14l5 2v4a1 1 0 0 1-1.1 1A17 17 0 0 1 3 5.1 1 1 0 0 1 4 4z" />
      </svg>
    ),
  },
];

function TabLink({ tab, active }: { tab: Tab; active: boolean }) {
  const cls = `flex min-h-[58px] flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold transition-colors duration-150 ${
    active
      ? "text-[var(--color-accent)]"
      : "text-[var(--color-muted)] active:text-[var(--color-accent)]"
  }`;
  const body = (
    <>
      {tab.icon}
      <span>{tab.label}</span>
    </>
  );
  if (tab.external) {
    return (
      <a href={tab.href} className={cls}>
        {body}
        {tab.label === "Appeler" && (
          <span className="sr-only">{business.phone.display}</span>
        )}
      </a>
    );
  }
  if (tab.reload) {
    return (
      <a href={tab.href} className={cls} aria-current={active ? "page" : undefined}>
        {body}
      </a>
    );
  }
  return (
    <Link href={tab.href} className={cls} aria-current={active ? "page" : undefined}>
      {body}
    </Link>
  );
}

export function BottomNav() {
  const path = usePathname() ?? "/";
  const rdvActive = path.startsWith("/rendez-vous");
  const [home, suivi, assurance, call] = TABS;

  return (
    <nav
      aria-label="Navigation principale"
      className="rs-bottom-nav fixed inset-x-0 bottom-0 z-50 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-5">
        <TabLink tab={home} active={!!home.match?.(path)} />
        <TabLink tab={suivi} active={!!suivi.match?.(path)} />

        {/* Le rendez-vous, au centre et surélevé : la seule action qui doit
            aboutir. Le disque sort de la barre de 18 px, un anneau blanc le
            détache du contenu qui défile derrière. */}
        <Link
          href="/rendez-vous"
          aria-current={rdvActive ? "page" : undefined}
          className="relative flex min-h-[58px] flex-col items-center justify-end pb-[7px] text-[0.6875rem] font-bold text-[var(--color-accent-dark)]"
        >
          <span className="rs-bottom-nav-fab">
            <svg {...stroke} stroke="#ffffff" width={24} height={24}>
              <rect x="3" y="5" width="18" height="16" rx="2.5" />
              <path d="M8 3v4M16 3v4M3 11h18" />
              <path d="m9.5 15.5 1.7 1.7 3.3-3.4" />
            </svg>
          </span>
          <span>Rendez-vous</span>
        </Link>

        <TabLink tab={assurance} active={!!assurance.match?.(path)} />
        <TabLink tab={call} active={false} />
      </div>
    </nav>
  );
}
