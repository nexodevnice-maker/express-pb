"use client";

import { useRef, useState } from "react";
import { Eclat } from "@/components/GlassMotif";

/**
 * Plaque d'immatriculation — le champ est la plaque (ADR-044).
 *
 * C'est la première chose demandée : on reconnaît l'objet avant d'avoir lu
 * l'étiquette, et on sait quoi y mettre. Rien à chercher, rien à comprendre.
 *
 * Le dessin suit la vraie plaque française : fond blanc, cerne sombre, bande
 * européenne bleu `#003399` à gauche avec ses douze étoiles et le « F ».
 * À droite, là où une vraie plaque porte le numéro de département, on met
 * l'éclat d'Express PB : ce champ est un formulaire, pas la reproduction
 * d'un document officiel.
 *
 * **Format** : le SIV (depuis 2009) est `AA-123-AA` — deux lettres, trois
 * chiffres, deux lettres (service-public.gouv.fr). Le masque place les tirets
 * tout seul et refuse un chiffre là où va une lettre, et l'inverse.
 *
 * **Les lettres I, O et U n'existent pas** sur une plaque française : elles
 * se confondraient avec 1, 0 et V. On ne les bloque pas au clavier — une
 * frappe avalée en silence donne l'impression d'un champ cassé — on le dit.
 *
 * **Les anciennes plaques existent encore** (`123 ABC 75`, véhicules
 * immatriculés avant 2009 n'ayant pas changé de propriétaire). Elles ont un
 * pare-brise comme les autres : un bouton bascule vers un champ libre.
 */

const LETTER = /[A-Z]/;
const DIGIT = /[0-9]/;
/** Position dans les 7 caractères utiles : lettre, lettre, 3 chiffres, 2 lettres. */
const SHAPE = [LETTER, LETTER, DIGIT, DIGIT, DIGIT, LETTER, LETTER];

/** Applique le gabarit et pose les tirets. Ce qui ne rentre pas est ignoré. */
export function formatPlate(raw: string): string {
  const chars = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let out = "";
  for (const c of chars) {
    if (out.length >= SHAPE.length) break;
    if (!SHAPE[out.length].test(c)) continue;
    out += c;
  }
  const parts = [out.slice(0, 2), out.slice(2, 5), out.slice(5, 7)].filter(
    (p) => p.length > 0,
  );
  return parts.join("-");
}

/** Les douze étoiles du drapeau européen, en cercle. */
function EuStars({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <circle
            key={i}
            cx={(12 + Math.sin(a) * 8).toFixed(2)}
            cy={(12 - Math.cos(a) * 8).toFixed(2)}
            r="1.25"
            fill="#FFCC00"
          />
        );
      })}
    </svg>
  );
}

export function PlateField({
  id,
  value,
  onChange,
  legacy,
  onLegacyChange,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  /** Ancien format : le masque est levé, le champ redevient libre. */
  legacy: boolean;
  onLegacyChange: (next: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);

  const forbidden = /[IOU]/.test(value);
  const complete = legacy ? value.trim().length > 0 : value.length === 9;

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[0.9375rem] font-bold text-[var(--color-fg-strong)]"
      >
        Votre plaque d&apos;immatriculation
      </label>
      <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
        Facultatif, mais c&apos;est elle qui nous dit exactement quel
        pare-brise commander.
      </p>

      {/* La plaque. `overflow-hidden` : les bandes bleues doivent épouser
          l'arrondi du cerne, sinon on voit un angle droit dépasser. */}
      <div
        className={`mt-3 flex h-[58px] items-stretch overflow-hidden rounded-[0.7rem] bg-white ring-[3px] ring-inset transition-shadow duration-200 sm:h-[72px] ${
          complete
            ? "ring-[var(--color-accent)]"
            : "ring-[var(--color-fg-strong)]"
        } focus-within:ring-[var(--color-accent)]`}
      >
        <span
          aria-hidden="true"
          className="flex w-10 shrink-0 flex-col items-center justify-center gap-1 bg-[#003399] text-white sm:w-12"
        >
          <EuStars className="h-[22px] w-[22px] sm:h-6 sm:w-6" />
          <span className="text-[0.8125rem] font-extrabold leading-none">
            F
          </span>
        </span>

        <input
          ref={ref}
          id={id}
          name="plate"
          type="text"
          inputMode="text"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={legacy ? 12 : 9}
          placeholder={legacy ? "123 ABC 75" : "AB-123-CD"}
          value={value}
          onBlur={() => setTouched(true)}
          onChange={(e) => {
            const el = e.target;
            const atEnd = el.selectionStart === el.value.length;
            const next = legacy
              ? el.value.toUpperCase().slice(0, 12)
              : formatPlate(el.value);
            onChange(next);
            /* On ne replace le curseur à la fin que s'il y était déjà :
               sinon une correction au milieu renverrait la frappe au bout. */
            if (atEnd) {
              queueMicrotask(() => {
                try {
                  el.setSelectionRange(next.length, next.length);
                } catch {
                  /* champ démonté entre-temps */
                }
              });
            }
          }}
          className="w-0 min-w-0 flex-1 bg-transparent px-1 text-center text-[1.375rem] font-bold uppercase tracking-[0.08em] text-[var(--color-fg-strong)] outline-none placeholder:font-semibold placeholder:text-[var(--color-fg-strong)]/20 sm:text-[1.75rem]"
        />

        <span
          aria-hidden="true"
          className="flex w-10 shrink-0 items-center justify-center bg-[#003399] sm:w-12"
        >
          <Eclat size={18} className="[&_*]:!stroke-white [&_circle]:!fill-white" />
        </span>
      </div>

      {touched && forbidden && (
        <p className="mt-2 text-[0.9375rem] text-[var(--color-warning-fg)]">
          Les lettres I, O et U ne figurent jamais sur une plaque française —
          vérifiez s&apos;il s&apos;agit d&apos;un 1, d&apos;un 0 ou d&apos;un
          V.
        </p>
      )}

      <button
        type="button"
        onClick={() => {
          onLegacyChange(!legacy);
          onChange("");
          setTouched(false);
          ref.current?.focus();
        }}
        className="mt-2.5 text-[0.9375rem] font-semibold text-[var(--color-accent)] underline underline-offset-4"
      >
        {legacy
          ? "Revenir au format AB-123-CD"
          : "J’ai une ancienne plaque (123 ABC 75)"}
      </button>
    </div>
  );
}
