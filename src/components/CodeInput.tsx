"use client";

import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp";
import { useState } from "react";

function Slot({ char, isActive, hasFakeCaret, placeholderChar, invalid }: SlotProps & { invalid?: boolean }) {
  const ring = isActive
    ? "border-[var(--color-accent)] shadow-[0_0_0_4px_var(--color-accent-soft)]"
    : invalid
      ? "border-[var(--color-error)]"
      : "border-[var(--color-border-strong)]";
  return (
    <div
      className={`tnum relative grid h-14 min-w-0 flex-1 place-content-center rounded-[0.75rem] border-2 bg-[var(--color-bg)] font-display text-[1.625rem] font-bold text-[var(--color-fg-strong)] transition-[border-color,box-shadow] duration-150 ${ring}`}
    >
      {char ?? <span className="text-[var(--color-border-strong)]">{placeholderChar}</span>}
      {hasFakeCaret && (
        <span aria-hidden="true" className="rs-otp-caret absolute left-1/2 top-1/2 h-7 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-[var(--color-fg-strong)]" />
      )}
    </div>
  );
}

/**
 * Le code à 6 chiffres en six cases (ADR-093, input-otp). Dessous, un vrai champ :
 * `one-time-code` (l'iPhone propose le code reçu d'un toucher), collage accepté, police
 * de 16 px (pas de zoom, ADR-067), lu normalement par un lecteur d'écran.
 * `resetKey` : quand il change (une réponse du serveur), les cases se vident.
 * `onComplete` : appelé au 6e chiffre, pour envoyer sans chercher le bouton.
 */
export function CodeInput({
  id,
  name = "code",
  resetKey,
  onComplete,
  invalid,
  describedBy,
}: {
  id: string;
  name?: string;
  resetKey: unknown;
  onComplete?: (code: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [typed, setTyped] = useState({ key: resetKey, value: "" });
  const value = typed.key === resetKey ? typed.value : "";
  return (
    <OTPInput
      id={id}
      name={name}
      maxLength={6}
      pattern={REGEXP_ONLY_DIGITS}
      value={value}
      onChange={(v) => setTyped({ key: resetKey, value: v })}
      onComplete={(v: string) => onComplete?.(v)}
      autoFocus
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      containerClassName="mt-2 flex w-full max-w-[23rem] items-center gap-1.5 sm:gap-2"
      render={({ slots }) => (
        <>
          {slots.slice(0, 3).map((slot, i) => (
            <Slot key={i} {...slot} invalid={invalid} />
          ))}
          <span aria-hidden="true" className="h-0.5 w-2.5 shrink-0 rounded bg-[var(--color-border-strong)]" />
          {slots.slice(3).map((slot, i) => (
            <Slot key={i + 3} {...slot} invalid={invalid} />
          ))}
        </>
      )}
    />
  );
}
