"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Adresse d'intervention, complétée automatiquement (ADR-040).
 *
 * Source : la Base Adresse Nationale (`api-adresse.data.gouv.fr`), service
 * public français — pas de clé d'API, pas de compte de facturation, et des
 * adresses officielles au numéro de rue près. Les résultats sont centrés sur
 * l'Île-de-France : une adresse de la zone remonte avant son homonyme de Toulouse.
 *
 * Motif ARIA « combobox » : le champ reste utilisable au clavier (flèches,
 * Entrée, Échap) et annoncé correctement, et il marche en saisie libre si le
 * service ne répond pas.
 */

const API = "https://api-adresse.data.gouv.fr/search/";
/** Centre approximatif de la zone d'intervention (Île-de-France). */
const AREA = { lat: 48.85, lon: 2.35 };

type Suggestion = { label: string; city: string; postcode: string };

export function AddressField({
  id,
  name,
  cityName,
  value,
  onChange,
  onPick,
  className,
  invalid,
}: {
  id: string;
  name: string;
  /** Nom du champ caché qui porte la ville extraite de la suggestion. */
  cityName: string;
  value: string;
  onChange: (value: string) => void;
  onPick: (s: Suggestion) => void;
  className?: string;
  invalid?: boolean;
}) {
  const listId = useId();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [city, setCity] = useState("");
  /** Dernière valeur retenue : évite de rouvrir la liste juste après un choix. */
  const pickedRef = useRef("");

  useEffect(() => {
    const q = value.trim();
    if (q.length < 3 || q === pickedRef.current) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const url = `${API}?q=${encodeURIComponent(q)}&limit=5&lat=${AREA.lat}&lon=${AREA.lon}`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) return;
        const data: {
          features?: {
            properties?: { label?: string; city?: string; postcode?: string };
          }[];
        } = await res.json();
        const found = (data.features ?? [])
          .map((f) => ({
            label: f.properties?.label ?? "",
            city: f.properties?.city ?? "",
            postcode: f.properties?.postcode ?? "",
          }))
          .filter((s) => s.label !== "");
        setSuggestions(found);
        setActive(-1);
        setOpen(found.length > 0);
      } catch {
        /* Requête annulée ou service indisponible : la saisie libre suffit. */
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  function choose(s: Suggestion) {
    pickedRef.current = s.label;
    setCity(s.city);
    setSuggestions([]);
    setOpen(false);
    setActive(-1);
    onChange(s.label);
    onPick(s);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(suggestions[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type="text"
        autoComplete="street-address"
        placeholder="Numéro, rue, ville"
        value={value}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v);
          setCity("");
          if (v.trim().length < 3) {
            setSuggestions([]);
            setOpen(false);
          }
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onBlur={() => setOpen(false)}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          active >= 0 ? `${listId}-${active}` : undefined
        }
        aria-invalid={invalid || undefined}
        className={className}
      />
      {/* La ville part au serveur avec le reste, sans champ en plus à l'écran. */}
      <input type="hidden" name={cityName} value={city} />

      {open && suggestions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Suggestions d'adresses"
          className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] shadow-[0_18px_40px_-20px_rgb(17_32_66_/_0.45)]"
        >
          {suggestions.map((s, i) => (
            <li
              key={`${s.label}-${i}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // `mousedown` plutôt que `click` : sinon le champ perd le focus
              // et la liste se ferme avant que le clic n'arrive.
              onMouseDown={(e) => {
                e.preventDefault();
                choose(s);
              }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3.5 py-2.5 text-[1rem] leading-snug ${
                i === active
                  ? "bg-[var(--color-accent-soft)] text-[var(--color-accent-dark)]"
                  : "text-[var(--color-fg)]"
              }`}
            >
              {s.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
