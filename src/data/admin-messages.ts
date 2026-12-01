import { business } from "@/config/business";
import { appointmentPhrase, dayLabel, daysBetween, parisDay, timeLabel } from "@/lib/admin-time";
import type { Demande } from "@/lib/suivi-store";

/**
 * Les messages prêts à l'envoi de Express Gestion (ADR-104). Un toucher ouvre
 * WhatsApp, les SMS ou l'e-mail du téléphone, le texte déjà écrit : on le relit,
 * on peut le retoucher, on envoie. Rien ne part tout seul.
 *
 * Aucun délai, aucun prix, aucune promesse : seulement ce que le dossier
 * contient déjà (le nom, l'intervention, le rendez-vous, l'adresse).
 */

export type Prepared = { id: string; label: string; hint: string; subject: string; text: string };

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

export function preparedMessages(d: Demande, now: number, reviewHref: string): Prepared[] {
  const hello = `Bonjour ${firstName(d.name)}, c'est ${business.name}.`;
  const where = [d.address, d.city].filter(Boolean).join(", ");
  const open = d.status === "recue" || d.status === "confirmee";
  const out: Prepared[] = [];

  if (d.status === "recue") {
    out.push({
      id: "contact",
      label: "Premier contact",
      hint: "Pour fixer le créneau",
      subject: "Votre demande",
      text: `${hello} Nous avons bien reçu votre demande (${d.serviceLabel}, ${d.vehicle}). Quel jour et à quelle heure êtes-vous disponible ?`,
    });
  }

  if (open && d.appointment) {
    const a = d.appointment;
    const diff = daysBetween(parisDay(now), a.date);
    const day = diff === 0 ? "aujourd'hui" : diff === 1 ? "demain" : `le ${dayLabel(a.date)}`;
    out.push({
      id: "rdv",
      label: "Rendez-vous",
      hint: "Le jour et l'heure fixés",
      subject: "Votre rendez-vous",
      text: `${hello} Votre rendez-vous (${d.serviceLabel}) est confirmé ${appointmentPhrase(a)}${where ? ` (${where})` : ""}. À bientôt !`,
    });
    if (diff >= 0) out.push({
      id: "rappel",
      label: "Rappel de la veille",
      hint: "À envoyer la veille au soir",
      subject: "Rappel de votre rendez-vous",
      text: `${hello} Petit rappel : nous passons ${day}${a.time ? ` à ${timeLabel(a.time)}` : ""} pour ${d.serviceLabel.toLowerCase()}${where ? ` (${where})` : ""}. À très vite !`,
    });
    if (diff === 0) out.push({
      id: "route",
      label: "En route",
      hint: "Au départ vers le client",
      subject: "Nous arrivons",
      text: `${hello} Je suis en route vers chez vous.`,
    });
  }

  if (open && d.insured === "oui") {
    out.push({
      id: "pieces",
      label: "Pièces pour l'assurance",
      hint: "Pour déclarer le sinistre",
      subject: "Votre dossier d'assurance",
      text: `${hello} Pour votre dossier d'assurance, pouvez-vous m'envoyer une photo de la carte grise et de votre attestation d'assurance (ou du « Mémo véhicule assuré ») ? Merci !`,
    });
  }

  if (d.status === "realisee") {
    out.push({
      id: "avis",
      label: "Demande d'avis",
      hint: "Après l'intervention",
      subject: "Votre avis compte",
      text: `Merci ${firstName(d.name)} pour votre confiance ! Si vous êtes satisfait, un avis nous aiderait beaucoup : ${reviewHref}`,
    });
  }
  return out;
}

/** Le numéro au format international, chiffres seuls : `33612345678`. */
export function intlPhone(raw: string): string | null {
  let n = raw.replace(/[^\d+]/g, "");
  if (n.startsWith("+")) n = n.slice(1);
  else if (n.startsWith("00")) n = n.slice(2);
  else if (/^0\d{9}$/.test(n)) n = `33${n.slice(1)}`;
  return /^\d{8,15}$/.test(n) ? n : null;
}

export const whatsappLink = (phone: string, text: string) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

/** `?&body=` : la forme que l'iPhone et Android lisent tous les deux. */
export const smsLink = (phone: string, text: string) => `sms:+${phone}?&body=${encodeURIComponent(text)}`;

export const mailLink = (email: string, subject: string, text: string) =>
  `mailto:${email}?subject=${encodeURIComponent(`${business.name} — ${subject}`)}&body=${encodeURIComponent(text)}`;

/** L'itinéraire vers une adresse, dans Google Maps (l'appli s'ouvre si elle est installée). */
export const routeLink = (address: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}&travelmode=driving`;

/**
 * La tournée entière, dans l'ordre : depuis la position du téléphone, chaque
 * arrêt en étape, le dernier en destination. Google Maps en accepte 9 en étape.
 */
export function tourLink(addresses: string[]): string | null {
  const stops = addresses.filter(Boolean).slice(0, 10);
  if (!stops.length) return null;
  const destination = stops[stops.length - 1];
  const waypoints = stops.slice(0, -1);
  return (
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=driving` +
    (waypoints.length ? `&waypoints=${encodeURIComponent(waypoints.join("|"))}` : "")
  );
}
