"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { Resend } from "resend";
import { z } from "zod";
import { activePayoutModes } from "@/data/payouts";
import { loyalty, loyaltyEnabled, loyaltyEuros } from "@/data/offers";
import {
  codeEmail,
  contactChangedEmail,
  emailChangeCodeEmail,
  emailChangedEmail,
  rewardRequestEmail,
  ribSavedEmail,
} from "@/lib/email/suivi-emails";
import { siteUrl } from "@/lib/email/layout";
import { isValidIban, normalizeIban } from "@/lib/iban";
import { runStaffAction } from "@/lib/staff-actions";
import {
  accountOf,
  adminUrl,
  cardToken,
  changeEmail,
  checkCode,
  checkEmailChange,
  contactOf,
  ensureReferralCode,
  getProfil,
  getReception,
  hasAccount,
  isStoreEnabled,
  issueCode,
  issueEmailChange,
  listDemandes,
  listFilleuls,
  markReview,
  normalizeEmail,
  readSession,
  receptionReady,
  removeRib,
  requestReward,
  saveReception,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  sessionToken,
  updateProfil,
  verifyStaff,
} from "@/lib/suivi-store";

/**
 * « Mon suivi » — actions serveur (ADR-068).
 *
 * Connexion sans mot de passe : un code à 6 chiffres envoyé par e-mail.
 * Garde-fous :
 *  - **même réponse** que l'adresse ait servi ou non : on ne peut pas
 *    sonder le site pour savoir qui est client ;
 *  - un code n'est envoyé **que** si l'adresse a au moins une demande —
 *    le site ne sert pas à envoyer des e-mails à n'importe qui ;
 *  - un code toutes les 60 s par adresse, 6 demandes de code par 10 min par
 *    connexion ;
 *  - 10 minutes de validité, 5 essais, puis il faut en redemander un.
 */

export type LoginState = {
  /** `ouvert` : connecté, le navigateur ouvre l'espace (ADR-113). */
  step: "email" | "code" | "ouvert";
  email?: string;
  message?: string;
  error?: string;
};

const emailSchema = z.email("Adresse e-mail invalide.");
const codeSchema = z.string().regex(/^\d{6}$/, "Le code compte 6 chiffres.");

/* Limite de débit en mémoire du process, comme pour les demandes. */
const hits = new Map<string, number[]>();
function rateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnu";
}

const UNAVAILABLE =
  "Le suivi en ligne n'est pas disponible pour le moment. Appelez-nous, nous vous répondons directement.";

/**
 * Une seule action pour les deux étapes : le bouton pressé dit laquelle
 * (`intent`). Un seul état côté client, donc pas d'étape fantôme quand on
 * redemande un code après une erreur.
 */
export async function login(
  prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  return formData.get("intent") === "verifier"
    ? verifyCode(prev, formData)
    : requestCode(prev, formData);
}

