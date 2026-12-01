import { business } from "@/config/business";
import { getVille } from "@/data/villes";
import { ogCard, ogContentType, ogSize } from "@/lib/og-card";

/** Image de partage d'une page ville (ADR-088). */
export const alt = `${business.name} — pare-brise réparé ou remplacé à domicile`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ ville: string }> }) {
  const v = getVille((await params).ville);
  return ogCard({
    eyebrow: v ? `${v.deptLabel} (${v.dept})` : "Zone d'intervention",
    title: v ? `Pare-brise ${v.at} : réparé ou remplacé chez vous` : "Pare-brise réparé ou remplacé chez vous",
  });
}
