import { Resend } from "resend";
import { business } from "@/config/business";
import { FORGOTTEN_AFTER_MS, QUIET_HOURS } from "@/data/admin";
import { dayLabel, isDay, PARIS } from "@/lib/admin-time";
import { siteUrl } from "@/lib/email/layout";
import { forgottenEmail } from "@/lib/email/suivi-emails";
import type { Demande } from "@/lib/suivi-store";

/**
 * L'alerte « demande oubliée » (ADR-104).
 *
 * Le compte Vercel est en offre Hobby : une tâche planifiée n'y tourne qu'une
 * fois par jour. L'alerte ne dépend donc d'aucune tâche planifiée : à l'envoi de
 * la demande, un e-mail est **programmé chez Resend** pour deux heures plus
 * tard (jamais la nuit), puis **annulé** dès qu'Express PB confirme, fait ou
 * annule la demande. S'il part, c'est que personne n'a répondu. Aucune lecture
 * du magasin, aucune liste : rien ne s'ajoute à la facture du stockage.
 */

const hourFormat = new Intl.DateTimeFormat("en-GB", { timeZone: PARIS, hour: "2-digit", hourCycle: "h23" });

function isQuiet(t: number): boolean {
  const h = Number(hourFormat.format(t));
  return h >= QUIET_HOURS.from || h < QUIET_HOURS.to;
}

/** Le départ de l'alerte : deux heures après la demande, reporté à 8 h s'il tombe la nuit. */
export function alertAt(createdAt: string): number {
  let t = new Date(createdAt).getTime() + FORGOTTEN_AFTER_MS;
  /* Pas de cinq minutes : juste à toute saison, changement d'heure compris. */
  for (let i = 0; isQuiet(t) && i < 200; i++) t += 5 * 60_000;
  return t;
}

export const adminDossierUrl = (d: Pick<Demande, "owner" | "id">) =>
  `${siteUrl()}/administration/sso/dossier?o=${encodeURIComponent(d.owner)}&d=${encodeURIComponent(d.id)}`;

const recipient = () => process.env.LEAD_EMAIL_TO ?? business.adminEmail;

/** Programme l'alerte. `null` si Resend n'est pas configuré ou refuse : la pastille rouge du panel reste. */
export async function scheduleForgottenAlert(d: Demande): Promise<Demande["alert"] | null> {
  if (!process.env.RESEND_API_KEY) return null;
  const at = new Date(alertAt(d.createdAt)).toISOString();
  const mail = forgottenEmail({
    name: d.name,
    phone: d.phone,
    serviceLabel: d.serviceLabel,
    vehicle: d.vehicle,
    city: d.city,
    createdAt: d.createdAt,
    wanted: isDay(d.wantedDate) ? dayLabel(d.wantedDate) : "Dès que possible",
    href: adminDossierUrl(d),
  });
  const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev",
    to: recipient(),
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    scheduledAt: at,
  });
  if (error || !data?.id) {
    console.error("[alerte] Alerte non programmée :", error);
    return null;
  }
  return { id: data.id, at };
}

/** Annule l'alerte d'une demande qui vient d'être traitée. Sans effet si elle est déjà partie. */
export async function cancelForgottenAlert(d: Demande): Promise<void> {
  if (!d.alert || !process.env.RESEND_API_KEY) return;
  if (new Date(d.alert.at).getTime() <= Date.now()) return;
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.cancel(d.alert.id);
  if (error) console.error("[alerte] Alerte non annulée :", error);
}
