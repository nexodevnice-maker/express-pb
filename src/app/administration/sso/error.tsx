"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rs-a-empty" role="alert">
      <p className="font-semibold text-[var(--color-fg-strong)]">Cette page n&apos;a pas pu s&apos;afficher.</p>
      <p>Rien n&apos;a été perdu. Réessayez dans un instant.</p>
      <button type="button" onClick={reset} className="rs-a-btn rs-a-btn--main mt-3">
        Réessayer
      </button>
    </div>
  );
}
