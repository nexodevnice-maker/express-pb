"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/**
 * Bouton d'envoi d'un formulaire serveur (ADR-070) : il répond dès le
 * toucher et se bloque le temps de l'enregistrement. Sans cela, rien ne
 * bouge pendant une à deux secondes, et l'on appuie une seconde fois.
 */
export function SubmitButton({
  children,
  pendingLabel = "Un instant…",
  className = "",
}: {
  children: ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`${className} disabled:cursor-wait disabled:opacity-70`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
