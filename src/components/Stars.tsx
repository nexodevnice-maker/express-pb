/** Étoile de notation — trait et remplissage au bleu d'accent (ADR-035). */
const STAR =
  "M12 2.9 14.75 8.47l6.15.9-4.45 4.33 1.05 6.12L12 16.93l-5.5 2.89 1.05-6.12L3.1 9.37l6.15-.9Z";

export function StarShape({
  filled,
  className = "h-5 w-5",
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill={filled ? "var(--color-accent)" : "none"}
      stroke={filled ? "var(--color-accent)" : "var(--color-border-strong)"}
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d={STAR} />
    </svg>
  );
}

/** Note affichée, arrondie à l'étoile la plus proche. */
export function Stars({
  value,
  className = "",
  starClassName,
}: {
  value: number;
  className?: string;
  starClassName?: string;
}) {
  const full = Math.round(value);
  const label = value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  return (
    <span
      role="img"
      aria-label={`Note : ${label} sur 5`}
      className={`inline-flex items-center gap-0.5 ${className}`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <StarShape key={i} filled={i <= full} className={starClassName} />
      ))}
    </span>
  );
}
