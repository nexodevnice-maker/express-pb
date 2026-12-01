import { business } from "@/config/business";
import {
  button,
  C,
  emailLayout,
  escapeHtml,
  FONT,
  infoRows,
  multiline,
  panel,
  paragraph,
  parisNow,
  siteUrl,
} from "./layout";

/**
 * E-mails de la demande d'intervention (ADR-038) :
 *  - à Express PB : la demande, prête à traiter (appeler, WhatsApp, répondre) ;
 *  - au client : la confirmation et le récapitulatif.
 */

export type BookingData = {
  serviceLabel: string;
  /** Plaque d immatriculation, si elle a été donnée (ADR-044). */
  plate?: string;
  /** Vitrage, dégât et équipement (ADR-050), déjà mis en toutes lettres. */
  glazing?: string;
  damage?: string;
  equipment?: string;
  vehicle: string;
  insured: string;
  /** Créneau souhaité, AAAA-MM-JJ. Absent = dès que possible (ADR-039). */
  wantedDate?: string;
  name: string;
  phone: string;
  /** Adresse d'intervention (ADR-040). */
  address: string;
  /** Extraite de la suggestion retenue ; absente si l'adresse a été tapée. */
  city?: string;
  /** Assureur, si le client l'a indiqué. */
  insurer?: string;
  email: string;
  message?: string;
  /** Adresse du parrain indiquée par le client (ADR-068). */
  referrerEmail?: string;
  /**
   * Liens signés pour faire avancer la demande (ADR-068). Absents si la
   * demande n'a pas pu être enregistrée : l'e-mail part quand même.
   */
  staffLinks?: { label: string; href: string; variant: "primary" | "secondary" }[];
  /** La demande est enregistrée : le client peut la suivre en ligne. */
  trackable?: boolean;
};

/** « 06 12 34 56 78 », « +33 6… », « 0033 6… » → « 33612345678 » pour wa.me. */
function toWhatsappNumber(phone: string): string | null {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+33")) return `33${digits.slice(3)}`;
  if (digits.startsWith("0033")) return `33${digits.slice(4)}`;
  if (/^0\d{9}$/.test(digits)) return `33${digits.slice(1)}`;
  return null;
}

