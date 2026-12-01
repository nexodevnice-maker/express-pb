"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useState, type ReactNode } from "react";
import type { Badges } from "@/lib/admin-data";
import { HOME } from "./admin-shared";

type Key = "accueil" | "planning" | "rattacher" | "demandes" | "assurance" | "points" | "remises" | "parrains" | "scanner";

const ICONS: Record<Key, ReactNode> = {
  accueil: <><path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /></>,
  planning: <><rect x="3" y="4.5" width="18" height="16.5" rx="2.5" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4" /><path d="M7.5 13.5h3M7.5 17h6" /></>,
  rattacher: <><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>,
  demandes: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6" /><path d="M8 13h8" /><path d="M8 17h6" /></>,
  assurance: <><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></>,
  points: <><circle cx="12" cy="12" r="8.5" /><path d="m12 7.5 1.4 2.9 3.1.4-2.3 2.2.6 3.1L12 14.6l-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" /></>,
  remises: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" /></>,
  parrains: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  scanner: <><path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><path d="M7 12h10" /></>,
};

/** Quatre groupes qu'on distingue d'un coup d'œil : piloter, traiter, fidéliser, rattacher. */
const GROUPS: { title: string; items: { key: Key; label: string; href: string }[] }[] = [
  {
    title: "Pilotage",
    items: [
      { key: "accueil", label: "Cockpit", href: HOME },
      { key: "planning", label: "Planning", href: `${HOME}/planning` },
    ],
  },
  {
    title: "Dossiers",
    items: [
      { key: "demandes", label: "Demandes", href: `${HOME}/demandes` },
      { key: "assurance", label: "Assurance", href: `${HOME}/assurance` },
    ],
  },
  {
    title: "Fidélité",
    items: [
      { key: "points", label: "Points", href: `${HOME}/points` },
      { key: "remises", label: "Remises", href: `${HOME}/remises` },
      { key: "parrains", label: "Parrains", href: `${HOME}/parrains` },
      { key: "scanner", label: "Scanner", href: `${HOME}/scanner` },
    ],
  },
  {
    title: "Rattachements",
    items: [{ key: "rattacher", label: "Rattacher", href: `${HOME}/rattacher` }],
  },
];

/** Au téléphone : cinq entrées à portée du pouce ; les autres pages sont dans les onglets de leur rubrique. */
const DOCK: { key: Key; label: string; href: string; covers: Key[] }[] = [
  { key: "accueil", label: "Cockpit", href: HOME, covers: ["accueil"] },
  { key: "planning", label: "Planning", href: `${HOME}/planning`, covers: ["planning"] },
  { key: "demandes", label: "Dossiers", href: `${HOME}/demandes`, covers: ["demandes", "assurance"] },
  { key: "points", label: "Fidélité", href: `${HOME}/points`, covers: ["points", "remises", "parrains", "scanner"] },
  { key: "rattacher", label: "Rattacher", href: `${HOME}/rattacher`, covers: ["rattacher"] },
];

const PAGES: Key[] = ["planning", "rattacher", "demandes", "assurance", "points", "remises", "parrains", "scanner"];

function activeKey(path: string): Key {
  const page = path.slice(HOME.length).split("/")[1] ?? "";
  if (page === "dossier") return "demandes";
  if (page === "carte") return "points";
  return (PAGES as string[]).includes(page) ? (page as Key) : "accueil";
}

/** Le toucher ne vaut que tant que la page d'origine est encore affichée. */
function useActive() {
  const path = usePathname() ?? HOME;
  const [tapped, setTapped] = useState<{ from: string; key: Key } | null>(null);
  const active = tapped && tapped.from === path ? tapped.key : activeKey(path);
  return { active, tap: (key: Key) => setTapped({ from: path, key }) };
}

/** Ce qui attend un geste, rubrique par rubrique. Au dock, une entrée additionne ses pages sœurs. */
function countOf(b: Badges, name: Key, dock: boolean): number {
  switch (name) {
    case "accueil":
      return b.total ?? 0;
    case "planning":
      return b.planning ?? 0;
    case "demandes":
      return (b.demandes ?? 0) + (dock ? (b.assurance ?? 0) : 0);
    case "assurance":
      return b.assurance ?? 0;
    case "points":
      return (b.points ?? 0) + (dock ? (b.remises ?? 0) : 0);
    case "remises":
      return b.remises ?? 0;
    default:
      return 0;
  }
}

/** La pastille rouge : un nombre d'actions à faire, jamais décoratif (ADR-106). */
function Count({ badges, name, className, dock = false }: { badges: Promise<Badges>; name: Key; className: string; dock?: boolean }) {
  const value = countOf(use(badges), name, dock);
  if (!value) return null;
  return (
    <span className={`${className} tnum`}>
      {value > 99 ? "99+" : value}
      <span className="sr-only"> {value === 1 ? "action à faire" : "actions à faire"}</span>
    </span>
  );
}

function Glyph({ name }: { name: Key }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

/**
 * La colonne de l'ordinateur (ADR-079, ADR-081, refaite par ADR-104). Elle
 * s'allume dès le toucher, sans attendre le serveur : c'est ce qui évite
 * d'appuyer deux fois. Les compteurs arrivent ensuite, sans retarder la page.
 */
export function AdminNav({ badges }: { badges: Promise<Badges> }) {
  const { active, tap } = useActive();
  return (
    <nav className="rs-a-nav" aria-label="Express Gestion">
      {GROUPS.map((g) => (
        <div key={g.title} className="rs-a-group">
          <span className="rs-a-grouptitle">{g.title}</span>
          {g.items.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => tap(item.key)}
              aria-current={active === item.key ? "page" : undefined}
              className="rs-a-item"
            >
              <span className="rs-a-glyph"><Glyph name={item.key} /></span>
              <span className="rs-a-label">{item.label}</span>
              <Suspense fallback={null}>
                <Count badges={badges} name={item.key} className="rs-a-badge" />
              </Suspense>
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

/** Le dock du téléphone, en verre, posé au-dessus du contenu. */
export function AdminDock({ badges }: { badges: Promise<Badges> }) {
  const { active, tap } = useActive();
  return (
    <nav className="rs-a-dock" aria-label="Express Gestion">
      {DOCK.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          onClick={() => tap(item.key)}
          aria-current={item.covers.includes(active) ? "page" : undefined}
          className="rs-a-dockitem"
        >
          <span className="rs-a-glyph">
            <Glyph name={item.key} />
            <Suspense fallback={null}>
              <Count badges={badges} name={item.key} className="rs-a-dotbadge" dock />
            </Suspense>
          </span>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
