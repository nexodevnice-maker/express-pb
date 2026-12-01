"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { Resend } from "resend";
import { INSURANCE_ORDER, PART_ORDER, POINT_REASONS } from "@/data/admin";
import { appointmentPhrase, isDay, isTime } from "@/lib/admin-time";
import { adminAlertEmail, adminCodeEmail, pointsEmail, rewardPaidEmail, statusEmail } from "@/lib/email/suivi-emails";
import { creditAndNotify } from "@/lib/loyalty-credit";
import { runStaffAction } from "@/lib/staff-actions";
import { business } from "@/config/business";
import {
  ADMIN_CHALLENGE_COOKIE,
  ADMIN_CODE_TTL_MS,
  ADMIN_COOKIE,
  ADMIN_SESSION_MS,
  ADMIN_APP_SESSION_MS,
  adminSessionToken,
  attachParrainToDemande,
  checkAdminCode,
  contactOf,
  hasAccount,
  isAdminEmail,
  isStoreEnabled,
  issueAdminCode,
  listCredits,
  listRewards,
  loyaltyBalance,
  markRewardPaid,
  ownerFromCard,
  readAdminSession,
  revealRib,
  revokeAdminSessions,
  settleRib,
  adjustPoints,
  undoCredit,
  updateDemande,
  type InsuranceState,
  type PartState,
  type StaffAction,
} from "@/lib/suivi-store";

/**
 * Les actions du panel d'administration (ADR-079, ADR-080). Connexion par un code
 * à usage unique, envoyé uniquement à l'adresse autorisée. Chaque action revérifie
 * la session : la page n'est qu'un affichage.
 */

const HOME = "/administration/sso";

export type LoginState = { step: "start" | "code"; email?: string; message?: string; error?: string };

/* Une première barrière par connexion, avant le magasin. Le blocage qui compte
   vraiment est dans `checkAdminCode` : il vaut pour tous les serveurs. */
const hits = new Map<string, number[]>();
function rateLimited(key: string, max: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

/** Revenir où l'on était, jamais ailleurs que dans le panel. */
function back(raw: FormDataEntryValue | null, extra: Record<string, string> = {}): string {
  const given = typeof raw === "string" && /^\/administration\/sso(\/[a-z]+)?(\?|$)/.test(raw) ? raw : HOME;
  const url = new URL(given, "https://express-pb.vercel.app");
  const params = new URLSearchParams();
  for (const key of ["c", "o", "d", "statut", "jour", "semaine"]) {
    const value = url.searchParams.get(key);
    if (value) params.set(key, value);
  }
  for (const [key, value] of Object.entries(extra)) params.set(key, value);
  const query = params.toString();
  return `${url.pathname}${query ? `?${query}` : ""}`;
}

/** Revient sur la page avec des données à jour, compteurs de la navigation compris. */
function finish(formData: FormData, extra: Record<string, string> = {}): never {
  revalidatePath(HOME, "layout");
  redirect(back(formData.get("retour"), extra));
}

const COOKIE_BASE = { httpOnly: true, secure: true, path: "/" } as const;

async function sendAdminMail(mail: { subject: string; html: string; text: string }) {
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
    to: business.adminEmail,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });
  if (error) throw new Error(error.message);
}

/** Déconnecte cet appareil seulement : les autres restent connectés. */
export async function logoutAdmin() {
  (await cookies()).delete(ADMIN_COOKIE);
  revalidatePath(HOME, "layout");
  redirect(HOME);
}

/** Déconnecte tous les appareils, en cas de doute. */
export async function logoutEverywhere() {
  await revokeAdminSessions().catch((err) => console.error("[admin] Révocation impossible :", err));
  (await cookies()).delete(ADMIN_COOKIE);
  revalidatePath(HOME, "layout");
  redirect(HOME);
}