async function requestCode(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!isStoreEnabled() || !process.env.RESEND_API_KEY) {
    return { step: "email", error: UNAVAILABLE };
  }
  const parsed = emailSchema.safeParse(String(formData.get("email") ?? "").trim());
  if (!parsed.success) {
    return { step: "email", error: "Adresse e-mail invalide." };
  }
  const email = normalizeEmail(parsed.data);

  if (rateLimited(`code:${await clientIp()}`, 6, 10 * 60 * 1000)) {
    return {
      step: "email",
      email,
      error: "Trop de demandes de code. Réessayez dans quelques minutes.",
    };
  }

  const sent: LoginState = {
    step: "code",
    email,
    message:
      "Si cette adresse a servi à une demande, vous venez de recevoir un code à 6 chiffres. Pensez à regarder dans les courriers indésirables.",
  };

  try {
    /* Une adresse remplacée mène à un espace vide (ADR-092) : pas de code. */
    const owner = await accountOf(email);
    if (!(await hasAccount(owner))) return sent;

    const issued = await issueCode(owner);
    if ("retry" in issued) {
      return {
        ...sent,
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
  } catch (err) {
    console.error("[suivi] Code non envoyé :", err);
    return { step: "email", email, error: UNAVAILABLE };
  }
  return sent;
}

async function verifyCode(
  prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const raw = String(formData.get("code") ?? "").replace(/\D/g, "");
  /* On garde le message d'envoi affiché au-dessus du champ. */
  const back: LoginState = { step: "code", email, message: prev.message };

  if (!emailSchema.safeParse(email).success) {
    return { step: "email", error: "Recommencez en indiquant votre adresse." };
  }
  if (!codeSchema.safeParse(raw).success) {
    return { ...back, error: "Le code compte 6 chiffres." };
  }
  if (rateLimited(`verif:${await clientIp()}`, 20, 10 * 60 * 1000)) {
    return { ...back, error: "Trop d'essais. Réessayez dans quelques minutes." };
  }

  let owner = "";
  let result;
  try {
    owner = await accountOf(email);
    result = await checkCode(owner, raw);
  } catch (err) {
    console.error("[suivi] Vérification impossible :", err);
    return { ...back, error: UNAVAILABLE };
  }

  if (result === "faux") return { ...back, error: "Ce code n'est pas le bon. Vérifiez-le et réessayez." };
  if (result === "expire") {
    return { step: "email", email, error: "Ce code n'est plus valable. Demandez-en un nouveau." };
  }
  if (result === "bloque") {
    return { step: "email", email, error: "Trop d'essais avec ce code. Demandez-en un nouveau." };
  }

  (await cookies()).set(SESSION_COOKIE, sessionToken(owner), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  /* Plus de redirection côté serveur : elle ouvrait l'espace sans recharger la
     page, et l'intro de l'espace ne pouvait pas jouer (ADR-113). Le
     formulaire ouvre l'espace lui-même. */
  return { step: "ouvert", email };
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/mon-suivi");
}

export type ReceptionState = { error?: string; fieldErrors?: Record<string, string> };

const ESPACE = "/mon-suivi/espace";

/**
 * Le client dit comment recevoir ses gains (ADR-085). Rien du RIB ne repart vers le
 * navigateur, et un RIB enregistré le prévient par e-mail : une session volée ne
 * pourrait pas détourner un virement en silence.
 */
export async function saveReceptionAction(
  _prev: ReceptionState,
  formData: FormData,
): Promise<ReceptionState> {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!owner) redirect("/mon-suivi");

  const mode = String(formData.get("mode") ?? "");
  if (!activePayoutModes.some((m) => m.id === mode)) {
    return { fieldErrors: { mode: "Choisissez comment recevoir vos gains." } };
  }
  const carte = String(formData.get("carte") ?? "").trim();
  const objet = String(formData.get("objet") ?? "").trim();
  const iban = normalizeIban(String(formData.get("iban") ?? ""));
  const holder = String(formData.get("holder") ?? "").trim();
  const fieldErrors: Record<string, string> = {};
  let saved = null;
  try {
    saved = await getReception(owner);
  } catch (err) {
    console.error("[suivi] Réception illisible :", err);
    return { error: "Votre choix n'a pas pu être enregistré. Réessayez, ou appelez-nous." };
  }

  if (mode === "virement" && (iban || holder || !saved?.ribLast4)) {
    if (holder.length < 2 || holder.length > 80) fieldErrors.holder = "Indiquez le nom du titulaire du compte.";
    if (!isValidIban(iban)) fieldErrors.iban = "Cet IBAN n'est pas valide. Vérifiez-le sur votre RIB.";
  }
  if (mode === "cheque-cadeau" && (carte.length < 2 || carte.length > 60)) {
    fieldErrors.carte = "Indiquez l'enseigne de la carte cadeau souhaitée.";
  }
  if (mode === "objet" && (objet.length < 3 || objet.length > 200)) {
    fieldErrors.objet = "Décrivez l'objet que vous voulez.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  /* Seul un nouveau RIB est limité : changer d'avis sur le mode n'a rien de suspect. */
  if (mode === "virement" && iban && rateLimited(`rib:${owner}`, 8, 10 * 60 * 1000)) {
    return { error: "Trop d'essais. Réessayez dans quelques minutes, ou appelez-nous." };
  }

  try {
    const result = await saveReception(owner, {
      mode,
      carte: mode === "cheque-cadeau" ? carte : undefined,
      objet: mode === "objet" ? objet : undefined,
      iban: mode === "virement" && iban ? iban : undefined,
      holder: mode === "virement" && iban ? holder : undefined,
    });
    if (result.ribChanged && result.last4 && process.env.RESEND_API_KEY) {
      const { email } = await contactOf(owner);
      if (email) {
        const mail = ribSavedEmail(result.last4);
        await new Resend(process.env.RESEND_API_KEY).emails
          .send({
            from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
            to: email,
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
          })
          .catch((err) => console.error("[suivi] Alerte RIB non envoyée :", err));
      }
    }
  } catch (err) {
    unstable_rethrow(err);
    console.error("[suivi] Réception non enregistrée :", err);
    return { error: "Votre choix n'a pas pu être enregistré. Réessayez, ou appelez-nous." };
  }
  revalidatePath(ESPACE, "layout");
  redirect(`${ESPACE}/gains?reception=ok#reception`);
}

/** Le client retire son RIB, quand il veut. */
export async function removeRibAction() {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!owner) redirect("/mon-suivi");
  try {
    await removeRib(owner);
  } catch (err) {
    console.error("[suivi] RIB non retiré :", err);
    redirect(`${ESPACE}/gains?reception=erreur#reception`);
  }
  revalidatePath(ESPACE, "layout");
  redirect(`${ESPACE}/gains?reception=retire#reception`);
}

/** Le client préfère ne pas donner son avis : on ne le lui redemande pas (ADR-085). */
export async function dismissReviewAction(formData: FormData) {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!owner) redirect("/mon-suivi");
  try {
    await markReview(owner, String(formData.get("id") ?? ""), "dismissedAt");
  } catch (err) {
    console.error("[suivi] Avis non reporté :", err);
  }
  revalidatePath(ESPACE, "layout");
  redirect(ESPACE);
}

