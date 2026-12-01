import { business } from "@/config/business";
import {
  button,
  C,
  emailLayout,
  escapeHtml,
  FONT,
  infoRows,
  paragraph,
  siteUrl,
} from "./layout";

/**
 * E-mails de « Mon suivi » (ADR-068) : le code de connexion, et le mot
 * envoyé au client quand Express PB fait avancer sa demande.
 */

export function codeEmail(code: string) {
  const subject = `${code} — votre code ${business.name}`;
  const digits = code.split("").join("&#8202;");

  const body =
    paragraph("Voici votre code pour accéder à votre suivi :") +
    `<p style="margin:18px 0 0;font-family:${FONT};font-size:38px;font-weight:800;letter-spacing:10px;color:${C.strong}">${digits}</p>` +
    paragraph(
      "Il est valable 10 minutes. Si vous n'avez rien demandé, ignorez cet e-mail : sans ce code, personne ne peut accéder à votre suivi.",
      { muted: true, top: 18 },
    );

  const html = emailLayout({
    preheader: `Votre code : ${code}. Valable 10 minutes.`,
    eyebrow: "Mon suivi",
    title: "Votre code de connexion",
    body,
    footerNote: "Code demandé depuis le site Express PB.",
  });

  const text = [
    `Votre code ${business.name} : ${code}`,
    "",
    "Il est valable 10 minutes.",
    "Si vous n'avez rien demandé, ignorez cet e-mail.",
  ].join("\n");

  return { subject, html, text };
}

/** Le code qui prouve que la nouvelle adresse est bien au client (ADR-092). */
export function emailChangeCodeEmail(code: string) {
  const digits = code.split("").join("&#8202;");
  const body =
    paragraph("Voici votre code pour faire de cette adresse celle de votre espace Express PB :") +
    `<p style="margin:18px 0 0;font-family:${FONT};font-size:38px;font-weight:800;letter-spacing:10px;color:${C.strong}">${digits}</p>` +
    paragraph(
      "Il est valable 10 minutes. Tant qu'il n'est pas saisi, rien ne change. Si vous n'avez rien demandé, ignorez cet e-mail.",
      { muted: true, top: 18 },
    );
  const html = emailLayout({
    preheader: `Votre code : ${code}. Valable 10 minutes.`,
    eyebrow: "Mon espace",
    title: "Confirmez votre nouvelle adresse",
    body,
    footerNote: "Code demandé depuis votre espace sur le site Express PB.",
  });
  return {
    subject: `${code} — confirmez votre nouvelle adresse ${business.name}`,
    html,
    text: [
      `Votre code ${business.name} : ${code}`,
      "",
      "Il fait de cette adresse celle de votre espace. Valable 10 minutes.",
      "Si vous n'avez rien demandé, ignorez cet e-mail.",
    ].join("\n"),
  };
}

/** « nadia.martin@gmail.com » devient « n•••@gmail.com » : l'ancienne adresse n'est
    peut-être plus à lui, elle n'a pas à lire la nouvelle en entier. */
export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  return `${local.charAt(0)}•••@${domain ?? ""}`;
}

/** Prévient l'ancienne adresse : si ce n'est pas le client, il doit pouvoir réagir (ADR-092). */
export function emailChangedEmail(newEmail: string) {
  const line = `L'adresse de connexion de votre espace ${business.name} vient d'être remplacée par ${maskEmail(newEmail)}. Cette adresse-ci n'y donne plus accès.`;
  const warn = "C'est bien vous : rien à faire. Sinon, appelez-nous tout de suite.";
  const html = emailLayout({
    preheader: line,
    eyebrow: "Sécurité",
    title: "Votre adresse de connexion a changé",
    body:
      paragraph(escapeHtml(line)) +
      paragraph(escapeHtml(warn), { top: 10 }) +
      `<div style="margin:22px 0 0">` +
      button(`tel:${business.phone.tel}`, `Appeler le ${business.phone.display}`, "primary") +
      `</div>`,
    footerNote: "Vous recevez cet e-mail parce que cette adresse était celle de votre espace sur le site Express PB.",
  });
  return {
    subject: `${business.name} — votre adresse de connexion a changé`,
    html,
    text: [line, warn, business.phone.display].join("\n"),
  };
}

