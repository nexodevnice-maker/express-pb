import type { FaqItem } from "@/data/faq";

/**
 * FAQ en <details>/<summary> natifs : accessible au clavier et aux lecteurs
 * d'écran sans une ligne de JavaScript, et lisible même si le JS ne charge pas.
 */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-[1.0625rem] font-semibold text-[var(--color-fg-strong)] marker:content-none">
            <span>{item.q}</span>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="2.25"
              strokeLinecap="round"
              aria-hidden="true"
              className="mt-1 shrink-0 transition-transform duration-150 group-open:rotate-45"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </summary>
          <div className="pb-6 pr-8 text-[1.0625rem] leading-relaxed text-[var(--color-muted)]">
            <p>{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
