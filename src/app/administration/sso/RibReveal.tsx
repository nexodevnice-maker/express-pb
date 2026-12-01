"use client";

import { useState, useTransition } from "react";
import { formatIban } from "@/lib/iban";
import { revealRibAction } from "./actions";

/**
 * Le RIB d'un client, affiché seulement à la demande (ADR-085) : il ne figure ni dans
 * la page, ni dans un e-mail. L'action revérifie la session à chaque fois.
 */
export function RibReveal({ owner, last4 }: { owner: string; last4?: string }) {
  const [rib, setRib] = useState<{ iban: string; holder: string } | null>(null);
  const [missing, setMissing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  if (!last4) {
    return <p className="rs-a-rsub font-semibold text-[var(--color-error)]">RIB non renseigné : appelez le client.</p>;
  }

  if (rib) {
    return (
      <div className="rs-a-rib">
        <p className="rs-a-rsub">{rib.holder}</p>
        <p className="tnum break-all font-semibold text-[var(--color-fg-strong)]">{formatIban(rib.iban)}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className="rs-a-btn rs-a-btn--ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(rib.iban);
                setCopied(true);
              } catch {
                /* Copie refusée : l'IBAN reste affiché, à recopier. */
              }
            }}
          >
            {copied ? "IBAN copié" : "Copier l'IBAN"}
          </button>
          <button type="button" className="rs-a-btn rs-a-btn--ghost" onClick={() => setRib(null)}>
            Masquer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rs-a-rib">
      <p className="rs-a-rsub tnum">RIB se terminant par {last4}</p>
      <button
        type="button"
        disabled={pending}
        className="rs-a-btn rs-a-btn--ghost mt-2"
        onClick={() =>
          start(async () => {
            const value = await revealRibAction(owner);
            setRib(value);
            setMissing(!value);
          })
        }
      >
        {pending ? "Un instant…" : "Afficher le RIB"}
      </button>
      {missing && <p className="rs-a-rsub mt-1 text-[var(--color-error)]">RIB illisible : demandez-le de nouveau au client.</p>}
    </div>
  );
}
