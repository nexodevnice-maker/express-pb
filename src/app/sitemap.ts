import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { articlePath, articles } from "@/data/conseils";
import { rubriquePath, rubriques } from "@/data/conseils/rubriques";
import { prestationPath, prestations } from "@/data/prestations";
import { villePath, villes } from "@/data/villes";

/**
 * Plan du site (ADR-087). Seules les pages indexables y figurent : ni les
 * mentions légales, ni l'espace client, ni les pages de service.
 *
 * `lastModified` : la date réelle du dernier changement de contenu (ADR-088).
 * Une date qui change à chaque lecture du fichier n'apprend rien à Google, qui
 * finit par l'ignorer. À avancer à la main quand la page change vraiment.
 */
const PAGES_UPDATED = "2026-11-03";

/**
 * Toutes les pages villes ont changé le 2026-11-09 (ADR-120) : section
 * « impact », titres, questions. La page de zone aussi, avec quatre villes de plus.
 */
const VILLES_UPDATED = "2026-11-09";

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const later = (a: string, b: string) => (a > b ? a : b);

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const updated = at(PAGES_UPDATED);
  const latestArticle = articles.map((a) => a.updatedAt).sort().at(-1) ?? PAGES_UPDATED;
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: updated, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/pare-brise`, lastModified: at(VILLES_UPDATED), changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/prestations`, lastModified: updated, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/assurance`, lastModified: updated, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/rendez-vous`, lastModified: updated, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contact`, lastModified: updated, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/a-propos`, lastModified: updated, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/questions-frequentes`, lastModified: updated, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/conseils`, lastModified: at(latestArticle), changeFrequency: "weekly", priority: 0.6 },
  ];
  return [
    ...pages,
    ...prestations.map((p) => ({
      url: `${base}${prestationPath(p)}`,
      lastModified: at(p.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...villes.map((v) => ({
      url: `${base}${villePath(v)}`,
      lastModified: at(later(v.updatedAt ?? PAGES_UPDATED, VILLES_UPDATED)),
      changeFrequency: "monthly" as const,
      priority: v.dept === "06" ? 0.8 : 0.7,
    })),
    /* Les rubriques du blog (ADR-120) : datées de leur article le plus récent. */
    ...rubriques.map((r) => ({
      url: `${base}${rubriquePath(r)}`,
      lastModified: at(
        articles
          .filter((a) => a.category === r.category)
          .map((a) => a.updatedAt)
          .sort()
          .at(-1) ?? PAGES_UPDATED,
      ),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...articles.map((a) => ({
      url: `${base}${articlePath(a)}`,
      lastModified: at(a.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
