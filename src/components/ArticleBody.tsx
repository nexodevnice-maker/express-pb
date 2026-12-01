import Link from "next/link";
import type { ReactNode } from "react";
import type { Block } from "@/data/conseils/types";

/**
 * Le corps d'un article « Conseils » (ADR-087). Le texte n'accepte que deux
 * marques, `**gras**` et `[lien](url)` : un lien interne passe par `Link`, un
 * lien externe s'ouvre à part.
 */

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

/**
 * L'ancre d'un intertitre (ADR-120) : le sommaire d'un article y renvoie, et
 * Google peut proposer un lien direct vers la section. Sans accent ni signe.
 */
export function headingId(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Les intertitres de premier niveau d'un texte : la matière du sommaire. */
export function tocOf(blocks: Block[]): { id: string; text: string }[] {
  return blocks.flatMap((b) => (b.type === "h2" ? [{ id: headingId(b.text), text: b.text }] : []));
}

function inline(text: string): ReactNode[] {
  return text.split(TOKEN).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-[var(--color-fg-strong)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      const cls = "font-semibold text-[var(--color-accent)] underline underline-offset-4";
      return href.startsWith("/") ? (
        <Link key={i} href={href} className={cls}>
          {label}
        </Link>
      ) : (
        <a key={i} href={href} className={cls} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      );
    }
    return part;
  });
}

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[1.0625rem] leading-[1.7] text-[var(--color-fg)]">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2 key={i} id={headingId(b.text)} className="mt-12 scroll-mt-28 text-[1.5rem] font-bold leading-tight tracking-[-0.01em] text-[var(--color-fg-strong)] sm:text-[1.75rem]">
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mt-8 text-[1.1875rem] font-bold text-[var(--color-fg-strong)]">
                {b.text}
              </h3>
            );
          case "p":
            return (
              <p key={i} className="mt-4">
                {inline(b.text)}
              </p>
            );
          case "ul":
          case "ol": {
            const Tag = b.type;
            return (
              <Tag key={i} className={`mt-4 space-y-2 pl-6 ${b.type === "ul" ? "list-disc" : "list-decimal"} marker:text-[var(--color-accent)]`}>
                {b.items.map((item) => (
                  <li key={item}>{inline(item)}</li>
                ))}
              </Tag>
            );
          }
          case "callout":
            return (
              <aside key={i} className="rs-glass mt-8 rounded-[var(--radius-card)] border-l-4 border-[var(--color-accent)] p-5 sm:p-6">
                <p className="font-bold text-[var(--color-fg-strong)]">{b.title}</p>
                <p className="mt-2">{inline(b.text)}</p>
              </aside>
            );
          case "table":
            return (
              <div key={i} className="mt-6 overflow-x-auto">
                <table className="w-full border-collapse text-left text-[0.9375rem] sm:text-[1rem]">
                  {b.caption && <caption className="mb-2 text-left text-[0.9375rem] text-[var(--color-muted)]">{b.caption}</caption>}
                  <thead>
                    <tr>
                      {b.head.map((h) => (
                        <th key={h} scope="col" className="border-b-2 border-[var(--color-border-strong)] py-2.5 pr-3 font-bold text-[var(--color-fg-strong)]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row) => (
                      <tr key={row.join("|")}>
                        {row.map((cell, j) => (
                          <td key={j} className="border-b border-[var(--color-border)] py-2.5 pr-3 align-top">
                            {inline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
