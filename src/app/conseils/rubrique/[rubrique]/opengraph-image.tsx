import { business } from "@/config/business";
import { getRubrique } from "@/data/conseils/rubriques";
import { ogCard, ogContentType, ogSize } from "@/lib/og-card";

/** Image de partage d'une rubrique du blog (ADR-120), sur le modèle des articles (ADR-088). */
export const alt = `Conseils pare-brise — ${business.name}`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ rubrique: string }> }) {
  const r = getRubrique((await params).rubrique);
  return ogCard({
    eyebrow: "Conseils pare-brise",
    title: r ? r.title : "Conseils pare-brise",
    footer: "Express PB",
  });
}