/** Le client demande sa récompense de fidélité : Express PB est prévenu (ADR-077). */
export async function requestLoyaltyReward() {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!owner) redirect("/mon-suivi");
  let flash = "ok";
  try {
    const reception = await getReception(owner);
    if (!receptionReady(reception)) redirect(`${ESPACE}/gains?fidelite=reception#reception`);
    const reward = loyaltyEnabled ? await requestReward(owner, reception) : null;
    if (!reward) {
      flash = "erreur";
    } else if (process.env.RESEND_API_KEY && process.env.LEAD_EMAIL_TO) {
      const contact = await contactOf(owner);
      const mail = rewardRequestEmail({
        ...contact,
        mode: loyalty.rewardModes.find((m) => m.id === reward.mode)?.label ?? reward.mode,
        amount: loyaltyEuros(reward.points),
        url: adminUrl(cardToken(owner)),
        detail: reward.detail,
        ribLast4: reward.ribLast4,
      });
      const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
        to: process.env.LEAD_EMAIL_TO,
        replyTo: contact.email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      });
      /* La demande est enregistrée et visible sur la carte : l'échec de l'e-mail
         se voit dans les journaux, le client n'a pas à la refaire. */
      if (error) console.error("[fidelite] Express PB non prévenu :", error);
    }
  } catch (err) {
    unstable_rethrow(err);
    console.error("[fidelite] Récompense non enregistrée :", err);
    flash = "erreur";
  }
  revalidatePath(ESPACE, "layout");
  redirect(`${ESPACE}/gains?fidelite=${flash}#fidelite`);
}

/**
 * Le client crée son code de parrainage (ADR-076). L'adresse vient de ce que
 * le site connaît déjà de lui : la session ne porte qu'une empreinte.
 */
export async function createReferralCode(formData: FormData) {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!owner) redirect("/mon-suivi");
  const typedName = String(formData.get("name") ?? "").trim().slice(0, 80);
  try {
    const [profil, demandes, filleuls] = await Promise.all([
      getProfil(owner),
      listDemandes(owner),
      listFilleuls(owner),
    ]);
    const email =
      profil?.email ??
      demandes.find((d) => d.email)?.email ??
      filleuls.find((f) => f.referrer?.email)?.referrer?.email;
    const name = profil?.name || demandes[0]?.name || typedName;
    if (!email || name.length < 2) redirect(`${ESPACE}/parrainer?parrainage=nom`);
    await ensureReferralCode(owner, email, name);
  } catch (err) {
    unstable_rethrow(err);
    console.error("[suivi] Code de parrainage non créé :", err);
    redirect(`${ESPACE}/parrainer?parrainage=erreur`);
  }
  revalidatePath(ESPACE, "layout");
  redirect(`${ESPACE}/parrainer`);
}

/* ── Le profil (ADR-092) ─────────────────────────────────────────────────── */

export type ProfilState = { error?: string; fieldErrors?: Record<string, string> };

