"use client";

import type { ReactNode } from "react";

/**
 * Les trois questions qui déterminent le vitrage à commander (ADR-050),
 * chacune posée par un dessin plutôt que par un mot.
 *
 * « Lunette arrière » se lit mal quand on vient de prendre un gravillon ;
 * une vitre arrière avec ses fils de dégivrage se reconnaît sans réfléchir.
 * Même chose pour l'impact contre la fissure : le dessin les sépare mieux
 * que n'importe quelle définition.
 *
 * Ce sont de vrais boutons radio sous les cartes : le dessin aide, il ne
 * remplace jamais le contrôle. Les dessins sont `aria-hidden`, le libellé
 * reste lu.
 */

/* ── Les dessins ────────────────────────────────────────────────────────── */

/* Dessins originaux (ADR-071), sur la même grille et avec le même trait. Repères
   retenus après étude des icônes de pare-brise les plus lisibles : la forme
   bombée, plus large en bas ; le rétroviseur au centre, qui fait reconnaître un
   pare-brise d'un coup d'œil ; les dégâts montrés sur le verre lui-même. */

function Pane({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 64 48"
      aria-hidden="true"
      className="h-[58px] w-auto"
      fill="none"
      stroke="var(--color-navy)"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const WINDSHIELD =
  "M13 7C24 3.5 40 3.5 51 7c3 1 4.6 3 5.5 6L61 34c.8 4-1 6.5-4.5 7-14.500 2.500-34.500 2.500-49 0C4 40.500 2.200 38 3 34L7.500 13C8.400 10 10 8 13 7Z";

/** Le rétroviseur, posé en haut du verre. */
function Mirror() {
  return (
    <>
      <path d="M32 5v4" strokeWidth="2.5" />
      <rect x="25.500" y="9" width="13" height="5.500" rx="2.500" fill="var(--color-navy)" stroke="none" />
    </>
  );
}

/** Pare-brise de face : le verre bombé, le rétroviseur, deux reflets. */
function IllPareBrise() {
  return (
    <Pane>
      <path d={WINDSHIELD} fill="currentColor" />
      <Mirror />
      <g stroke="#ffffff" strokeWidth="2.500">
        <path d="M14 35 22 19" />
        <path d="M21 35l4.500-9" />
      </g>
    </Pane>
  );
}

/** Portière de profil : la vitre et son montant incliné, le rétroviseur, la poignée. */
function IllLaterale() {
  return (
    <Pane>
      <path d="M11 26v12c0 2.500 1.500 4 4 4h40c2.500 0 4-1.500 4-4V26" />
      <path d="M11 26 23 10c1-1.300 2-2 3.500-2H55c2.500 0 4 1.500 4 4v14Z" fill="currentColor" />
      <path d="M38 8v18" strokeWidth="2.500" />
      <path d="M3.500 24.500H11v5H6c-1.500 0-2.500-1-2.500-2.500Z" fill="var(--color-navy)" stroke="none" />
      <path d="M45 33h8" />
    </Pane>
  );
}

/** Lunette arrière : ses fils de dégivrage et le troisième feu stop. */
function IllLunette() {
  return (
    <Pane>
      <path
        d="M14 8c11-3 25-3 36 0 3 1 4.500 3 5.200 6l3.300 19c.7 4-1.500 7-5 7.500-12.500 2-30.500 2-43 0-3.500-.5-5.700-3.500-5-7.500L8.800 14C9.500 11 11 9 14 8Z"
        fill="currentColor"
      />
      <rect x="25" y="9.500" width="14" height="3.500" rx="1.750" fill="var(--color-navy)" stroke="none" />
      <g strokeWidth="2">
        <path d="M11 19c13-1.500 29-1.500 42 0" />
        <path d="M10 26c14-1.500 30-1.500 44 0" />
        <path d="M9 33c15-1.500 31-1.500 46 0" />
      </g>
    </Pane>
  );
}

/** Optique : le symbole du tableau de bord, la lentille et ses rayons. */
function IllOptique() {
  return (
    <Pane>
      <path
        d="M32 7c13 0 25 7 25 17s-12 17-25 17c-3 0-4.500-1.500-4.500-4V11c0-2.500 1.500-4 4.500-4Z"
        fill="currentColor"
      />
      <path d="M19 12 7 15" />
      <path d="M19 21 7 24" />
      <path d="M19 30 7 33" />
      <path d="M19 39 7 42" />
    </Pane>
  );
}

/** Un impact : l'éclat en étoile, au milieu du pare-brise. */
function IllImpact() {
  return (
    <Pane>
      <path d={WINDSHIELD} fill="currentColor" />
      <path
        d="m32 12 2.800 7.500 7.200-3-3 7 7 3-7.200 2 2 8-7-4.500-6.500 5 1.300-8-7.600-2.500 7-2.500-3.500-7 7 3Z"
        fill="#ffffff"
        strokeWidth="2.200"
      />
    </Pane>
  );
}

/** Une fissure : la cassure qui court d'un bord à l'autre du pare-brise. */
function IllFissure() {
  return (
    <Pane>
      <path d={WINDSHIELD} fill="currentColor" />
      <g strokeWidth="2.500">
        <path d="m46 6-6 9 5 5-9 7 4 5-7 10" />
        <path d="m40 15-8-1" />
        <path d="m36 27-9 1" />
      </g>
    </Pane>
  );
}

const ILLUSTRATIONS: Record<string, () => ReactNode> = {
  "pare-brise": IllPareBrise,
  laterale: IllLaterale,
  lunette: IllLunette,
  optique: IllOptique,
  impact: IllImpact,
  fissure: IllFissure,
};

/* ── Le sélecteur ───────────────────────────────────────────────────────── */

export type PickOption = { value: string; label: string; hint?: string };

export function DamagePicker({
  name,
  legend,
  help,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  help?: string;
  options: PickOption[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-[0.9375rem] font-bold text-[var(--color-fg-strong)]">
        {legend}
      </legend>
      {help && (
        <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">{help}</p>
      )}
      <ul
        className={`mt-3 grid grid-cols-2 gap-2.5 ${
          options.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"
        }`}
      >
        {options.map((o) => {
          const Ill = ILLUSTRATIONS[o.value];
          const on = value === o.value;
          return (
            <li key={o.value}>
              <label
                className={`flex h-full cursor-pointer flex-col items-center gap-2 rounded-[var(--radius-card)] border-2 px-3 py-3.5 text-center transition-colors duration-150 ${
                  on
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                    : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-glass)] hover:border-[var(--color-accent)] active:border-[var(--color-accent)]"
                }`}
              >
                <input
                  type="radio"
                  name={name}
                  value={o.value}
                  checked={on}
                  onChange={() => onChange(o.value)}
                  className="sr-only"
                />
                {/* `currentColor` remplit le verre : il suit l'état de la
                    carte, bleu pâle au repos, bleu d'accent au choix. */}
                {Ill && <Ill />}
                <span className="text-[0.9375rem] font-bold leading-snug text-[var(--color-fg-strong)]">
                  {o.label}
                </span>
                {o.hint && (
                  <span className="text-[0.8125rem] leading-snug text-[var(--color-muted)]">
                    {o.hint}
                  </span>
                )}
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