export async function adminLogin(prev: LoginState, formData: FormData): Promise<LoginState> {
  const unavailable = "Connexion indisponible pour le moment.";
  if (!isStoreEnabled() || !process.env.RESEND_API_KEY) {
    return { step: "start", error: unavailable };
  }
  const head = await headers();
  const ip = head.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnu";
  const jar = await cookies();
  const blocked = "Trop d'essais. Réessayez dans une heure.";

  if (formData.get("intent") === "verifier") {
    const raw = String(formData.get("code") ?? "").replace(/\D/g, "");
    const again: LoginState = { step: "code", email: prev.email, message: prev.message };
    if (raw.length !== 8) return { ...again, error: "Le code compte 8 chiffres." };
    if (rateLimited(`admin-verif:${ip}`, 10)) return { ...again, error: blocked };
    let result;
    try {
      result = await checkAdminCode(raw, jar.get(ADMIN_CHALLENGE_COOKIE)?.value);
    } catch (err) {
      console.error("[admin] Vérification impossible :", err);
      return { ...again, error: unavailable };
    }
    if (result === "bloque") return { step: "start", error: blocked };
    if (result !== "ok") return { ...again, error: "Code incorrect ou expiré." };

    jar.delete(ADMIN_CHALLENGE_COOKIE);
    /* 30 jours depuis l'appli posée sur l'écran d'accueil, 24 h ailleurs (ADR-102).
       « Déconnecter partout » reste le recours en cas de perte du téléphone. */
    const duration = formData.get("appli") === "1" ? ADMIN_APP_SESSION_MS : ADMIN_SESSION_MS;
    jar.set(ADMIN_COOKIE, await adminSessionToken(Date.now(), duration), {
      ...COOKIE_BASE,
      sameSite: "lax",
      maxAge: duration / 1000,
    });
    const when = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris", dateStyle: "long", timeStyle: "short" });
    await sendAdminMail(adminAlertEmail(when, (head.get("user-agent") ?? "inconnu").slice(0, 160))).catch((err) =>
      console.error("[admin] Alerte non envoyée :", err),
    );
    finish(formData);
  }

  const email = String(formData.get("email") ?? prev.email ?? "").trim();
  if (!email.includes("@")) return { step: "start", email, error: "Indiquez votre adresse e-mail." };
  if (rateLimited(`admin-code:${ip}`, 4)) return { step: "start", email, error: blocked };

  /* Même réponse que l'adresse soit la bonne ou non : la page ne la révèle pas. */
  const sent: LoginState = {
    step: "code",
    email,
    message:
      "Si cette adresse est autorisée, un code à 8 chiffres vient de lui être envoyé. Il est valable 10 minutes, dans ce navigateur. Regardez aussi les courriers indésirables.",
  };
  if (!isAdminEmail(email)) return sent;

  try {
    const issued = await issueAdminCode();
    if ("locked" in issued) return { step: "start", email, error: blocked };
    if ("retry" in issued) {
      return { ...sent, message: `Un code a déjà été envoyé. Nouvel envoi possible dans ${Math.ceil(issued.retry / 1000)} s.` };
    }
    await sendAdminMail(adminCodeEmail(issued.code));
    jar.set(ADMIN_CHALLENGE_COOKIE, issued.challenge, {
      ...COOKIE_BASE,
      sameSite: "strict",
      maxAge: ADMIN_CODE_TTL_MS / 1000,
    });
  } catch (err) {
    console.error("[admin] Code non envoyé :", err);
    return { step: "start", email, error: unavailable };
  }
  return sent;
}

async function guard() {
  if (!(await readAdminSession((await cookies()).get(ADMIN_COOKIE)?.value))) redirect(HOME);
}

const DEMANDE_ACTIONS: StaffAction[] = ["confirmee", "realisee", "annulee", "bonus-verse"];

/** Confirmer, intervention faite, bonus versé, annuler. */
export async function demandeAction(formData: FormData) {
  await guard();
  const action = String(formData.get("action") ?? "") as StaffAction;
  const extra: Record<string, string> = { fait: "erreur" };
  if (DEMANDE_ACTIONS.includes(action)) {
    try {
      const result = await runStaffAction(
        String(formData.get("owner") ?? ""),
        String(formData.get("id") ?? ""),
        action,
      );
      if (result) {
        extra.fait = action;
        extra.prevenu = result.already ? "deja" : result.notified ? "1" : "0";
        if (result.points) extra.points = result.points;
      } else {
        extra.fait = "refuse";
      }
    } catch (err) {
      unstable_rethrow(err);
      console.error("[admin] Action impossible :", err);
    }
  }
  redirect(back(formData.get("retour"), extra));
}

