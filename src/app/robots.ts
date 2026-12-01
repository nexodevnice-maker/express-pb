import type { MetadataRoute } from "next";
import { isLegallyPublishable } from "@/config/business";
import { siteUrl } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  // Mentions légales incomplètes → on bloque tout le site à l'indexation.
  // Ce n'est pas du SEO : c'est pour ne pas publier un site commercial
  // non conforme à la LCEN. Cela se lève tout seul une fois `business.legal`
  // renseigné dans src/config/business.ts.
  if (!isLegallyPublishable()) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  // L'espace client et ses pages de service n'ont rien à faire dans un
  // moteur de recherche (ADR-068). Les mentions légales ne sont plus bloquées
  // (ADR-087) : elles restent `noindex`, mais un robot doit pouvoir le lire.
  const disallow = [
    "/mon-suivi",
    "/administration",
    "/parrainage/",
    "/avis/moderer",
    "/demande-envoyee",
    "/hors-zone",
    "/whatsapp",
    "/diagnostic",
    "/version",
  ];

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      /* Les robots des assistants et moteurs IA, nommés pour lever toute ambiguïté
         (ADR-089) : ils sont les bienvenus sur le contenu public. Un robot suit le
         groupe le plus précis qui le nomme : ce groupe reprend donc les mêmes
         interdits que `*`, sinon l'espace client lui serait ouvert. */
      { userAgent: AI_CRAWLERS, allow: "/", disallow },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "MistralAI-User",
  "meta-externalagent",
  "CCBot",
];