/* Les mêmes règles que la demande d'intervention (`rendez-vous/actions.ts`). */
const profilSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre prénom et votre nom.").max(80, "80 caractères maximum."),
  phone: z
    .string()
    .trim()
    .regex(
      /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/,
      "Numéro de téléphone français attendu (ex. 06 00 00 00 00).",
    ),
  address: z
    .string()
    .trim()
    .min(5, "Indiquez votre adresse, avec la ville.")
    .max(160, "160 caractères maximum."),
});

const PROFIL_ERROR = "Vos coordonnées n'ont pas pu être enregistrées. Réessayez, ou appelez-nous.";

/**
 * Le client corrige son nom, son téléphone ou son adresse. Ses demandes en cours
 * suivent, et Express PB est prévenu : il ne doit pas appeler l'ancien numéro ni aller
 * à l'ancienne adresse.
 */
export async function saveProfilAction(_prev: ProfilState, formData: FormData): Promise<ProfilState> {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!owner) redirect("/mon-suivi");

  const parsed = profilSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    address: String(formData.get("address") ?? ""),
  });
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error).fieldErrors;
    return {
      fieldErrors: Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0] ?? ""])),
    };
  }
  if (rateLimited(`profil:${owner}`, 10, 10 * 60 * 1000)) {
    return { error: "Trop d'essais. Réessayez dans quelques minutes, ou appelez-nous." };
  }

  const input = parsed.data;
  try {
    const { changed, email } = await updateProfil(owner, input);
    const before = changed[0];
    if (before && process.env.RESEND_API_KEY && process.env.LEAD_EMAIL_TO) {
      const changes = (
        [
          ["Nom", before.name, input.name],
          ["Téléphone", before.phone, input.phone],
          ["Adresse", before.address, input.address],
        ] as const
      )
        .filter(([, was, now]) => was !== now)
        .map(([label, was, now]) => ({ label, before: was, after: now }));
      const mail = contactChangedEmail({
        name: input.name,
        dossiers: changed.map((d) => d.id.slice(-8).toUpperCase()),
        changes,
        url: `${siteUrl()}/administration/sso/dossier?o=${encodeURIComponent(owner)}&d=${before.id}`,
      });
      /* Les demandes affichent déjà les nouvelles coordonnées : un e-mail en échec se
         voit dans les journaux, le client n'a pas à recommencer. */
      const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
        to: process.env.LEAD_EMAIL_TO,
        replyTo: email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      });
      if (error) console.error("[suivi] Express PB non prévenu du changement :", error);
    }
  } catch (err) {
    unstable_rethrow(err);
    console.error("[suivi] Profil non enregistré :", err);
    return { error: PROFIL_ERROR };
  }
  revalidatePath(ESPACE, "layout");
  redirect(`${ESPACE}/compte?profil=ok`);
}

export type EmailChangeState = {
  step: "email" | "code";
  email?: string;
  message?: string;
  error?: string;
};

const EMAIL_UNAVAILABLE =
  "Le changement d'adresse n'est pas disponible pour le moment. Appelez-nous, nous le faisons avec vous.";

/**
 * Changer l'adresse de connexion (ADR-092), en deux temps comme la connexion : la
 * nouvelle adresse, puis le code reçu **à cette adresse**. Rien ne change avant. Une
 * fois fait, l'ancienne adresse est prévenue et n'ouvre plus l'espace.
 */
export async function changeEmailAction(
  prev: EmailChangeState,
  formData: FormData,
): Promise<EmailChangeState> {
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!owner) redirect("/mon-suivi");
  if (!isStoreEnabled() || !process.env.RESEND_API_KEY) {
    return { step: "email", error: EMAIL_UNAVAILABLE };
  }
  return formData.get("intent") === "verifier"
    ? confirmEmailChange(owner, prev, formData)
    : sendEmailChangeCode(owner, prev, formData);
}