/** Ajoute les points d'un parrainage. Un client ne compte qu'une fois. */
export async function creditAction(formData: FormData) {
  await guard();
  let fait: string;
  try {
    fait = await creditAndNotify(String(formData.get("owner") ?? ""), String(formData.get("id") ?? ""));
  } catch (err) {
    console.error("[admin] Points non ajoutés :", err);
    fait = "erreur";
  }
  finish(formData, { fait });
}

/**
 * Rattache une personne à celle qui l'a recommandée et possède un compte
 * (ADR-105). Une demande qui a déjà un parrain n'est jamais réattribuée. Si
 * l'intervention est déjà faite, les points s'ajoutent tout de suite ; sinon,
 * à « Intervention faite ».
 */
export async function linkAction(formData: FormData) {
  await guard();
  const [owner = "", id = ""] = String(formData.get("demande") ?? "").split("|");
  const parrain = String(formData.get("parrain") ?? "");
  let fait = "refuse";
  try {
    if (parrain !== owner && (await hasAccount(parrain)) && (await attachParrainToDemande(owner, id, parrain))) {
      const credited = await creditAndNotify(owner, id);
      fait = credited === "refuse" ? "rattache" : credited;
    }
  } catch (err) {
    console.error("[admin] Rattachement impossible :", err);
    fait = "erreur";
  }
  finish(formData, { fait });
}

/** Corrige une erreur. Impossible si ces points ont déjà été demandés en euros. */
export async function undoAction(formData: FormData) {
  await guard();
  const holder = ownerFromCard(String(formData.get("c") ?? ""));
  const key = String(formData.get("key") ?? "");
  let fait = "refuse";
  try {
    if (holder) {
      const [credits, rewards] = await Promise.all([listCredits(holder), listRewards(holder)]);
      /* Sans ce mouvement, le solde passerait sous zéro : ces points sont déjà partis en euros. */
      if (!credits.some((c) => c.key === key)) fait = "refuse";
      else if (loyaltyBalance(credits.filter((c) => c.key !== key), rewards) < 0) fait = "utilise";
      else if (await undoCredit(holder, key)) fait = "annule";
    }
  } catch (err) {
    console.error("[admin] Annulation impossible :", err);
    fait = "erreur";
  }
  finish(formData, { fait });
}

/** Express PB a remis les euros : le client est prévenu. */
export async function rewardPaidAction(formData: FormData) {
  await guard();
  const owner = String(formData.get("owner") ?? "");
  let fait = "refuse";
  try {
    if (await markRewardPaid(owner, String(formData.get("id") ?? ""))) {
      fait = "remis";
      await settleRib(owner).catch((err) => console.error("[admin] RIB non effacé :", err));
      const contact = await contactOf(owner);
      if (contact.email && process.env.RESEND_API_KEY) {
        const mail = rewardPaidEmail();
        await new Resend(process.env.RESEND_API_KEY).emails
          .send({
            from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
            to: contact.email,
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
          })
          .catch((err) => console.error("[admin] Client non prévenu :", err));
      }
    }
  } catch (err) {
    console.error("[admin] Remise non marquée :", err);
    fait = "erreur";
  }
  finish(formData, { fait });
}

/** Affiche un RIB, à la demande : il n'est ni dans la page, ni dans un e-mail (ADR-085). */
export async function revealRibAction(owner: string): Promise<{ iban: string; holder: string } | null> {
  await guard();
  return revealRib(owner);
}

/* ── Express Gestion : planning, assurance, points (ADR-104) ───────────────────── */

async function mailClient(to: string, mail: { subject: string; html: string; text: string }): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) return false;
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
    to,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });
  if (error) console.error("[admin] Client non prévenu :", error);
  return !error;
}

