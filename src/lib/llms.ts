import { areasIn, areasSentence, business, isProvided } from "@/config/business";
import { siteUrl } from "@/config/site";
import { commitments, reassurances } from "@/data/commitments";
import { articlePath, articles, type Block } from "@/data/conseils";
import { rubriquePath, rubriques } from "@/data/conseils/rubriques";
import { faq } from "@/data/faq";
import { prestationPath, prestations } from "@/data/prestations";
import { services, suppliers } from "@/data/services";
import { villePath, villes } from "@/data/villes";

/**
 * `llms.txt` et `llms-full.txt` (ADR-089) : le site en texte, pour les
 * assistants et moteurs IA (ChatGPT, Claude, Perplexity, Gemini, Copilot…).
 * Tout vient des mêmes données que les pages : rien n'est écrit deux fois,
 * rien n'y est dit qui ne soit pas sur le site. Aucune offre (ADR-011).
 */

const abs = (path: string) => `${siteUrl()}${path}`;

/** Les liens internes `[texte](/chemin)` deviennent absolus : un assistant les cite tels quels. */
const absLinks = (text: string) => text.replace(/\]\((\/[^)]*)\)/g, (_, p: string) => `](${abs(p)})`);

function blocksToMarkdown(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "h2":
          return `### ${b.text}`;
        case "h3":
          return `#### ${b.text}`;
        case "p":
          return absLinks(b.text);
        case "ul":
          return b.items.map((i) => `- ${absLinks(i)}`).join("\n");
        case "ol":
          return b.items.map((i, n) => `${n + 1}. ${absLinks(i)}`).join("\n");
        case "callout":
          return `> **${b.title}** — ${absLinks(b.text)}`;
        case "table":
          return [
            `| ${b.head.join(" | ")} |`,
            `|${b.head.map(() => "---").join("|")}|`,
            ...b.rows.map((r) => `| ${r.join(" | ")} |`),
            ...(b.caption ? [`_${b.caption}_`] : []),
          ].join("\n");
      }
    })
    .join("\n\n");
}

function identity(): string {
  const { legal } = business;
  return [
    `# ${business.name}`,
    "",
    `> ${business.name} répare et remplace les pare-brise, vitres latérales, lunettes arrière et optiques de phare **à domicile ou sur le lieu de travail**, ${areasIn}. Recalibrage des caméras ADAS après remplacement. Prise en charge par l'assurance bris de glace, libre choix du réparateur. Signature : « ${business.tagline} ».`,
    "",
    "## Coordonnées",
    `- Nom : ${business.name} (Express Pare-Brise)`,
    `- Téléphone et WhatsApp : ${business.phone.display} (${business.phone.tel})`,
    ...(isProvided(business.publicEmail) ? [`- E-mail : ${business.publicEmail}`] : []),
    `- Site : ${abs("/")}`,
    `- Demande d'intervention : ${abs("/rendez-vous")}`,
    `- Horaires : ${business.hours.long}`,
    `- Zone d'intervention : ${areasSentence}`,
    `- Type d'activité : intervention mobile, sans atelier ouvert au public`,
    `- Siège : ${legal.addressStreet}, ${legal.addressPostalCode} ${legal.addressCity} (${legal.legalName}, ${legal.legalForm}, ${legal.rcs})`,
    ...(business.googleBusinessUrl ? [`- Fiche Google : ${business.googleBusinessUrl}`] : []),
    ...(business.googleReviewUrl ? [`- Laisser un avis Google : ${business.googleReviewUrl}`] : []),
    ...(business.directories.pagesJaunes ? [`- Fiche PagesJaunes : ${business.directories.pagesJaunes}`] : []),
    ...(business.directories.bingPlaces ? [`- Fiche Bing Places : ${business.directories.bingPlaces}`] : []),
    ...(business.directories.applePlans ? [`- Fiche Apple Plans : ${business.directories.applePlans}`] : []),
    "",
    "## Engagements",
    /* La franchise offerte est une offre : elle reste dans sa section du site (ADR-011). */
    ...reassurances.filter((r) => r.id !== "franchise").map((r) => `- **${r.short}** : ${r.long}`),
    `- Durée d'un remplacement de pare-brise : environ ${commitments.duration} sur place, selon le véhicule`,
    `- Fournisseurs de vitrages : ${suppliers}`,
    "- Tarifs : devis personnalisé uniquement, prix connu avant toute intervention",
  ].join("\n");
}

export function llmsTxt(): string {
  return [
    identity(),
    "",
    "## Prestations",
    ...prestations.map((p) => `- [${p.name}](${abs(prestationPath(p))}) : ${p.description}`),
    "",
    "## Pare-brise à domicile, par ville",
    `- [Toute la zone d'intervention](${abs("/pare-brise")})`,
    ...villes.map((v) => `- [Pare-brise ${v.at}](${abs(villePath(v))}) (${v.deptLabel}, ${v.dept})`),
    "",
    "## Conseils",
    ...rubriques.map((r) => `- [${r.title}](${abs(rubriquePath(r))}) : ${r.description}`),
    ...articles.map((a) => `- [${a.title}](${abs(articlePath(a))}) : ${a.description}`),
    "",
    "## Pages utiles",
    `- [Assurance et prix](${abs("/assurance")}) : franchise, prise en charge, bonus-malus, libre choix du réparateur (art. L211-5-1 du Code des assurances)`,
    `- [À propos](${abs("/a-propos")})`,
    `- [Questions fréquentes](${abs("/questions-frequentes")})`,
    `- [Contact](${abs("/contact")})`,
    "",
    "## Optional",
    `- [Tout le contenu du site en texte](${abs("/llms-full.txt")})`,
    "",
  ].join("\n");
}

export function llmsFullTxt(): string {
  return [
    identity(),
    "",
    "## Services",
    ...services.map((s) => `- **${s.title}** : ${s.detail}`),
    "",
    "## Questions fréquentes",
    ...faq.flatMap((f) => [`### ${f.q}`, f.a, ""]),
    "## Prestations en détail",
    ...prestations.flatMap((p) => [
      "",
      `## ${p.name}`,
      `Source : ${abs(prestationPath(p))}`,
      "",
      p.lead,
      "",
      ...p.points.map((t) => `- ${t}`),
      "",
      blocksToMarkdown(p.body),
      "",
      ...p.faq.flatMap((f) => [`**${f.q}** ${f.a}`, ""]),
    ]),
    "## Villes",
    ...villes.flatMap((v) => [
      "",
      `### Pare-brise ${v.at} (${v.deptLabel}, ${v.dept})`,
      `Source : ${abs(villePath(v))}`,
      "",
      v.intro,
      `Quartiers : ${v.quartiers.join(", ")}. Communes autour : ${v.voisines.join(", ")}.`,
      v.route,
      v.impact,
      ...v.faq.flatMap((f) => [`**${f.q}** ${f.a}`]),
    ]),
    "",
    "## Articles",
    ...articles.flatMap((a) => [
      "",
      `## ${a.title}`,
      `Source : ${abs(articlePath(a))} — mis à jour le ${a.updatedAt}`,
      "",
      a.lead,
      "",
      blocksToMarkdown(a.body),
      "",
      ...(a.faq ?? []).flatMap((f) => [`**${f.q}** ${f.a}`, ""]),
      ...(a.sources.length ? ["Sources :", ...a.sources.map((s) => `- ${s.label} : ${s.url}`)] : []),
    ]),
    "",
  ].join("\n");
}
