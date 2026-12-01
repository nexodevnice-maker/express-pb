import { business } from "@/config/business";

/**
 * Encart affiché tant que la zone d'intervention d'Express PB n'est pas
 * fournie (`business.zoneProvided`). Il remplace la recherche de ville, la
 * carte de couverture et les listes de villes : rien n'est promis tant que
 * la zone n'est pas confirmée par le client.
 */
export function ZoneTodo({ className = "" }: { className?: string }) {
  if (business.zoneProvided) return null;
  return (
    <div
      className={`rounded-[var(--radius-card)] border-2 border-dashed border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-6 text-[var(--color-warning-fg)] sm:p-8 ${className}`}
    >
      <p className="text-[1.125rem] font-bold">Zone d&apos;intervention : à remplir</p>
      <p className="mt-2 max-w-2xl text-[1rem] leading-[1.6]">
        Ville principale, départements et communes desservies à compléter. La recherche de ville, la carte
        de couverture et les pages par ville s&apos;afficheront ici dès que la zone sera renseignée.
      </p>
    </div>
  );
}
