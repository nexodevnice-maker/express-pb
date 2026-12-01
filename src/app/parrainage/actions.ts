"use server";

import { cookies, headers } from "next/headers";
import { Resend } from "resend";
import { z } from "zod";
import { activeOffers } from "@/data/offers";
import { codeEmail, newFilleulEmail } from "@/lib/email/suivi-emails";
import {
  accountOf,
  attachParrain,
  checkCode,
  getReferralCode,
  isStoreEnabled,
  issueCode,
  normalizeEmail,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  sessionToken,
} from "@/lib/suivi-store";

/**
 * Inscription avec un lien de parrainage (ADR-076) : un nom, une adresse, et le
 * code à 6 chiffres reçu à cette adresse. Le parrain n'est enregistré qu'après
 * ce code : sinon, n'importe qui pourrait inscrire l'adresse d'un autre et
 * toucher le parrainage à sa place.
 */

export type JoinState = {
  /** `ouvert` : inscrit et connecté, le navigateur ouvre l'espace (ADR-117). */
  step: "form" | "code" | "ouvert";
  name?: string;
  email?: string;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

const schema = z.object({
  website: z.string().max(0),
  name: z.string().trim().min(2, "Indiquez votre prénom et votre nom.").max(80, "80 caractères maximum."),
  email: z.email("Adresse e-mail invalide."),
});

const hits = new Map<string, number[]>();
function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > 6;
}

const UNAVAILABLE =
  "L'inscription n'est pas disponible pour le moment. Appelez-nous, nous vous répondons directement.";

export async function joinReferral(prev: JoinState, formData: FormData): Promise<JoinState> {
  const code = String(formData.get("referral") ?? "");
  if (
    !isStoreEnabled() ||
    !process.env.RESEND_API_KEY ||
    !activeOffers.some((o) => o.id === "parrainage")
  ) {
    return { ...prev, error: UNAVAILABLE };
  }

  const parsed = schema.safeParse({
    website: formData.get("website") ?? "",
    name: formData.get("name") ?? "",
    email: String(formData.get("email") ?? "").trim(),
  });
  if (!parsed.success) {
    return {
      step: "form",
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      error: "Quelques champs sont à corriger.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]>,
    };
  }
  const name = parsed.data.name;
  const email = normalizeEmail(parsed.data.email);
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnu";

  try {
    /* L'espace auquel mène l'adresse : elle a pu changer (ADR-092). */
    const owner = await accountOf(email);
    const referral = await getReferralCode(code);
    if (!referral) return { step: "form", error: "Ce lien de parrainage n'est plus valable." };
    if (owner === referral.owner) {
      return {
        step: "form",
        name,
        email,
        error: "C'est votre propre lien : envoyez-le à un proche pour le parrainer.",
      };
    }

    /* Étape 2 : le code reçu par e-mail. */
    if (formData.get("intent") === "verifier") {
      const raw = String(formData.get("code") ?? "").replace(/\D/g, "");
      const back: JoinState = { step: "code", name, email, message: prev.message };
      if (raw.length !== 6) return { ...back, error: "Le code compte 6 chiffres." };
      if (rateLimited(`verif:${ip}`)) {
        return { ...back, error: "Trop d'essais. Réessayez dans quelques minutes." };
      }
      const result = await checkCode(owner, raw);
      if (result === "faux") return { ...back, error: "Ce code n'est pas le bon. Vérifiez-le et réessayez." };
      if (result !== "ok") {
        return { step: "form", name, email, error: "Ce code n'est plus valable. Demandez-en un nouveau." };
      }

      const attached = await attachParrain(owner, email, name, code, referral);
      if (attached) {
        const mail = newFilleulEmail(name);
        await new Resend(process.env.RESEND_API_KEY).emails
          .send({
            from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
            to: referral.email,
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
          })
          .catch((err) => console.error("[parrainage] Parrain non prévenu :", err));
      }
      (await cookies()).set(SESSION_COOKIE, sessionToken(owner), {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_TTL_MS / 1000,
      });
    } else {
      /* Étape 1 : on envoie le code. */
      if (rateLimited(`code:${ip}`)) {
        return { step: "form", name, email, error: "Trop de demandes. Réessayez dans quelques minutes." };
      }
      const issued = await issueCode(owner);
      if ("retry" in issued) {
        return {
          step: "code",
          name,
          email,
          message: `Un code vous a déjà été envoyé. Vous pourrez en demander un nouveau dans ${Math.ceil(issued.retry / 1000)} s.`,
        };
      }
      const mail = codeEmail(issued.code);
      const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
        to: email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      });
      if (error) throw new Error(error.message);
      return {
        step: "code",
        name,
        email,
        message: "Dernière étape : entrez le code à 6 chiffres que vous venez de recevoir par e-mail.",
      };
    }
  } catch (err) {
    console.error("[parrainage] Inscription impossible :", err);
    return { step: "form", name, email, error: UNAVAILABLE };
  }
  /* Plus de redirection côté serveur : elle ouvrait l'espace sans recharger
     la page, et l'écran fissuré ne pouvait pas jouer (ADR-117). Le
     formulaire ouvre l'espace lui-même. */
  return { step: "ouvert", name, email };
}