/**
 * Fixe ou déplace un rendez-vous. Une demande à confirmer est confirmée du même
 * geste, et le client reçoit le jour et l'heure. Un déplacement prévient le
 * client seulement si on le demande.
 */
export async function planAction(formData: FormData) {
  await guard();
  const owner = String(formData.get("owner") ?? "");
  const id = String(formData.get("id") ?? "");
  const date = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  const extra: Record<string, string> = { fait: "refuse" };
  if (isDay(date) && (time === "" || isTime(time))) {
    try {
      const appointment = { date, ...(time ? { time } : {}), setAt: new Date().toISOString() };
      const d = await updateDemande(owner, id, (x) => (x.status === "realisee" ? null : { ...x, appointment }));
      if (d) {
        const when = appointmentPhrase(appointment);
        if (d.status !== "confirmee") {
          const result = await runStaffAction(owner, id, "confirmee", when);
          extra.fait = result ? "confirmee" : "refuse";
          if (result) extra.prevenu = result.notified ? "1" : "0";
        } else {
          extra.fait = "deplace";
          extra.prevenu =
            formData.get("prevenir") !== "1"
              ? "non"
              : d.email && (await mailClient(d.email, statusEmail("confirmee", d.name, undefined, when)))
                ? "1"
                : "0";
        }
      }
    } catch (err) {
      unstable_rethrow(err);
      console.error("[admin] Rendez-vous non enregistré :", err);
      extra.fait = "erreur";
    }
  }
  finish(formData, extra);
}

const isInsuranceState = (v: string): v is InsuranceState => (INSURANCE_ORDER as string[]).includes(v);

/** Le dossier d'assurance : étape, assureur, n° de sinistre, franchise, note. */
export async function insuranceAction(formData: FormData) {
  await guard();
  const state = String(formData.get("etat") ?? "");
  const insurer = String(formData.get("assureur") ?? "").trim().slice(0, 60);
  const claim = String(formData.get("sinistre") ?? "").trim().slice(0, 40);
  const note = String(formData.get("note") ?? "").trim().slice(0, 500);
  const rawFranchise = String(formData.get("franchise") ?? "").replace(",", ".").trim();
  const franchise = rawFranchise === "" ? undefined : Number(rawFranchise);
  let fait = "refuse";
  if (isInsuranceState(state) && (franchise === undefined || (Number.isFinite(franchise) && franchise >= 0 && franchise <= 10_000))) {
    try {
      const d = await updateDemande(String(formData.get("owner") ?? ""), String(formData.get("id") ?? ""), (x) => {
        const at = new Date().toISOString();
        const prev = x.insurance;
        const moved = !prev || prev.state !== state;
        return {
          ...x,
          insurance: {
            state,
            insurer: insurer || undefined,
            claimNumber: claim || undefined,
            franchise: franchise === undefined ? undefined : Math.round(franchise * 100) / 100,
            note: note || undefined,
            updatedAt: moved || !prev ? at : prev.updatedAt,
            history: moved ? [...(prev?.history ?? []), { state, at }] : (prev?.history ?? []),
          },
        };
      });
      if (d) fait = "assurance";
    } catch (err) {
      console.error("[admin] Assurance non enregistrée :", err);
      fait = "erreur";
    }
  }
  finish(formData, { fait });
}

/** Depuis le tableau de l'assurance : passer à l'étape suivante, ou noter une relance. */
export async function insuranceStepAction(formData: FormData) {
  await guard();
  const step = String(formData.get("step") ?? "");
  let fait = "refuse";
  if (step === "relance" || isInsuranceState(step)) {
    try {
      const d = await updateDemande(String(formData.get("owner") ?? ""), String(formData.get("id") ?? ""), (x) => {
        const at = new Date().toISOString();
        const prev = x.insurance ?? { state: "a-declarer" as const, updatedAt: x.createdAt, history: [] };
        if (step === "relance") {
          return { ...x, insurance: { ...prev, updatedAt: at, history: [...prev.history, { state: "relance" as const, at }] } };
        }
        if (step === prev.state) return null;
        return { ...x, insurance: { ...prev, state: step as InsuranceState, updatedAt: at, history: [...prev.history, { state: step as InsuranceState, at }] } };
      });
      if (d) fait = step === "relance" ? "relance" : "assurance";
    } catch (err) {
      console.error("[admin] Assurance non enregistrée :", err);
      fait = "erreur";
    }
  }
  finish(formData, { fait });
}

