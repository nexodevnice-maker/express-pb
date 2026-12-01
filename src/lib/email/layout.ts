import { areasSentence, business } from "@/config/business";

/**
 * Gabarit commun des e-mails Express PB (ADR-038).
 *
 * Écrit pour les messageries, pas pour un navigateur : tableaux, styles en
 * ligne, aucune feuille externe, boutons « à toute épreuve » (table + lien),
 * thème clair imposé. Le logo est un JPG hébergé sur le site (fourni par
 * l'utilisateur) : ni SVG ni WebP, que plusieurs messageries n'affichent pas.
 */

export const C = {
  page: "#e9eff6",
  card: "#ffffff",
  surface: "#f4f8fb",
  accent: "#0b63c5",
  accentSoft: "#d6e6f7",
  accentDark: "#094f9e",
  fg: "#112042",
  strong: "#0a1430",
  muted: "#4a6075",
  border: "#d9e3ec",
  borderStrong: "#b6c7d6",
  whatsapp: "#25d366",
  whatsappInk: "#06281a",
};

export const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "https://express-pb.vercel.app";
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Texte multi-ligne : échappé, retours à la ligne conservés. */
export function multiline(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

type ButtonVariant = "primary" | "secondary" | "whatsapp";

/** Bouton « à toute épreuve » : une cellule colorée qui contient le lien. */
export function button(
  href: string,
  label: string,
  variant: ButtonVariant = "primary",
): string {
  const styles: Record<ButtonVariant, { bg: string; fg: string; border: string }> = {
    primary: { bg: C.accent, fg: "#ffffff", border: C.accent },
    secondary: { bg: "#ffffff", fg: C.fg, border: C.borderStrong },
    whatsapp: { bg: C.whatsapp, fg: C.whatsappInk, border: C.whatsapp },
  };
  const s = styles[variant];
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 10px 0">
  <tr>
    <td align="center" bgcolor="${s.bg}" style="border-radius:9999px;border:2px solid ${s.border};background:${s.bg}">
      <a href="${escapeHtml(href)}" target="_blank"
         style="display:inline-block;padding:13px 26px;font-family:${FONT};font-size:15px;font-weight:700;line-height:1.2;color:${s.fg};text-decoration:none;border-radius:9999px">${escapeHtml(label)}</a>
    </td>
  </tr>
</table>`;
}

/** Tableau libellé / valeur, séparé par des filets. Valeurs déjà en HTML sûr. */
export function infoRows(rows: { label: string; html: string }[]): string {
  const body = rows
    .map(
      (r, i) => `<tr>
    <td valign="top" style="width:40%;padding:12px 12px 12px 0;${i ? `border-top:1px solid ${C.border};` : ""}font-family:${FONT};font-size:14px;line-height:1.4;color:${C.muted}">${escapeHtml(r.label)}</td>
    <td valign="top" style="padding:12px 0;${i ? `border-top:1px solid ${C.border};` : ""}font-family:${FONT};font-size:15px;line-height:1.45;font-weight:600;color:${C.strong}">${r.html}</td>
  </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table>`;
}

/** Bloc sur fond nuancé (citation, récapitulatif). */
export function panel(inner: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0">
  <tr><td bgcolor="${C.surface}" style="background:${C.surface};border-radius:12px;padding:20px 22px">${inner}</td></tr>
</table>`;
}

export function paragraph(html: string, opts: { muted?: boolean; top?: number } = {}): string {
  return `<p style="margin:${opts.top ?? 14}px 0 0;font-family:${FONT};font-size:${opts.muted ? 14 : 16}px;line-height:1.6;color:${opts.muted ? C.muted : C.fg}">${html}</p>`;
}

export function emailLayout({
  preheader,
  eyebrow,
  title,
  body,
  footerNote,
}: {
  /** Texte d'aperçu affiché dans la liste des messages. */
  preheader: string;
  eyebrow: string;
  title: string;
  body: string;
  /** Une ligne sous la carte (contexte de l'envoi). */
  footerNote: string;
}): string {
  const logo = `${siteUrl()}/brand/express-pb-logo-email.jpg`;
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page}">${escapeHtml(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page}">
    <tr>
      <td align="center" style="padding:28px 12px 36px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:${C.card};border-radius:18px;overflow:hidden">
          <tr>
            <td style="padding:26px 32px 22px">
              <a href="${siteUrl()}" target="_blank" style="text-decoration:none">
                <img src="${logo}" width="168" alt="${escapeHtml(business.name)}" style="display:block;width:168px;max-width:100%;height:auto;border:0">
              </a>
            </td>
          </tr>
          <tr><td style="height:3px;line-height:3px;font-size:0;background:${C.accent}" bgcolor="${C.accent}">&nbsp;</td></tr>
          <tr>
            <td style="padding:30px 32px 32px">
              <p style="margin:0;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:${C.accent}">${escapeHtml(eyebrow)}</p>
              <h1 style="margin:10px 0 0;font-family:${FONT};font-size:24px;line-height:1.25;font-weight:800;letter-spacing:-0.3px;color:${C.strong}">${escapeHtml(title)}</h1>
              ${body}
            </td>
          </tr>
        </table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
          <tr>
            <td align="center" style="padding:22px 24px 0;font-family:${FONT};font-size:12px;line-height:1.7;color:${C.muted}">
              <strong style="color:${C.fg}">${escapeHtml(business.name)}</strong> · ${escapeHtml(business.tagline)}<br>
              ${escapeHtml(areasSentence)} · <a href="tel:${business.phone.tel}" style="color:${C.muted};text-decoration:none">${escapeHtml(business.phone.display)}</a> · <a href="${siteUrl()}" target="_blank" style="color:${C.muted};text-decoration:none">rs-impact.com</a><br>
              <span style="color:${C.muted}">${escapeHtml(footerNote)}</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Date et heure de Paris, pour situer l'envoi. */
export function parisNow(): string {
  return new Date().toLocaleString("fr-FR", {
    timeZone: "Europe/Paris",
    dateStyle: "long",
    timeStyle: "short",
  });
}