/** « mercredi 28 octobre », ou « Dès que possible » si rien n'a été choisi. */
function dateLabel(iso?: string): string {
  if (!iso) return "Dès que possible";
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "Dès que possible";
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function insuredLabel(insured: string): string {
  if (insured === "oui") return "Oui";
  if (insured === "non") return "Non";
  return "Ne sait pas";
}

/* ── À Express PB ─────────────────────────────────────────────────────────── */

export function leadEmail(d: BookingData) {
  const subject = `Nouvelle demande — ${d.name}${d.city ? ` (${d.city})` : ""}`;
  const wa = toWhatsappNumber(d.phone);
  const waText = `Bonjour ${d.name}, c'est ${business.name}, suite à votre demande sur notre site.`;

  const buttons =
    button(`tel:${d.phone.replace(/[^\d+]/g, "")}`, `Appeler ${d.name}`, "primary") +
    (wa
      ? button(`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`, "WhatsApp", "whatsapp")
      : "") +
    button(
      `mailto:${d.email}?subject=${encodeURIComponent(`${business.name} — votre demande`)}`,
      "Répondre par e-mail",
      "secondary",
    );

  const rows = [
    { label: "Intervention", html: escapeHtml(d.serviceLabel) },
    { label: "Créneau souhaité", html: escapeHtml(dateLabel(d.wantedDate)) },
    ...(d.plate ? [{ label: "Plaque", html: escapeHtml(d.plate) }] : []),
    ...(d.glazing ? [{ label: "Vitrage", html: escapeHtml(d.glazing) }] : []),
    ...(d.damage ? [{ label: "Dégât", html: escapeHtml(d.damage) }] : []),
    ...(d.equipment
      ? [{ label: "Équipement", html: escapeHtml(d.equipment) }]
      : []),
    { label: "Véhicule", html: escapeHtml(d.vehicle) },
    { label: "Bris de glace au contrat", html: escapeHtml(insuredLabel(d.insured)) },
    {
      label: "Téléphone",
      html: `<a href="tel:${escapeHtml(d.phone.replace(/[^\d+]/g, ""))}" style="color:${C.accent};text-decoration:none">${escapeHtml(d.phone)}</a>`,
    },
    {
      label: "Adresse",
      html: `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.address)}" target="_blank" style="color:${C.accent};text-decoration:none">${escapeHtml(d.address)}</a>`,
    },
    ...(d.insurer ? [{ label: "Assurance", html: escapeHtml(d.insurer) }] : []),
    {
      label: "E-mail",
      html: `<a href="mailto:${escapeHtml(d.email)}" style="color:${C.accent};text-decoration:none">${escapeHtml(d.email)}</a>`,
    },
    ...(d.referrerEmail
      ? [{ label: "Recommandé par", html: escapeHtml(d.referrerEmail) }]
      : []),
  ];

  /* Le suivi (ADR-068) : chaque bouton mène à une page de confirmation ;
     le lien seul ne change rien, un aperçu de lien ne peut donc rien
     déclencher. */
  const staff = d.staffLinks?.length
    ? `<p style="margin:30px 0 0;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.muted}">Faire avancer la demande</p>` +
      paragraph("Le client voit chaque étape dans son suivi en ligne, et reçoit un e-mail.", {
        muted: true,
        top: 6,
      }) +
      `<div style="margin:14px 0 0">${d.staffLinks.map((l) => button(l.href, l.label, l.variant)).join("")}</div>`
    : "";

  const message = d.message
    ? panel(
        `<p style="margin:0;font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${C.muted}">Message du client</p>` +
          `<p style="margin:8px 0 0;font-family:${FONT};font-size:15px;line-height:1.6;color:${C.fg}">${multiline(d.message)}</p>`,
      )
    : "";

  const body =
    paragraph(`${escapeHtml(d.name)} attend votre appel au <strong style="color:${C.strong}">${escapeHtml(d.phone)}</strong>.`) +
    `<div style="margin:22px 0 0">${buttons}</div>` +
    `<div style="margin:12px 0 0">${infoRows(rows)}</div>` +
    message +
    staff;

  const html = emailLayout({
    preheader: `${d.serviceLabel} · ${d.vehicle} · ${d.city ?? d.address}`,
    eyebrow: "Nouvelle demande d'intervention",
    title: d.serviceLabel,
    body,
    footerNote: `Demande envoyée depuis le site Express PB le ${parisNow()}.`,
  });

  const text = [
    `Nouvelle demande d'intervention — ${business.name}`,
    "",
    `Intervention : ${d.serviceLabel}`,
    `Créneau souhaité : ${dateLabel(d.wantedDate)}`,
    d.plate ? `Plaque : ${d.plate}` : "",
    d.glazing ? `Vitrage : ${d.glazing}` : "",
    d.damage ? `Dégât : ${d.damage}` : "",
    d.equipment ? `Équipement : ${d.equipment}` : "",
    `Véhicule : ${d.vehicle}`,
    `Bris de glace au contrat : ${insuredLabel(d.insured)}`,
    `Nom : ${d.name}`,
    `Téléphone : ${d.phone}`,
    `Adresse : ${d.address}`,
    d.insurer ? `Assurance : ${d.insurer}` : "",
    `E-mail : ${d.email}`,
    d.referrerEmail ? `Recommandé par : ${d.referrerEmail}` : "",
    d.message ? `\nMessage : ${d.message}` : "",
    ...(d.staffLinks?.length
      ? ["", "Faire avancer la demande :", ...d.staffLinks.map((l) => `${l.label} : ${l.href}`)]
      : []),
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}

/* ── Au client ───────────────────────────────────────────────────────────── */

export function confirmationEmail(d: BookingData) {
  const subject = `${business.name} — votre demande est bien reçue`;

  const recap = panel(
    infoRows([
      { label: "Intervention", html: escapeHtml(d.serviceLabel) },
      { label: "Créneau souhaité", html: escapeHtml(dateLabel(d.wantedDate)) },
      ...(d.plate ? [{ label: "Plaque", html: escapeHtml(d.plate) }] : []),
    ...(d.glazing ? [{ label: "Vitrage", html: escapeHtml(d.glazing) }] : []),
    ...(d.damage ? [{ label: "Dégât", html: escapeHtml(d.damage) }] : []),
    ...(d.equipment
      ? [{ label: "Équipement", html: escapeHtml(d.equipment) }]
      : []),
    { label: "Véhicule", html: escapeHtml(d.vehicle) },
      { label: "Adresse", html: escapeHtml(d.address) },
      { label: "Bris de glace au contrat", html: escapeHtml(insuredLabel(d.insured)) },
    ]),
  );

  /* Le suivi en ligne (ADR-068) : seulement si la demande est enregistrée. */
  const track = d.trackable
    ? `<p style="margin:28px 0 0;font-family:${FONT};font-size:16px;font-weight:700;color:${C.strong}">Suivre votre demande</p>` +
      paragraph(
        "Rendez-vous dans « Mon suivi » avec cette adresse e-mail : nous vous y envoyons un code, et vous voyez chaque étape.",
        { top: 6 },
      ) +
      `<div style="margin:16px 0 0">${button(`${siteUrl()}/mon-suivi`, "Suivre ma demande", "secondary")}</div>`
    : "";

  const body =
    paragraph(
      `Nous vous rappelons au <strong style="color:${C.strong}">${escapeHtml(d.phone)}</strong> pour fixer le créneau et vérifier votre prise en charge.`,
    ) +
    recap +
    track +
    `<p style="margin:28px 0 0;font-family:${FONT};font-size:16px;font-weight:700;color:${C.strong}">Besoin de nous joindre avant&nbsp;?</p>` +
    paragraph(
      "Une photo du pare-brise sur WhatsApp nous aide à préparer l'intervention. Même numéro pour l'appel et WhatsApp.",
      { top: 6 },
    ) +
    `<div style="margin:18px 0 0">` +
    button(`tel:${business.phone.tel}`, `Appeler le ${business.phone.display}`, "primary") +
    button(
      `${siteUrl()}/whatsapp?t=${encodeURIComponent(`Bonjour, j'ai fait une demande sur votre site (${d.name}). Voici une photo :`)}`,
      "WhatsApp",
      "whatsapp",
    ) +
    `</div>`;

  const html = emailLayout({
    preheader: `Nous vous rappelons au ${d.phone}.`,
    eyebrow: "Demande reçue",
    title: `Merci ${d.name}, votre demande est bien reçue.`,
    body,
    footerNote: "Vous recevez cet e-mail parce que vous avez fait une demande sur le site Express PB.",
  });

  const text = [
    `Merci ${d.name}, votre demande est bien reçue.`,
    "",
    `Nous vous rappelons au ${d.phone} pour fixer le créneau et vérifier votre prise en charge.`,
    "",
    `Intervention : ${d.serviceLabel}`,
    `Créneau souhaité : ${dateLabel(d.wantedDate)}`,
    d.plate ? `Plaque : ${d.plate}` : "",
    d.glazing ? `Vitrage : ${d.glazing}` : "",
    d.damage ? `Dégât : ${d.damage}` : "",
    d.equipment ? `Équipement : ${d.equipment}` : "",
    `Véhicule : ${d.vehicle}`,
    `Adresse : ${d.address}`,
    "",
    d.trackable ? `Suivre votre demande : ${siteUrl()}/mon-suivi` : "",
    `Pour nous joindre : ${business.phone.display} (appel et WhatsApp).`,
    "",
    `${business.name} — ${business.tagline}`,
  ].join("\n");

  return { subject, html, text };
}
