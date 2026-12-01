import { Resend } from "resend";
import { business } from "@/config/business";
import { siteUrl } from "@/lib/email/layout";
import { statusEmail } from "@/lib/email/suivi-emails";
import { cancelForgottenAlert } from "@/lib/forgotten-alert";
import { creditAndNotify } from "@/lib/loyalty-credit";
import { applyStaffAction, contactOf, settleRib, type Demande, type StaffAction } from "@/lib/suivi-store";

/**
 * Faire avancer une demande : la même chose depuis l'e-mail et depuis le panel
 * d'administration (ADR-068, ADR-078, ADR-079).
 */

export type StaffOutcome = {
  demande: Demande;
  /** C'était déjà fait : le client n'est pas prévenu une seconde fois. */
  already: boolean;
  notified: boolean;
  /** Ce que l'action a changé sur les points, pour « Intervention faite ». */
  points?: "ajoute" | "deja" | "sans" | "impact" | "verse" | "erreur";
};

export async function runStaffAction(
  owner: string,
  id: string,
  action: StaffAction,
  /** Le rendez-vous en toutes lettres, pour l'e-mail de confirmation (ADR-104). */
  when?: string,
): Promise<StaffOutcome | null> {
  const result = await applyStaffAction(owner, id, action);
  if (!result) return null;
  const d = result.demande;
  const already = !result.changed;

  /* La demande a une réponse : l'alerte « demande oubliée » ne part plus (ADR-104). */
  if (!already && (action === "confirmee" || action === "realisee" || action === "annulee")) {
    await cancelForgottenAlert(d).catch((err) => console.error("[alerte] Alerte non annulée :", err));
  }

  /* Le client est prévenu par e-mail (une demande d'avant ADR-084 peut ne pas en avoir). Pour un parrainage,
     c'est le parrain qui est prévenu. */
  let notified = false;
  const toReferrer = action === "parrainage-verse";
  /* Le parrain a pu changer d'adresse depuis la demande (ADR-092) : son profil fait foi. */
  const to =
    toReferrer && d.referrer && !already
      ? ((await contactOf(d.referrer.owner)).email ?? d.referrer.email)
      : toReferrer
        ? d.referrer?.email
        : d.email;
  if (!already && to && process.env.RESEND_API_KEY) {
    const mail = statusEmail(
      action,
      toReferrer ? undefined : d.name,
      /* L'avis est demandé à tous, une fois l'intervention faite (ADR-085) : sur la
         fiche Google dès qu'elle existe, c'est lui qui compte pour le classement local
         (ADR-088) ; sinon sur le site. */
      action === "realisee" ? (business.googleReviewUrl ?? `${siteUrl()}/mon-suivi/espace/avis?d=${id}`) : undefined,
      when,
    );
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
      to,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    notified = !error;
    if (error) console.error("[suivi] Client non prévenu :", error);
  }

  /* Le bonus est versé : si plus aucun virement n'est dû, le RIB est effacé (ADR-085). */
  if (action === "bonus-verse" && !already) {
    await settleRib(owner).catch((err) => console.error("[suivi] RIB non effacé :", err));
  }

  /* Intervention faite sur une demande parrainée : les points s'ajoutent tout
     seuls. Le refaire ne compte pas deux fois, et rattrape une intervention
     confirmée avant cette règle. */
  let points: StaffOutcome["points"];
  if (action === "realisee") {
    const credited = await creditAndNotify(owner, id).catch((err) => {
      console.error("[fidelite] Points non ajoutés :", err);
      return "erreur" as const;
    });
    points =
      credited !== "refuse"
        ? credited
        : !d.referrer
          ? "sans"
          : d.referrer.paidAt
            ? "verse"
            : "impact";
  }

  return { demande: d, already, notified, points };
}