const isPartState = (v: string): v is PartState => (PART_ORDER as string[]).includes(v);

/** La pièce d'une intervention (ADR-112) : étape, fournisseur, référence, livraison prévue, note. */
export async function partAction(formData: FormData) {
  await guard();
  const state = String(formData.get("etat") ?? "");
  const supplier = String(formData.get("fournisseur") ?? "").trim().slice(0, 60);
  const reference = String(formData.get("reference") ?? "").trim().slice(0, 60);
  const expected = String(formData.get("livraison") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim().slice(0, 500);
  let fait = "refuse";
  if (isPartState(state) && (expected === "" || isDay(expected))) {
    try {
      const d = await updateDemande(String(formData.get("owner") ?? ""), String(formData.get("id") ?? ""), (x) => {
        const at = new Date().toISOString();
        const prev = x.part;
        const moved = !prev || prev.state !== state;
        return {
          ...x,
          part: {
            state,
            supplier: supplier || undefined,
            reference: reference || undefined,
            expected: expected || undefined,
            note: note || undefined,
            updatedAt: moved || !prev ? at : prev.updatedAt,
            history: moved ? [...(prev?.history ?? []), { state, at }] : (prev?.history ?? []),
          },
        };
      });
      if (d) fait = "piece";
    } catch (err) {
      console.error("[admin] Pièce non enregistrée :", err);
      fait = "erreur";
    }
  }
  finish(formData, { fait });
}

/** Depuis le planning ou le cockpit : la pièce passe à l'étape suivante, d'un toucher. */
export async function partStepAction(formData: FormData) {
  await guard();
  const step = String(formData.get("step") ?? "");
  let fait = "refuse";
  if (isPartState(step)) {
    try {
      const d = await updateDemande(String(formData.get("owner") ?? ""), String(formData.get("id") ?? ""), (x) => {
        const at = new Date().toISOString();
        const prev = x.part ?? { state: "a-commander" as const, updatedAt: x.createdAt, history: [] };
        if (prev.state === step) return null;
        return { ...x, part: { ...prev, state: step, updatedAt: at, history: [...prev.history, { state: step, at }] } };
      });
      if (d) fait = "piece";
    } catch (err) {
      console.error("[admin] Pièce non enregistrée :", err);
      fait = "erreur";
    }
  }
  finish(formData, { fait });
}

/** Ajoute ou retire des points à la main, avec un motif. Le solde ne passe jamais sous zéro. */
export async function pointsAction(formData: FormData) {
  await guard();
  const holder = ownerFromCard(String(formData.get("c") ?? ""));
  const sign = formData.get("sens") === "retirer" ? -1 : 1;
  const amount = Number(formData.get("points"));
  const motif = String(formData.get("motif") ?? "");
  const precision = String(formData.get("precision") ?? "").trim().slice(0, 80);
  let fait = "refuse";
  const known = (POINT_REASONS as readonly string[]).includes(motif);
  if (holder && Number.isInteger(amount) && amount > 0 && amount <= 1000 && known && (motif !== "Autre" || precision)) {
    try {
      const reason = motif === "Autre" ? precision : precision ? `${motif} · ${precision}` : motif;
      const result = await adjustPoints(holder, sign * amount, reason);
      if (result === "solde") fait = "solde";
      else if (result) {
        fait = sign > 0 ? "points-ajoutes" : "points-retires";
        if (sign > 0 && formData.get("prevenir") === "1") {
          const contact = await contactOf(holder);
          if (contact.email) await mailClient(contact.email, pointsEmail(result.balance, result.expiresAt, amount));
        }
      }
    } catch (err) {
      console.error("[admin] Points non ajustés :", err);
      fait = "erreur";
    }
  }
  finish(formData, { fait });
}

