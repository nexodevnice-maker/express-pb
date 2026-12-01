"use client";

import { useId, useState } from "react";
import { INSURERS, QUICK_INSURERS } from "@/data/insurers";

/** « Société » et « societe » doivent se trouver l'un l'autre. */
function fold(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Ceux qui commencent par la saisie d'abord, puis ceux qui la contiennent. */
function suggest(query: string): string[] {
  const q = fold(query);
  if (q.length < 2) return [];
  const starts = INSURERS.filter((n) => fold(n).startsWith(q));
  const contains = INSURERS.filter(
    (n) => !fold(n).startsWith(q) && fold(n).includes(q),
  );
  return [...starts, ...contains]
    .filter((n) => fold(n) !== q)
    .slice(0, 5);
}

/**
 * Le champ « Votre assurance », qui se remplit au lieu de se taper
 * (ADR-061).
 *
 * Deux aides, pour deux cas :
 *  - **les huit assureurs les plus courants en pastilles** : un toucher et
 *    c'est rempli. La plupart des visiteurs trouvent le leur sans ouvrir le
 *    clavier ;
 *  - **une saisie qui propose la suite dès deux lettres**, pour les autres.
 *    Elle remplace la `<datalist>` d'avant, que Safari sur iPhone n'affiche
 *    qu'à peine — c'est précisément là que se fait ce site.
 *
 * Le champ reste libre : un assureur hors liste se tape en entier.
 */
export function InsurerField({
  id,
  name,
  value,
  onChange,
  invalid = false,
  className = "",
}: {
  id: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  className?: string;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const options = open ? suggest(value) : [];

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    setActive(-1);
  };

  return (
    <div>
      <ul
        aria-label="Assureurs courants"
        className="mt-2 flex flex-wrap gap-2"
      >
        {INSURERS.slice(0, QUICK_INSURERS).map((n) => {
          const on = value === n;
          return (
            <li key={n}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => pick(on ? "" : n)}
                className={`rs-press min-h-[40px] rounded-[var(--radius-pill)] border-2 px-3.5 text-[0.9375rem] font-semibold ${
                  on
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-dark)]"
                    : "border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-fg)] hover:border-[var(--color-accent)]"
                }`}
              >
                {n}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="relative mt-3">
        <input
          id={id}
          name={name}
          type="text"
          role="combobox"
          aria-expanded={options.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            active >= 0 && options[active] ? `${listId}-${active}` : undefined
          }
          aria-invalid={invalid || undefined}
          autoComplete="off"
          placeholder="Ou tapez son nom"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (!options.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => (a + 1) % options.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => (a <= 0 ? options.length - 1 : a - 1));
            } else if (e.key === "Enter" && active >= 0) {
              e.preventDefault();
              pick(options[active]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className={className}
        />
        {options.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-[var(--radius-btn)] bg-[var(--color-bg)] py-1 shadow-[0_18px_40px_-18px_rgb(17_32_66_/_0.45)] ring-1 ring-[var(--color-border)]"
          >
            {options.map((n, i) => (
              <li
                key={n}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                /* `mousedown` et non `click` : le clic arriverait après la
                   perte du focus, quand la liste a déjà disparu. */
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(n);
                }}
                className={`flex min-h-[44px] cursor-pointer items-center px-4 text-[1rem] font-semibold ${
                  i === active
                    ? "bg-[var(--color-accent-soft)] text-[var(--color-accent-dark)]"
                    : "text-[var(--color-fg-strong)]"
                }`}
              >
                {n}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
