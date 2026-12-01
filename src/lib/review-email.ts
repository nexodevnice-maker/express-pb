import { business } from "@/config/business";
import { reviewServiceLabel, type Review } from "@/data/reviews";
import {
  button,
  C,
  emailLayout,
  escapeHtml,
  FONT,
  multiline,
  panel,
  paragraph,
  parisNow,
} from "@/lib/email/layout";

/**
 * E-mail « nouvel avis » envoyé à Express PB (ADR-037, mis au gabarit commun
 * par ADR-038). Tout ce que le client a saisi est échappé.
 */
export function reviewEmail(
  review: Review,
  links?: { publish: string; remove: string },
): { subject: string; html: string; text: string } {
  const subject = `Nouvel avis ${review.rating}/5 — ${review.name}`;
  const meta = [review.city, reviewServiceLabel[review.service]]
    .filter(Boolean)
    .join(" · ");

  const stars =
    `<span style="color:${C.accent}">${"★".repeat(review.rating)}</span>` +
    `<span style="color:${C.borderStrong}">${"★".repeat(5 - review.rating)}</span>`;

  const quote = panel(
    `<div style="font-family:${FONT};font-size:22px;letter-spacing:3px;line-height:1">${stars}</div>` +
      `<p style="margin:14px 0 0;font-family:${FONT};font-size:16px;line-height:1.65;color:${C.fg}">«&nbsp;${multiline(review.text)}&nbsp;»</p>` +
      `<p style="margin:16px 0 0;font-family:${FONT};font-size:15px;font-weight:700;color:${C.strong}">${escapeHtml(review.name)}</p>` +
      (meta
        ? `<p style="margin:2px 0 0;font-family:${FONT};font-size:13px;color:${C.muted}">${escapeHtml(meta)}</p>`
        : ""),
  );

  const actions = links
    ? `<div style="margin:26px 0 0">${button(links.publish, "Publier cet avis", "primary")}</div>` +
      paragraph(
        `Vous ne souhaitez pas le publier&nbsp;? Il n'y a rien à faire. Déjà publié&nbsp;? <a href="${escapeHtml(links.remove)}" target="_blank" style="color:${C.muted};text-decoration:underline">Le retirer du site</a>.`,
        { muted: true, top: 8 },
      )
    : paragraph(
        "Le stockage des avis est indisponible : cet avis n'a pas été enregistré sur le site.",
        { muted: true, top: 22 },
      );

  const html = emailLayout({
    preheader: `${review.rating}/5 — « ${review.text.slice(0, 80)}${review.text.length > 80 ? "…" : ""} »`,
    eyebrow: "Nouvel avis client",
    title: `Avis de ${review.name}`,
    body:
      paragraph(`Un client vient de déposer un avis sur le site ${escapeHtml(business.name)}. Il sera visible dès que vous le publiez.`) +
      quote +
      actions,
    footerNote: `Avis déposé sur le site Express PB le ${parisNow()}.`,
  });

  const text = [
    `Nouvel avis sur le site ${business.name}`,
    "",
    `Note : ${review.rating}/5`,
    `${review.name}${meta ? ` — ${meta}` : ""}`,
    "",
    review.text,
    "",
    links ? `Publier cet avis : ${links.publish}` : "Stockage indisponible : avis non enregistré.",
    links ? `Retirer un avis déjà publié : ${links.remove}` : "",
  ]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");

  return { subject, html, text };
}