/** Prévient Express PB qu'un client a changé ses coordonnées sur une demande en cours. */
export function contactChangedEmail(d: {
  name: string;
  dossiers: string[];
  changes: { label: string; before: string; after: string }[];
  url: string;
}) {
  const line = `${d.name} a modifié ses coordonnées depuis son espace. Dossier${d.dossiers.length > 1 ? "s" : ""} en cours : ${d.dossiers.join(", ")}.`;
  const rows = d.changes.map((c) => `${c.label} : ${c.before} → ${c.after}`);
  const html = emailLayout({
    preheader: line,
    eyebrow: "Mon espace",
    title: "Coordonnées modifiées",
    body:
      paragraph(escapeHtml(line)) +
      `<div style="margin:16px 0 0">` +
      infoRows(
        d.changes.map((c) => ({
          label: c.label,
          html: `<span style="color:${C.muted};text-decoration:line-through">${escapeHtml(c.before)}</span><br>${escapeHtml(c.after)}`,
        })),
      ) +
      `</div><div style="margin:22px 0 0">` +
      button(d.url, "Ouvrir le dossier", "primary") +
      `</div>`,
    footerNote: "Les demandes en cours affichent déjà les nouvelles coordonnées.",
  });
  return {
    subject: `Coordonnées modifiées — ${d.name}`,
    html,
    text: [line, "", ...rows, "", d.url].join("\n"),
  };
}

/** Prévient le parrain qu'un proche vient de s'inscrire avec son lien (ADR-076). */
export function newFilleulEmail(filleul: string) {
  const subject = `${business.name} — ${filleul} vient de s'inscrire avec votre lien`;
  const line = `${filleul} vient de s'inscrire avec votre lien de parrainage. Vous recevez 100 € une fois son vitrage remplacé chez ${business.name}.`;
  const html = emailLayout({
    preheader: line,
    eyebrow: "Parrainage",
    title: "Nouvelle inscription avec votre lien",
    body:
      paragraph(escapeHtml(line)) +
      `<div style="margin:22px 0 0">` +
      button(`${siteUrl()}/mon-suivi`, "Voir mes parrainages", "primary") +
      `</div>`,
    footerNote: "Vous recevez cet e-mail parce que vous avez créé un code de parrainage sur le site Express PB.",
  });
  const text = [line, "", `Vos parrainages : ${siteUrl()}/mon-suivi`].join("\n");
  return { subject, html, text };
}

/** Le code de connexion à l'administration (ADR-080). Aucun lien : un code seul. */
export function adminCodeEmail(code: string) {
  const digits = code.split("").join("&#8202;");
  const html = emailLayout({
    preheader: "Votre code de connexion à l'administration. Valable 10 minutes.",
    eyebrow: "Administration",
    title: "Votre code de connexion",
    body:
      `<p style="margin:18px 0 0;font-family:${FONT};font-size:34px;font-weight:800;letter-spacing:7px;color:${C.strong}">${digits}</p>` +
      paragraph(
        "Valable 10 minutes, une seule fois, et seulement dans le navigateur qui l'a demandé. Ne le communiquez à personne : Express PB ne vous le demandera jamais.",
        { top: 18 },
      ) +
      paragraph("Si vous n'avez rien demandé, ignorez cet e-mail : sans ce code, personne ne peut entrer.", {
        muted: true,
        top: 10,
      }),
    footerNote: "Code demandé depuis l'administration du site Express PB.",
  });
  return {
    subject: `${business.name} — votre code de connexion`,
    html,
    text: `Votre code de connexion : ${code}\nValable 10 minutes, une seule fois, dans le navigateur qui l'a demandé.\nNe le communiquez à personne.`,
  };
}

/** L'alerte envoyée à chaque connexion réussie. */
export function adminAlertEmail(when: string, device: string) {
  const line = `Une connexion à l'administration vient d'avoir lieu le ${when}.`;
  const help =
    "C'était vous : rien à faire. Sinon, changez tout de suite le mot de passe de cette boîte e-mail, puis ouvrez l'administration et touchez « Déconnecter tous les appareils ».";
  const html = emailLayout({
    preheader: line,
    eyebrow: "Sécurité",
    title: "Nouvelle connexion",
    body:
      paragraph(escapeHtml(line)) +
      paragraph(`Appareil : ${escapeHtml(device)}`, { muted: true, top: 10 }) +
      paragraph(escapeHtml(help), { top: 14 }),
    footerNote: "Alerte automatique de l'administration du site Express PB.",
  });
  return {
    subject: `${business.name} — nouvelle connexion à l'administration`,
    html,
    text: [line, `Appareil : ${device}`, "", help].join("\n"),
  };
}