async function sendEmailChangeCode(
  owner: string,
  prev: EmailChangeState,
  formData: FormData,
): Promise<EmailChangeState> {
  const typed = String(formData.get("email") ?? "").trim();
  const parsed = emailSchema.safeParse(typed);
  if (!parsed.success) return { step: "email", email: typed, error: "Adresse e-mail invalide." };
  const email = normalizeEmail(parsed.data);

  if (
    rateLimited(`changement:${owner}`, 5, 10 * 60 * 1000) ||
    rateLimited(`code:${await clientIp()}`, 6, 10 * 60 * 1000)
  ) {
    return { step: "email", email, error: "Trop de demandes de code. Réessayez dans quelques minutes." };
  }

  try {
    const current = (await contactOf(owner)).email;
    if (current && normalizeEmail(current) === email) {
      return { step: "email", email, error: "C'est déjà l'adresse de votre espace." };
    }
    const issued = await issueEmailChange(owner, email);
    if ("retry" in issued) {
      const wait = `Vous pourrez demander un nouveau code dans ${Math.ceil(issued.retry / 1000)} s.`;
      /* Le code en cours est peut-être parti vers une autre adresse : on ne dit « envoyé »
         que pour celle qui l'a reçu. */
      return prev.step === "code" && prev.email === email
        ? { step: "code", email, message: `Un code vous a déjà été envoyé. ${wait}` }
        : { step: "email", email, error: `Un code vient d'être envoyé. ${wait}` };
    }
    const mail = emailChangeCodeEmail(issued.code);
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
      to: email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("[suivi] Code de changement non envoyé :", err);
    return { step: "email", email, error: EMAIL_UNAVAILABLE };
  }
  return {
    step: "code",
    email,
    message: "Nous venons de vous envoyer un code à 6 chiffres à cette adresse. Pensez à regarder dans les courriers indésirables.",
  };
}

async function confirmEmailChange(
  owner: string,
  prev: EmailChangeState,
  formData: FormData,
): Promise<EmailChangeState> {
  const raw = String(formData.get("code") ?? "").replace(/\D/g, "");
  const back: EmailChangeState = { step: "code", email: prev.email, message: prev.message };
  if (!codeSchema.safeParse(raw).success) return { ...back, error: "Le code compte 6 chiffres." };
  if (rateLimited(`verif:${await clientIp()}`, 20, 10 * 60 * 1000)) {
    return { ...back, error: "Trop d'essais. Réessayez dans quelques minutes." };
  }

  let previous: string | undefined;
  let email = "";
  try {
    const check = await checkEmailChange(owner, raw);
    if (check.result === "faux") return { ...back, error: "Ce code n'est pas le bon. Vérifiez-le et réessayez." };
    if (check.result !== "ok") {
      return {
        step: "email",
        email: prev.email,
        error:
          check.result === "bloque"
            ? "Trop d'essais avec ce code. Demandez-en un nouveau."
            : "Ce code n'est plus valable. Demandez-en un nouveau.",
      };
    }
    /* C'est l'adresse enregistrée avec le code qui compte, pas celle du formulaire. */
    email = check.email;
    const done = await changeEmail(owner, email);
    if (done === "pris") {
      return {
        step: "email",
        email,
        error: "Cette adresse a déjà son propre espace Express PB. Connectez-vous avec elle, ou appelez-nous pour regrouper vos dossiers.",
      };
    }
    previous = done.previous;
  } catch (err) {
    unstable_rethrow(err);
    console.error("[suivi] Adresse non changée :", err);
    return { ...back, error: EMAIL_UNAVAILABLE };
  }

  if (previous) {
    const mail = emailChangedEmail(email);
    await new Resend(process.env.RESEND_API_KEY).emails
      .send({
        from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
        to: previous,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      })
      .catch((err) => console.error("[suivi] Ancienne adresse non prévenue :", err));
  }
  revalidatePath(ESPACE, "layout");
  redirect(`${ESPACE}/compte?email=ok`);
}

/**
 * Action d'Express PB depuis l'e-mail d'une demande. La signature est
 * revérifiée ici : la page de confirmation n'est qu'un affichage.
 */
export async function confirmStaffAction(formData: FormData) {
  const owner = String(formData.get("c") ?? "");
  const id = String(formData.get("id") ?? "");
  const action = String(formData.get("action") ?? "");
  const sig = String(formData.get("sig") ?? "");

  if (!verifyStaff(owner, id, action, sig)) {
    redirect("/mon-suivi/statut?fait=invalide");
  }

  let notified = false;
  let already = false;
  let points = "";
  try {
    const result = await runStaffAction(owner, id, action);
    if (!result) redirect("/mon-suivi/statut?fait=introuvable");
    already = result.already;
    notified = result.notified;
    points = result.points ?? "";
  } catch (err) {
    /* La redirection « introuvable » ci-dessus est une exception de Next :
       elle doit passer. */
    unstable_rethrow(err);
    console.error("[suivi] Action impossible :", err);
    redirect("/mon-suivi/statut?fait=erreur");
  }
  const prevenu = already ? "deja" : notified ? "1" : "0";
  redirect(`/mon-suivi/statut?fait=${action}&prevenu=${prevenu}${points ? `&points=${points}` : ""}`);
}
