"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import {
  confirmationEmail,
  leadEmail,
  type BookingData,
} from "@/lib/email/booking-emails";
import {
  accountOf,
  adminUrl,
  deleteDemande,
  getProfil,
  getReferralCode,
  isStoreEnabled,
  listDemandes,
  newId,
  normalizeEmail,
  normalizeReferralCode,
  readSession,
  saveDemande,
  SESSION_COOKIE,
  staffUrl,
  updateDemande,
  type Demande,
} from "@/lib/suivi-store";
import { scheduleForgottenAlert } from "@/lib/forgotten-alert";

/**
 * Demande d'intervention — Server Action + Zod + Resend (ADR-008).
 *
 * Règle n°6 de CLAUDE.md : ce formulaire envoie réellement, ou il est marqué
 * placeholder. Tant que RESEND_API_KEY et LEAD_EMAIL_TO ne sont pas définies,
 * `isBookingEnabled()` renvoie false et la page affiche un avertissement
 * explicite au lieu d'un formulaire qui fait semblant.
 */

export type BookingState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Erreurs par champ, pour l'affichage sous chaque input. */
  fieldErrors?: Record<string, string[]>;
};

const SERVICE = ["remplacement", "impact", "vitrage"] as const;

/** Libellé lisible dans l'e-mail envoyé à Express PB. */
/* Libellés lisibles pour les e-mails : « laterale » ne se lit pas. */
const GLAZING_LABEL = {
  "pare-brise": "Pare-brise",
  laterale: "Vitre latérale",
  lunette: "Lunette arrière",
  optique: "Optique de phare",
} as const;

const DAMAGE_LABEL = { impact: "Impact", fissure: "Fissure" } as const;

const EQUIPMENT_LABEL = {
  camera: "Caméra d aide à la conduite",
  pluie: "Capteur de pluie",
  chauffant: "Pare-brise chauffant",
  "tete-haute": "Affichage tête haute",
  inconnu: "Ne sait pas",
} as const;

const SERVICE_LABEL: Record<(typeof SERVICE)[number], string> = {
  remplacement: "Remplacement de pare-brise",
  impact: "Réparation d'impact",
  vitrage: "Autre vitrage (vitre latérale, lunette arrière, optique)",
};
const INSURED = ["oui", "non", "je ne sais pas"] as const;

const schema = z.object({
  // Honeypot : rempli = robot. Jamais affiché à un humain.
  website: z.string().max(0, "Requête rejetée."),

  /**
   * Plaque d immatriculation (ADR-044). Facultative : une ancienne plaque
   * ne suit pas le gabarit SIV, et tout le monde ne l a pas sous la main.
   * On borne la longueur, on ne juge pas la forme — un refus ici ferait
   * perdre une demande pour un tiret.
   */
  plate: z.string().trim().max(12, "12 caractères maximum.").optional(),

  /**
   * Vitrage touché, dégât et équipement (ADR-050). Bornés par des listes,
   * et volontairement tolérants : ils précisent la demande, ils ne la
   * conditionnent pas. C est `service`, déduit des deux premiers côté
   * client, qui reste la donnée obligatoire.
   */
  glazing: z.enum(["pare-brise", "laterale", "lunette", "optique"]).optional(),
  damage: z.enum(["impact", "fissure"]).optional(),
  equipment: z
    .array(z.enum(["camera", "pluie", "chauffant", "tete-haute", "inconnu"]))
    .max(5)
    .optional(),

  vehicle: z
    .string()
    .trim()
    .min(2, "Indiquez au moins la marque de votre véhicule.")
    .max(120, "120 caractères maximum."),
  /**
   * Première question du parcours (ADR-022). Remplace l'ancien champ
   * `damage` : demander à la fois « quel dégât » et « quelle prestation »
   * posait deux fois la même question, et obligeait à déduire un type de
   * dégât depuis un besoin — une inférence qu'on ne veut pas faire.
   */
  service: z.enum(SERVICE, {
    message: "Choisissez ce dont vous avez besoin.",
  }),
  insured: z.enum(INSURED, { message: "Répondez à la question assurance." }),
  /**
   * Créneau souhaité (ADR-039) : AAAA-MM-JJ, ou vide pour « dès que
   * possible ». Ce n'est pas une réservation — Express PB confirme par
   * téléphone. Bornée pour qu'un formulaire trafiqué ne propose pas 2043.
   */
  date: z
    .union([
      z.literal(""),
      z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.")
        .refine((v) => {
          const picked = new Date(`${v}T12:00:00`);
          if (Number.isNaN(picked.getTime())) return false;
          const now = Date.now();
          return (
            picked.getTime() > now - 86_400_000 &&
            picked.getTime() < now + 90 * 86_400_000
          );
        }, "Choisissez une date à venir."),
    ])
    .optional(),

  name: z
    .string()
    .trim()
    .min(2, "Indiquez votre nom.")
    .max(80, "80 caractères maximum."),
  phone: z
    .string()
    .trim()
    .regex(
      /^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/,
      "Numéro de téléphone français attendu (ex. 06 00 00 00 00).",
    ),
  /** Adresse d'intervention (ADR-040). Saisie libre acceptée : la
      complétion est une aide, pas une contrainte. */
  address: z
    .string()
    .trim()
    .min(5, "Indiquez l'adresse où se trouve le véhicule.")
    .max(160, "160 caractères maximum."),
  /** Extraite de la suggestion retenue. Vide si l'adresse a été tapée à la main. */
  city: z.string().trim().max(80, "80 caractères maximum.").optional(),
  /** Facultatif : beaucoup de clients ne savent pas, c'est l'objet de l'appel. */
  insurer: z.string().trim().max(60, "60 caractères maximum.").optional(),
  /** Obligatoire (ADR-084) : la confirmation écrite et le suivi en ligne passent par lui. */
  email: z
    .string()
    .trim()
    .min(1, "Indiquez votre adresse e-mail.")
    .pipe(z.email("Adresse e-mail invalide.")),
  message: z.string().trim().max(1000, "1000 caractères maximum.").optional(),
  /** Le code de parrainage (ADR-076), ou l'adresse du parrain (ADR-068). */
  referrer: z
    .string()
    .trim()
    .max(120)
    .refine(
      (v) => !v || normalizeReferralCode(v) !== null || z.email().safeParse(v).success,
      "Indiquez un code de parrainage ou une adresse e-mail.",
    )
    .optional(),

  consent: z.literal("on", {
    message: "Votre accord est nécessaire pour que nous puissions vous rappeler.",
  }),
});

