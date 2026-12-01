import { business } from "@/config/business";
import { siteUrl } from "@/config/site";
import { articlePath, articles } from "@/data/conseils";

/**
 * Flux RSS des « Conseils » (ADR-089) : les agrégateurs, Bing et les
 * assistants IA y repèrent chaque nouvel article sans attendre le sitemap.
 */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const rfc822 = (iso: string) => new Date(`${iso}T12:00:00Z`).toUTCString();

export function GET() {
  const base = siteUrl();
  const sorted = [...articles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const items = sorted
    .map(
      (a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>${base}${articlePath(a)}</link>
      <guid isPermaLink="true">${base}${articlePath(a)}</guid>
      <description>${esc(a.description)}</description>
      <category>${esc(a.category)}</category>
      <pubDate>${rfc822(a.publishedAt)}</pubDate>
    </item>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`Conseils pare-brise — ${business.name}`)}</title>
    <link>${base}/conseils</link>
    <atom:link href="${base}/conseils/rss.xml" rel="self" type="application/rss+xml" />
    <description>${esc("Impact, fissure, vitre cassée, assurance bris de glace, recalibrage ADAS : les guides sourcés d'Express PB.")}</description>
    <language>fr-FR</language>
    <lastBuildDate>${rfc822(sorted[0]?.updatedAt ?? "2026-11-03")}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