/** Prévient le titulaire que des points viennent d'arriver sur sa carte. */
export function pointsEmail(balance: number, expiresAt?: string, added?: number) {
  const until = expiresAt
    ? ` À demander avant le ${new Date(expiresAt).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", year: "numeric" })}, sinon ces points sont perdus.`
    : "";
  /* `added` : un ajout fait à la main dans Express Gestion (ADR-104), et non un parrainage. */
  const why = added
    ? `Express PB vient d'ajouter ${added} point${added > 1 ? "s" : ""} sur votre carte de fidélité.`
    : "Un client que vous nous avez amené vient d'être validé.";
  const line = `${why} Votre carte affiche maintenant ${balance} points, soit ${balance * 10} €.${until}`;
  const html = emailLayout({
    preheader: line,
    eyebrow: "Carte de fidélité",
    title: "De nouveaux points sur votre carte",
    body:
      paragraph(escapeHtml(line)) +
      `<div style="margin:22px 0 0">` +
      button(`${siteUrl()}/mon-suivi`, "Voir ma carte", "primary") +
      `</div>`,
    footerNote: "Vous recevez cet e-mail parce que vous avez une carte de fidélité sur le site Express PB.",
  });
  return {
    subject: `${business.name} — de nouveaux points sur votre carte`,
    html,
    text: [line, "", `Votre carte : ${siteUrl()}/mon-suivi`].join("\n"),
  };
}

/**
 * L'alerte « demande oubliée » (ADR-104) : programmée à l'envoi de la demande,
 * annulée dès qu'Express PB la confirme, la fait ou l'annule. Si elle arrive,
 * c'est que personne n'a encore répondu.
 */
