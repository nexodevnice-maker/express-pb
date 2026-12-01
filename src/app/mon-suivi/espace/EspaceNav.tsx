"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ESPACE } from "./paths";

type Key = "accueil" | "dossier" | "gains" | "parrainer" | "offres";

/* Dessins Lucide (ISC), comme les autres icônes du site. */
const ICONS: Record<Key, ReactNode> = {
  accueil: <><path d="M4 10.5 12 4l8 6.5" /><path d="M6 9.5V20h12V9.5" /><path d="M10 20v-5.5h4V20" /></>,
  dossier: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6" /><path d="M8 13h8" /><path d="M8 17h6" /></>,
  gains: <><path d="M19 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v3" /><path d="M3 6v12a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-3" /><path d="M22 12h-4a2 2 0 0 0 0 4h4z" /></>,
  parrainer: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6" /><path d="M22 11h-6" /></>,
  offres: <><path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z" /><circle cx="7.5" cy="7.5" r="1" /></>,
};

const TABS: { key: Key; label: string; href: string }[] = [
  { key: "accueil", label: "Accueil", href: ESPACE },
  { key: "dossier", label: "Dossier", href: `${ESPACE}/dossier` },
  { key: "gains", label: "Gains", href: `${ESPACE}/gains` },
  { key: "parrainer", label: "Parrainer", href: `${ESPACE}/parrainer` },
  { key: "offres", label: "Offres", href: `${ESPACE}/offres` },
];

function activeKey(path: string): Key | null {
  return TABS.find((t) => t.key !== "accueil" && path.startsWith(t.href))?.key ?? (path === ESPACE ? "accueil" : null);
}

/** La pastille glisse vers l'onglet touché : le navigateur s'en charge (View Transitions,
    ADR-093). Sans cette fonction, ou si le téléphone demande moins d'animations, elle
    change de place d'un coup. */
function withTransition(update: () => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || typeof document.startViewTransition !== "function") return update();
  document.startViewTransition(() => flushSync(update));
}

/**
 * Les cinq onglets de l'espace (ADR-085) : en bas sur téléphone, en colonne à
 * l'ordinateur. Ils s'allument dès le toucher, sans attendre le serveur, comme ceux du
 * panel (ADR-081) : c'est ce qui évite d'appuyer deux fois.
 */
export function EspaceNav({ todo }: { todo: number }) {
  const path = usePathname() ?? ESPACE;
  const [tapped, setTapped] = useState<{ from: string; key: Key } | null>(null);
  const active = tapped && tapped.from === path ? tapped.key : activeKey(path);

  return (
    <nav className="rs-e-nav" aria-label="Mon espace">
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          onClick={() => {
            if (tab.key !== active) withTransition(() => setTapped({ from: path, key: tab.key }));
          }}
          aria-current={active === tab.key ? "page" : undefined}
          className="rs-e-tab"
        >
          {active === tab.key && <span aria-hidden="true" className="rs-e-pill" />}
          <span className="rs-e-glyph">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {ICONS[tab.key]}
            </svg>
            {tab.key === "accueil" && todo > 0 && (
              <span className="rs-e-count tnum">
                {todo}
                <span className="sr-only"> à faire</span>
              </span>
            )}
          </span>
          <span>{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
