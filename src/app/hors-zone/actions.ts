"use server";

import { Resend } from "resend";
import { z } from "zod";
import { business } from "@/config/business";
import {
  C,
  emailLayout,
  escapeHtml,
  infoRows,
  multiline,
  panel,
  paragraph,
  parisNow,
} from "@/lib/email/layout";

/**
 * Demande hors zone (ADR-074) : la ville n'est pas dans la liste d'Express PB,
 * le client demande à être dépanné par un sous-traitant. Envoyée à Express PB par
 * e-mail, qui la confie à son partenaire. Rien n'est enregistré sur le site.
 */

export type OutOfAreaState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

const schema = z.object({
  website: z.string().max(0, "Requête rejetée."),
  city: z.string().trim().min(2, "Indiquez votre ville.").max(80, "80 caractères maximum."),
  name: z.string().trim().min(2, "Indiquez votre nom.").max(80, "80 caractères maximum."),
  phone: z
    .string()
    .trim()
    .regex(
      /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/,
      "Numéro de téléphone français attendu (ex. 06 00 00 00 00).",
    ),
  email: z.string().trim().min(1, "Indiquez votre adresse e-mail.").pipe(z.email("Adresse e-mail invalide.")),
  need: z.string().trim().min(3, "Dites-nous ce qu'il s'est passé.").max(1000, "1000 caractères maximum."),
  consent: z.literal("on", {
    message: "Votre accord est nécessaire pour transmettre votre demande à un partenaire.",
  }),
});

/* Limite de débit en mémoire du process, comme pour les autres formulaires. */
const hits = new Map<string, number[]>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > 5;
}

const FAILED =
  "L'envoi a échoué. Appelez-nous, nous vous répondons directement.";

export async function submitOutOfArea(
  _prev: OutOfAreaState,
  formData: FormData,
): Promise<OutOfAreaState> {
  if (!process.env.RESEND_API_KEY || !process.env.LEAD_EMAIL_TO) {
    return {
      status: "error",
      message:
        "L'envoi n'est pas encore configuré : votre demande n'a pas été transmise. Appelez-nous directement.",
    };
  }

  const parsed = schema.safeParse({
    website: formData.get("website") ?? "",
    city: formData.get("city") ?? "",
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    need: formData.get("need") ?? "",
    consent: formData.get("consent") ?? "",
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Quelques champs sont à corriger.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]>,
    };
  }
  const d = parsed.data;

  if (rateLimited(d.phone)) {
    return {
      status: "error",
      message: "Plusieurs demandes ont déjà été envoyées depuis ce numéro. Appelez-nous directement.",
    };
  }

  const rows = [
    { label: "Ville", html: escapeHtml(d.city) },
    {
      label: "Téléphone",
      html: `<a href="tel:${escapeHtml(d.phone.replace(/[^\d+]/g, ""))}" style="color:${C.accent};text-decoration:none">${escapeHtml(d.phone)}</a>`,
    },
    { label: "E-mail", html: escapeHtml(d.email) },
  ];
  const html = emailLayout({
    preheader: `${d.name} · ${d.city} : à confier à un partenaire.`,
    eyebrow: "Hors zone : à confier à un partenaire",
    title: `${d.name}, à ${d.city}`,
    body:
      paragraph(
        `Cette ville n'est pas dans la liste de ${escapeHtml(business.name)}. Le client accepte que sa demande soit transmise à un partenaire.`,
      ) +
      `<div style="margin:12px 0 0">${infoRows(rows)}</div>` +
      panel(multiline(d.need)),
    footerNote: `Demande envoyée depuis le site Express PB le ${parisNow()}.`,
  });
  const text = [
    "Hors zone : à confier à un partenaire",
    "",
    `Nom : ${d.name}`,
    `Ville : ${d.city}`,
    `Téléphone : ${d.phone}`,
    `E-mail : ${d.email}`,
    "",
    d.need,
  ].join("\n");

  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
      to: process.env.LEAD_EMAIL_TO,
      replyTo: d.email,
      subject: `Hors zone — ${d.name} (${d.city})`,
      html,
      text,
    });
    if (error) {
      console.error("[hors-zone] Resend :", error);
      return { status: "error", message: FAILED };
    }
  } catch (err) {
    console.error("[hors-zone] Exception :", err);
    return { status: "error", message: FAILED };
  }
  return { status: "success" };
}
