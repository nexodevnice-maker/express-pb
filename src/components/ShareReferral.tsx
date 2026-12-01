"use client";

import { useState } from "react";
import { buttonClass } from "@/components/Actions";

/**
 * Envoyer son lien de parrainage (ADR-076). Sur téléphone, la feuille de partage
 * du système ouvre Messages, WhatsApp ou Mail ; ailleurs, le lien est copié.
 */
export function ShareReferral({ url, sender }: { url: string; sender: string }) {
  const [copied, setCopied] = useState(false);
  const message = `${sender} te recommande Express PB pour tes vitrages. Inscris-toi avec ce lien :`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      /* Copie refusée : le code reste affiché au-dessus. */
    }
  };

  const share = async () => {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: "Express PB", text: message, url });
    } catch {
      /* Partage annulé : rien à faire. */
    }
  };

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <button type="button" onClick={share} className={buttonClass("inverse", "min-h-[52px] w-full")}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15V4" />
          <path d="m7.5 8 4.5-4.5L16.5 8" />
          <path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
        </svg>
        Envoyer à un proche
      </button>
      <button type="button" onClick={copy} className={buttonClass("onDark", "min-h-[52px] w-full")}>
        <span aria-live="polite">{copied ? "Lien copié" : "Copier le lien"}</span>
      </button>
    </div>
  );
}
