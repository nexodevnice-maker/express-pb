import { Resend } from "resend";
import { loyaltyEnabled } from "@/data/offers";
import { pointsEmail } from "@/lib/email/suivi-emails";
import { contactOf, creditClient, listCredits, listRewards, loyaltyState } from "@/lib/suivi-store";

/**
 * Compte un parrainage et prévient le parrain (ADR-077, ADR-078). Le stockage
 * revérifie les conditions, et un client ne compte qu'une fois : l'appeler deux
 * fois, depuis l'e-mail puis depuis le scan, ne donne pas deux fois les points.
 */
export async function creditAndNotify(
  owner: string,
  id: string,
): Promise<"ajoute" | "deja" | "refuse"> {
  if (!loyaltyEnabled) return "refuse";
  const result = await creditClient(owner, id);
  if (!result) return "refuse";
  if (!result.created) return "deja";

  const [contact, credits, rewards] = await Promise.all([
    contactOf(result.parrain),
    listCredits(result.parrain),
    listRewards(result.parrain),
  ]);
  if (contact.email && process.env.RESEND_API_KEY) {
    const state = loyaltyState(credits, rewards);
    const mail = pointsEmail(state.balance, state.expiresAt);
    /* Les points sont comptés : un e-mail en échec ne doit pas le masquer. */
    await new Resend(process.env.RESEND_API_KEY).emails
      .send({
        from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
        to: contact.email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      })
      .catch((err) => console.error("[fidelite] Parrain non prévenu :", err));
  }
  return "ajoute";
}
