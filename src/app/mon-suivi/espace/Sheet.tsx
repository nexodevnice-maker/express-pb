"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/**
 * Une feuille qui monte du bas pour modifier une information (ADR-093) : l'élément
 * `<dialog>` du navigateur, sans bibliothèque. Il passe au premier plan tout seul,
 * garde le focus à l'intérieur, se ferme avec Échap ou en touchant le fond. Rendu dans
 * la page (pas dans <body>) : `.rs-espace` masque tout ce qui est hors de <main>.
 * À l'ordinateur, il s'ouvre au centre. L'animation est en CSS (`.rs-sheet`).
 */
export function Sheet({
  open,
  onClose,
  title,
  lead,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="rs-sheet"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        /* Un toucher sur le fond (le dialog lui-même, hors de son contenu) ferme. */
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div className="rs-sheet-body">
        <span aria-hidden="true" className="rs-sheet-grip" />
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="font-display text-[1.375rem] font-bold leading-tight text-[var(--color-fg-strong)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Fermer"
            className="rs-press -mr-2 -mt-1 grid h-11 w-11 shrink-0 place-content-center rounded-full text-[var(--color-muted)]"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        {lead && <p className="mt-1 leading-snug text-[var(--color-muted)]">{lead}</p>}
        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}
