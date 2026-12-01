"use client";

import { useState } from "react";
import Link from "next/link";
import { services } from "@/data/services";

/**
 * Les vitrages, sur un plan de voiture (ADR-048).
 *
 * Remplace la liste de quatre cartes : même information, mais on voit **où**
 * se trouve le vitrage dont on parle. « Lunette arrière » est un mot ; une
 * vitre qui s'allume à l'arrière d'une voiture, non.
 *
 * Ce sont de vrais onglets : rôle `tablist`, flèches du clavier, et un seul
 * onglet dans l'ordre de tabulation — le motif attendu d'un lecteur
 * d'écran, pas une rangée de boutons déguisés.
 *
 * Aucune durée n'est affichée là où elle n'est pas confirmée : seul le
 * remplacement de pare-brise en a une (invariant 1).
 */

/** Voiture vue de dessus, capot en haut. Repère 0 0 190 300. */
function CarPlan({ zone }: { zone: "windshield" | "glazing" | "adas" }) {
  const lit = "var(--color-accent)";
  const dim = "var(--color-glass)";
  const windshield = zone === "windshield" || zone === "adas" ? lit : dim;
  const glazing = zone === "glazing" ? lit : dim;

  return (
    <svg viewBox="0 0 190 300" aria-hidden="true" className="h-auto w-full">
      {/* La carrosserie : plus étroite au capot qu'aux portières. */}
      <path
        d="M95 8 C132 8, 158 26, 162 62 L168 128 C171 160, 171 220, 166 258 C163 282, 140 292, 95 292 C50 292, 27 282, 24 258 C19 220, 19 160, 22 128 L28 62 C32 26, 58 8, 95 8 Z"
        fill="var(--color-surface)"
        stroke="var(--color-navy)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Pare-brise : le trapèze large en bas, comme vu de face. */}
      <path
        d="M58 96 C76 90, 114 90, 132 96 L141 132 C118 126, 72 126, 49 132 Z"
        fill={windshield}
        opacity={windshield === lit ? 0.9 : 0.75}
      />
      {/* Pavillon. */}
      <path
        d="M49 134 L141 134 L139 196 L51 196 Z"
        fill="var(--color-bg)"
        opacity="0.6"
      />
      {/* Vitres latérales : deux par côté. */}
      {[
        "M43 140 L46 164 L30 164 L30 141 Z",
        "M43 170 L46 192 L30 192 L30 170 Z",
        "M147 140 L144 164 L160 164 L160 141 Z",
        "M147 170 L144 192 L160 192 L160 170 Z",
      ].map((d) => (
        <path key={d} d={d} fill={glazing} opacity={glazing === lit ? 0.9 : 0.7} />
      ))}
      {/* Lunette arrière. */}
      <path
        d="M51 200 C72 194, 118 194, 139 200 L133 232 C113 227, 77 227, 57 232 Z"
        fill={glazing}
        opacity={glazing === lit ? 0.9 : 0.7}
      />
      {/* Rétroviseurs. */}
      <path d="M24 112 L14 116 L14 126 L24 124 Z" fill="var(--color-navy)" />
      <path d="M166 112 L176 116 L176 126 L166 124 Z" fill="var(--color-navy)" />
      {/* La caméra ADAS, derrière le haut du pare-brise. Elle n'apparaît que
          quand c'est d'elle qu'on parle : sinon elle ferait un point perdu. */}
      {zone === "adas" && (
        <g>
          <circle cx="95" cy="108" r="13" fill="var(--color-accent-bright)" opacity="0.3" />
          <rect x="86" y="102" width="18" height="11" rx="3" fill="var(--color-navy)" />
          <circle cx="95" cy="107.5" r="3" fill="#ffffff" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}

export function GlazingTabs() {
  const [active, setActive] = useState(0);
  const current = services[active];

  function onKey(e: React.KeyboardEvent) {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + services.length) % services.length;
    setActive(next);
    document.getElementById(`rs-glaz-${next}`)?.focus();
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:items-start lg:gap-12">
      <div className="mx-auto w-full max-w-[14rem] lg:max-w-none">
        <CarPlan zone={current.zone} />
      </div>

      <div>
        <div
          role="tablist"
          aria-label="Vitrages pris en charge"
          onKeyDown={onKey}
          className="flex flex-wrap gap-2"
        >
          {services.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.id}
                id={`rs-glaz-${i}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls={`rs-glaz-panel-${i}`}
                /* Un seul onglet dans l'ordre de tabulation : on entre dans
                   la rangée, puis on circule aux flèches. */
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className={`min-h-[44px] rounded-[var(--radius-pill)] px-4 text-[0.9375rem] font-bold transition-colors duration-150 ${
                  on
                    ? "bg-[var(--color-accent)] text-white"
                    : "bg-[var(--color-bg)] text-[var(--color-muted)] ring-1 ring-[var(--ring-hairline)] hover:text-[var(--color-accent)] active:text-[var(--color-accent)]"
                }`}
              >
                {s.title}
              </button>
            );
          })}
        </div>

        <div
          id={`rs-glaz-panel-${active}`}
          role="tabpanel"
          aria-labelledby={`rs-glaz-${active}`}
          tabIndex={0}
          className="rs-glass mt-5 rounded-[var(--radius-card)] p-6 sm:p-7"
        >
          {current.duration && (
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
              Durée · {current.duration}
            </p>
          )}
          <h3 className="mt-1.5 text-[1.375rem] font-bold leading-snug text-[var(--color-fg-strong)]">
            {current.title}
          </h3>
          <p className="mt-2.5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
            {current.detail}
          </p>

          <p className="mt-5 flex items-baseline gap-2.5 border-t border-[var(--color-border)] pt-5">
            <span className="text-[1rem] text-[var(--color-muted)]">
              Reste à charge
            </span>
            <span className="tnum text-[1.75rem] font-bold leading-none text-[var(--color-accent)]">
              0 €
            </span>
          </p>
          <p className="mt-1 text-[0.875rem] text-[var(--color-muted)]">
            Avec la garantie bris de glace à votre contrat.
          </p>

          <Link
            href="/rendez-vous"
            className="mt-5 inline-flex min-h-[48px] items-center rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-5 text-[1.0625rem] font-bold text-white transition-colors duration-150 hover:bg-[var(--color-accent-dark)] active:bg-[var(--color-accent-dark)]"
          >
            Prendre rendez-vous
          </Link>
        </div>
      </div>
    </div>
  );
}