export function forgottenEmail(d: {
  name: string;
  phone: string;
  serviceLabel: string;
  vehicle: string;
  city?: string;
  createdAt: string;
  wanted: string;
  href: string;
}) {
  const received = new Date(d.createdAt).toLocaleString("fr-FR", {
    timeZone: "Europe/Paris",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
  const line = `${d.name} attend une réponse : sa demande est arrivée ${received}, et elle est toujours à confirmer.`;
  const tel = d.phone.replace(/[^\d+]/g, "");
  const html = emailLayout({
    preheader: line,
    eyebrow: "Express Gestion",
    title: "Une demande attend une réponse",
    body:
      paragraph(escapeHtml(line)) +
      infoRows([
        { label: "Intervention", html: escapeHtml(d.serviceLabel) },
        { label: "Véhicule", html: escapeHtml(d.vehicle) },
        ...(d.city ? [{ label: "Ville", html: escapeHtml(d.city) }] : []),
        { label: "Créneau souhaité", html: escapeHtml(d.wanted) },
        { label: "Téléphone", html: escapeHtml(d.phone) },
      ]) +
      `<div style="margin:22px 0 0">` +
      button(d.href, "Ouvrir le dossier", "primary") +
      (tel ? button(`tel:${tel}`, `Appeler ${d.name}`, "secondary") : "") +
      `</div>` +
      paragraph("Déjà traitée par téléphone ? Confirmez-la dans Express Gestion : le client reçoit sa confirmation, et cette alerte ne revient plus.", {
        muted: true,
        top: 16,
      }),
    footerNote: "Alerte automatique de Express Gestion, l'espace de gestion du site Express PB.",
  });
  return {
    subject: `${business.name} — demande sans réponse : ${d.name}`,
    html,
    text: [line, "", `${d.serviceLabel} · ${d.vehicle}`, d.city ?? "", `Créneau souhaité : ${d.wanted}`, `Téléphone : ${d.phone}`, "", `Le dossier : ${d.href}`].join("\n"),
  };
}

/** Prévient Express PB qu'un client demande sa récompense. */
export function rewardRequestEmail(d: {
  name?: string;
  email?: string;
  mode: string;
  amount: string;
  url: string;
  /** L'enseigne ou l'objet demandé. Le RIB ne passe jamais par un e-mail (ADR-085). */
  detail?: string;
  ribLast4?: string;
}) {
  const who = d.name ?? "Un client";
  const line = `${who} demande ${d.amount} de sa carte de fidélité : ${d.mode}.`;
  const precise = d.detail ?? (d.ribLast4 ? `RIB se terminant par ${d.ribLast4} : à afficher depuis la carte.` : "");
  const html = emailLayout({
    preheader: line,
    eyebrow: "Carte de fidélité",
    title: "Euros à remettre",
    body:
      paragraph(escapeHtml(line)) +
      (precise ? paragraph(escapeHtml(precise), { top: 10 }) : "") +
      (d.email ? paragraph(escapeHtml(d.email), { top: 10 }) : "") +
      `<div style="margin:22px 0 0">` +
      button(d.url, "Ouvrir la carte", "primary") +
      `</div>`,
    footerNote: "Une fois remise, marquez-la comme telle depuis la carte.",
  });
  return {
    subject: `Fidélité — ${who} demande ${d.amount}`,
    html,
    text: [line, precise, d.email ?? "", "", d.url].filter((l, i) => l || i === 3).join("\n"),
  };
}

/** Un RIB vient d'être enregistré : si ce n'est pas le client, il doit pouvoir réagir (ADR-085). */
export function ribSavedEmail(last4: string) {
  const line = `Un RIB se terminant par ${last4} vient d'être enregistré dans votre espace Express PB.`;
  const warn = "C'est bien vous : rien à faire. Sinon, appelez-nous tout de suite, avant tout versement.";
  const html = emailLayout({
    preheader: line,
    eyebrow: "Mon espace",
    title: "Votre RIB est enregistré",
    body:
      paragraph(escapeHtml(line)) +
      paragraph(escapeHtml(warn), { top: 10 }) +
      `<div style="margin:22px 0 0">` +
      button(`tel:${business.phone.tel}`, `Appeler le ${business.phone.display}`, "primary") +
      `</div>`,
    footerNote: "Vous recevez cet e-mail parce que vous avez un espace client sur le site Express PB.",
  });
  return {
    subject: `${business.name} — votre RIB est enregistré`,
    html,
    text: [line, warn, `${business.phone.display}`].join("\n"),
  };
}

/** Prévient le client que sa récompense est remise. */
export function rewardPaidEmail() {
  const line = "Vos euros de fidélité viennent de vous être remis. Merci pour vos recommandations.";
  const html = emailLayout({
    preheader: line,
    eyebrow: "Carte de fidélité",
    title: "Vos euros sont remis",
    body:
      paragraph(escapeHtml(line)) +
      `<div style="margin:22px 0 0">` +
      button(`${siteUrl()}/mon-suivi`, "Voir ma carte", "primary") +
      `</div>`,
    footerNote: "Vous recevez cet e-mail parce que vous avez une carte de fidélité sur le site Express PB.",
  });
  return {
    subject: `${business.name} — vos euros sont remis`,
    html,
    text: line,
  };
}

const STATUS_COPY = {
  confirmee: {
    subject: "votre rendez-vous est confirmé",
    title: "Votre rendez-vous est confirmé",
    body: "Nous avons fixé l'intervention avec vous. Vous retrouvez le détail dans votre suivi.",
  },
  realisee: {
    subject: "l'intervention est faite",
    title: "C'est fait, merci de votre confiance",
    body: "L'intervention est terminée. Dites-nous comment ça s'est passé, et indiquez dans votre espace comment recevoir vos avantages.",
  },
  annulee: {
    subject: "votre demande est annulée",
    title: "Votre demande est annulée",
    body: "Si c'est une erreur, appelez-nous : nous la reprenons tout de suite.",
  },
  "bonus-verse": {
    subject: "votre bonus est versé",
    title: "Votre bonus est versé",
    body: "Le versement de votre bonus vient d'être effectué.",
  },
  "parrainage-verse": {
    subject: "votre parrainage est versé",
    title: "Merci pour votre recommandation",
    body: "Votre parrainage vient de vous être versé.",
  },
} as const;

export type ClientNotice = keyof typeof STATUS_COPY;

/** `name` absent : le destinataire est un parrain, dont on n'a pas le nom. */
export function statusEmail(notice: ClientNotice, name?: string, reviewHref?: string, when?: string) {
  /* Le rendez-vous fixé dans Express Gestion (ADR-104) : le jour, et l'heure s'il y en a une. */
  const copy =
    notice === "confirmee" && when
      ? { ...STATUS_COPY.confirmee, body: `Nous avons fixé l'intervention avec vous ${when}. Vous retrouvez le détail dans votre suivi.` }
      : STATUS_COPY[notice];
  const subject = `${business.name} — ${copy.subject}`;
  const hello = name ? `Bonjour ${name},` : "Bonjour,";
  const body =
    paragraph(escapeHtml(hello)) +
    paragraph(escapeHtml(copy.body), { top: 10 }) +
    `<div style="margin:22px 0 0">` +
    (reviewHref ? button(reviewHref, "Donner mon avis", "primary") : "") +
    button(`${siteUrl()}/mon-suivi`, "Voir mon suivi", reviewHref ? "secondary" : "primary") +
    button(`tel:${business.phone.tel}`, `Appeler le ${business.phone.display}`, "secondary") +
    `</div>`;

  const html = emailLayout({
    preheader: copy.body,
    eyebrow: "Mon suivi",
    title: copy.title,
    body,
    footerNote: "Vous recevez cet e-mail parce que vous avez fait une demande sur le site Express PB.",
  });

  const text = [
    hello,
    "",
    copy.body,
    "",
    ...(reviewHref ? [`Donner mon avis : ${reviewHref}`] : []),
    `Votre suivi : ${siteUrl()}/mon-suivi`,
    `${business.phone.display} (appel et WhatsApp)`,
  ].join("\n");

  return { subject, html, text };
}
