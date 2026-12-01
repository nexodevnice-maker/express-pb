import { business } from "@/config/business";
import { getArticle } from "@/data/conseils";
import { ogCard, ogContentType, ogSize } from "@/lib/og-card";

/** Image de partage d'un article (ADR-088), reprise par ses données structurées. */
export const alt = `Conseils pare-brise — ${business.name}`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  return ogCard({
    eyebrow: a ? `Conseils · ${a.category}` : "Conseils pare-brise",
    title: a ? a.title : "Conseils pare-brise",
    footer: a ? `${a.readingMinutes} min de lecture · Express PB` : "Express PB",
  });
}
