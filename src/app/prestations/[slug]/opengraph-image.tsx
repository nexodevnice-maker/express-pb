import { business } from "@/config/business";
import { getPrestation } from "@/data/prestations";
import { ogCard, ogContentType, ogSize } from "@/lib/og-card";

/** Image de partage d'une prestation (ADR-088). */
export const alt = `${business.name} — vitrage automobile à domicile`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPrestation((await params).slug);
  return ogCard({
    eyebrow: "À domicile · Express PB",
    title: p ? p.name : "Vitrage automobile à domicile",
  });
}