/** Le formulaire n'est actif que si l'envoi est réellement configuré. */
export async function isBookingEnabled(): Promise<boolean> {
  return Boolean(process.env.RESEND_API_KEY && process.env.LEAD_EMAIL_TO);
}

/* Limitation de débit minimale, en mémoire du process.
   TODO(phase-06): passer sur un stockage partagé si le trafic le justifie. */
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

export async function submitBooking(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  if (!(await isBookingEnabled())) {
    return {
      status: "error",
      message:
        "L'envoi n'est pas encore configuré : votre demande n'a pas été transmise. Contactez-nous directement par téléphone ou WhatsApp.",
    };
  }

  const parsed = schema.safeParse({
    website: formData.get("website") ?? "",
    plate: formData.get("plate") ?? "",
    glazing: formData.get("glazing") || undefined,
    damage: formData.get("damage") || undefined,
    /* Des cases à cocher de même nom : `getAll` ou on n en garde qu une. */
    equipment: formData.getAll("equipment").length
      ? formData.getAll("equipment")
      : undefined,
    vehicle: formData.get("vehicle") ?? "",
    service: formData.get("service") ?? "",
    insured: formData.get("insured") ?? "",
    date: formData.get("date") ?? "",
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    address: formData.get("address") ?? "",
    city: formData.get("city") ?? "",
    insurer: formData.get("insurer") ?? "",
    email: formData.get("email") ?? "",
    message: formData.get("message") ?? "",
    referrer: formData.get("referrer") ?? "",
    consent: formData.get("consent") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Quelques champs sont à corriger.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[]
      >,
    };
  }

  const data = parsed.data;

  if (rateLimited(data.phone)) {
    return {
      status: "error",
      message:
        "Plusieurs demandes ont déjà été envoyées depuis ce numéro. Appelez-nous directement, c'est plus rapide.",
    };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const to = process.env.LEAD_EMAIL_TO as string;
  const from = process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev";

  /* E-mails mis en forme (ADR-038) : HTML soigné + version texte jointe. */
  const booking: BookingData = {
    serviceLabel: SERVICE_LABEL[data.service],
    plate: data.plate || undefined,
    glazing: data.glazing ? GLAZING_LABEL[data.glazing] : undefined,
    damage: data.damage ? DAMAGE_LABEL[data.damage] : undefined,
    equipment: data.equipment?.length
      ? data.equipment.map((e) => EQUIPMENT_LABEL[e]).join(", ")
      : undefined,
    vehicle: data.vehicle,
    insured: data.insured,
    wantedDate: data.date || undefined,
    name: data.name,
    phone: data.phone,
    address: data.address,
    city: data.city || undefined,
    insurer: data.insurer || undefined,
    email: data.email,
    message: data.message || undefined,
  };

  /* Enregistrement pour « Mon suivi » (ADR-068). Un échec ici ne bloque
     jamais la demande : elle part par e-mail comme avant, sans boutons de
     suivi. */
  let saved: Demande | null = null;
  /* L'envoi a échoué : le client va renvoyer sa demande. Sans ce retrait,
     elle apparaîtrait en double dans son suivi. */
  const discardSaved = async () => {
    if (!saved) return;
    await deleteDemande(saved).catch((err) =>
      console.error("[suivi] Demande non retirée :", err),
    );
  };
  let referrer: { owner: string; email: string; name?: string } | undefined;
  if (isStoreEnabled()) {
    try {
      const session = readSession((await cookies()).get(SESSION_COOKIE)?.value);
      const sessionProfil = session ? await getProfil(session) : null;

      const now = new Date().toISOString();
      /* L'espace auquel mène l'adresse : le client a pu en changer (ADR-092). */
      const owner = await accountOf(data.email);

      /* Le parrain (ADR-076) : d'abord celui de l'inscription par lien, sinon
         le code ou l'adresse tapés. Une seule fois par personne, même si elle
         revient pour un autre vitrage. */
      const profil = await getProfil(owner);
      const parrain = profil?.parrain ?? sessionProfil?.parrain;
      const typed = data.referrer ? normalizeReferralCode(data.referrer) : null;
      const byCode = typed ? await getReferralCode(typed) : null;
      const candidate = parrain
        ? { owner: parrain.owner, email: parrain.email, name: parrain.name }
        : byCode
          ? { owner: byCode.owner, email: byCode.email, name: byCode.name }
          : data.referrer && !typed
            ? { owner: await accountOf(data.referrer), email: normalizeEmail(data.referrer) }
            : undefined;
      if (candidate && candidate.owner !== owner) {
        const previous = await listDemandes(owner);
        if (!previous.some((d) => d.referrer && d.status !== "annulee")) referrer = candidate;
      }
      booking.referrerEmail = referrer
        ? referrer.name
          ? `${referrer.name} (${referrer.email})`
          : referrer.email
        : undefined;

      const id = newId();
      const demande: Demande = {
        id,
        owner,
        createdAt: now,
        email: normalizeEmail(data.email),
        name: data.name,
        phone: data.phone,
        serviceLabel: booking.serviceLabel,
        vehicle: data.vehicle,
        plate: booking.plate,
        glazing: booking.glazing,
        damage: booking.damage,
        address: data.address,
        city: booking.city,
        wantedDate: booking.wantedDate,
        insured: data.insured,
        insurer: booking.insurer,
        status: "recue",
        history: [{ status: "recue", at: now }],
        payout: { mode: null },
        referrer,
      };
      await saveDemande(demande);
      saved = demande;
      booking.trackable = true;
      booking.staffLinks = [
        { label: "Rendez-vous confirmé", href: staffUrl(owner, id, "confirmee"), variant: "primary" },
        { label: "Intervention faite", href: staffUrl(owner, id, "realisee"), variant: "primary" },
        { label: "Bonus versé", href: staffUrl(owner, id, "bonus-verse"), variant: "secondary" },
        { label: "Annuler la demande", href: staffUrl(owner, id, "annulee"), variant: "secondary" },
        { label: "Ouvrir l'administration", href: adminUrl(), variant: "secondary" },
      ];
    } catch (err) {
      console.error("[suivi] Demande non enregistrée :", err);
    }
  }

  const lead = leadEmail(booking);

  try {
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: data.email,
      subject: lead.subject,
      html: lead.html,
      text: lead.text,
    });

    if (error) {
      console.error("[booking] Resend error:", error);
      await discardSaved();
      return {
        status: "error",
        message:
          "L'envoi a échoué. Appelez-nous ou écrivez-nous sur WhatsApp, nous répondons directement.",
      };
    }
  } catch (err) {
    console.error("[booking] Exception:", err);
    await discardSaved();
    return {
      status: "error",
      message:
        "L'envoi a échoué. Appelez-nous ou écrivez-nous sur WhatsApp, nous répondons directement.",
    };
  }

  /* L'alerte « demande oubliée » (ADR-104) : programmée une fois la demande
     partie, annulée dès qu'Express PB répond. Après la réponse au visiteur :
     elle ne le fait jamais attendre, et un échec ici ne gêne pas la demande. */
  if (saved) {
    const demande: Demande = saved;
    after(async () => {
      try {
        const alert = await scheduleForgottenAlert(demande);
        if (alert) await updateDemande(demande.owner, demande.id, (d) => ({ ...d, alert }));
      } catch (err) {
        console.error("[alerte] Alerte non programmée :", err);
      }
    });
  }

  // Confirmation écrite au client (ADR-008, ADR-084).
  try {
    const confirmation = confirmationEmail(booking);
    await resend.emails.send({
      from,
      to: data.email,
      subject: confirmation.subject,
      html: confirmation.html,
      text: confirmation.text,
    });
  } catch (err) {
    // La demande est partie : l'échec de la confirmation ne doit pas
    // faire croire au visiteur que rien n'a été transmis.
    console.error("[booking] Confirmation non envoyée:", err);
  }

  /* Page de confirmation (ADR-040). `redirect` lève une exception que Next
     intercepte : elle doit rester hors de tout try/catch. Aucune donnée
     personnelle dans l'URL, la page est générique. */
  redirect("/demande-envoyee");
}
