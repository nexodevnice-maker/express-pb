"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Check } from "@/components/Ui";
import type { Commune } from "@/data/communes";
import { findCommune, suggestCommunes } from "@/lib/communes-search";

/** Clé de la ville transmise à /hors-zone, jamais dans l'adresse de la page. */
export const CITY_STORAGE_KEY = "rs-ville";

/**
 * « On vient à vous » : on indique sa ville, et le site répond (ADR-074).
 *  - ville de la liste : elle s'affiche, avec le rendez-vous à un toucher ;
 *  - autre ville : direction /hors-zone et son formulaire pour un sous-traitant.
 *
 * Une seule source, `communes.ts` : toutes les communes des trois départements.
 */
export function CityFinder({ className = "" }: { className?: string }) {
  const router = useRouter();
  const inputId = useId();
  const listId = useId();
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [served, setServed] = useState<Commune | null>(null);
  const [error, setError] = useState("");

  const options = open && !served ? suggestCommunes(value) : [];

  const decide = (raw: string) => {
    const typed = raw.trim();
    setOpen(false);
    if (typed.length < 2) {
      setError("Indiquez le nom de votre ville.");
      return;
    }
    setError("");
    const city = findCommune(typed);
    if (city) {
      setValue(city.name);
      setServed(city);
      return;
    }
    /* La ville suit par le stockage de l'onglet : pas de donnée dans l'adresse. */
    try {
      sessionStorage.setItem(CITY_STORAGE_KEY, typed);
    } catch {
      /* Stockage indisponible : la page demandera simplement la ville. */
    }
    router.push("/hors-zone");
  };

  return (
    <div className={`rs-glass rounded-[var(--radius-card)] p-5 sm:p-7 ${className}`}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          decide(value);
        }}
      >
        <label
          htmlFor={inputId}
          className="block text-[1.125rem] font-bold text-[var(--color-fg-strong)]"
        >
          Quelle est votre ville&nbsp;?
        </label>
        <div className="relative mt-3">
          <input
            id={inputId}
            type="text"
            role="combobox"
            aria-expanded={options.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-invalid={Boolean(error) || undefined}
            autoComplete="address-level2"
            enterKeyHint="search"
            placeholder="Votre ville ou code postal"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setServed(null);
              setError("");
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            className="block min-h-[54px] w-full rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-4 text-[1.0625rem] text-[var(--color-fg)] placeholder:text-[var(--color-muted)]/70 focus:border-[var(--color-accent)] focus:outline-none"
          />
          {options.length > 0 && (
            <ul
              id={listId}
              role="listbox"
              className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-[var(--radius-btn)] bg-[var(--color-bg)] py-1 shadow-[0_18px_40px_-18px_rgb(17_32_66_/_0.45)] ring-1 ring-[var(--color-border)]"
            >
              {options.map((c) => (
                <li
                  key={c.name}
                  role="option"
                  aria-selected={false}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setValue(c.name);
                    decide(c.name);
                  }}
                  className="flex min-h-[46px] cursor-pointer items-center justify-between px-4 text-[1rem] font-semibold text-[var(--color-fg-strong)]"
                >
                  {c.name}
                  <span className="tnum text-[0.875rem] font-normal text-[var(--color-muted)]">
                    {c.dept}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-2 text-[0.9375rem] font-medium text-[var(--color-error)]">
            {error}
          </p>
        )}
        {!served && (
          <button
            type="submit"
            className="rs-press mt-4 inline-flex min-h-[52px] w-full items-center justify-center rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-6 text-[1.0625rem] font-semibold text-white hover:bg-[var(--color-accent-dark)]"
          >
            Vérifier ma ville
          </button>
        )}
      </form>

      {served && (
        <div role="status" className="mt-5">
          <p className="flex items-start gap-2.5 text-[1.125rem] font-bold text-[var(--color-fg-strong)]">
            <Check className="h-[22px] w-[22px]" />
            <span>
              Oui, on intervient à {served.name}, chez vous ou au travail.
            </span>
          </p>
          <Link
            href="#demande"
            className="rs-press mt-4 flex min-h-[56px] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-5 text-center text-[1.0625rem] font-bold text-white shadow-[0_10px_24px_-10px_rgb(194_65_12_/_0.6)] hover:bg-[var(--color-accent-dark)]"
          >
            Prendre mon rendez-vous · 0&nbsp;€
          </Link>
          <p className="mt-2 text-center text-[0.875rem] text-[var(--color-muted)]">
            0&nbsp;€ à avancer avec la garantie bris de glace à votre contrat.
          </p>
        </div>
      )}
    </div>
  );
}
