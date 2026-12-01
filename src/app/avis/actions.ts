"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { Resend } from "resend";
import { z } from "zod";
import type { Review } from "@/data/reviews";
import { reviewEmail } from "@/lib/review-email";
import { isStoreEnabled, moderationUrl, saveReview } from "@/lib/reviews-store";
import { markReview, readSession, SESSION_COOKIE } from "@/lib/suivi-store";

/**
 * Dépôt d'un avis client — Server Action + Zod + Vercel Blob (ADR-035,
 * ADR-036, ADR-037).
 *
 * L'avis est enregistré en attente, puis Express PB reçoit un e-mail avec un
 * bouton « Publier cet avis ». Rien n'est publié sans ce clic.
 */

export type ReviewState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

const SERVICE = ["remplacement", "impact", "vitrage"] as const;

const schema = z.object({
  website: z.string().max(0, "Requête rejetée."),
  rating: z.enum(["1", "2", "3", "4", "5"], {
    message: "Choisissez une note.",
  }),
  service: z.enum(SERVICE, { message: "Indiquez l'intervention réalisée." }),
  name: z
    .string()
    .trim()
    .min(2, "Indiquez votre prénom et l'initiale de votre nom.")
    .max(40, "40 caractères maximum."),
  city: z.string().trim().max(60, "60 caractères maximum.").optional(),
  text: z
    .string()
    .trim()
    .min(20, "Quelques mots de plus : 20 caractères minimum.")
    .max(800, "800 caractères maximum."),
  consent: z.literal("on", {
    message: "Votre accord est nécessaire pour publier votre avis.",
  }),
});

export async function isReviewEnabled(): Promise<boolean> {
  return Boolean(process.env.RESEND_API_KEY && process.env.LEAD_EMAIL_TO);
}

/* Limitation de débit minimale, en mémoire du process. */
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

export async function submitReview(
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  if (!(await isReviewEnabled())) {
    return {
      status: "error",
      message:
        "L'envoi des avis n'est pas disponible pour le moment. Écrivez-nous sur WhatsApp.",
    };
  }

  const parsed = schema.safeParse({
    website: formData.get("website") ?? "",
    rating: formData.get("rating") ?? "",
    service: formData.get("service") ?? "",
    name: formData.get("name") ?? "",
    city: formData.get("city") ?? "",
    text: formData.get("text") ?? "",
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
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "inconnu";
  if (rateLimited(ip)) {
    return {
      status: "error",
      message: "Plusieurs avis ont déjà été envoyés. Réessayez plus tard.",
    };
  }

  const review: Review = {
    name: data.name,
    city: data.city || undefined,
    rating: Number(data.rating) as Review["rating"],
    service: data.service,
    text: data.text,
    date: new Date().toISOString().slice(0, 7),
  };

  let links: { publish: string; remove: string } | undefined;
  if (isStoreEnabled()) {
    try {
      const stored = await saveReview(review, "attente");
      links = {
        publish: moderationUrl("publier", stored.id),
        remove: moderationUrl("retirer", stored.id),
      };
    } catch (err) {
      // L'avis part quand même par e-mail : il ne se perd pas.
      console.error("[avis] enregistrement impossible :", err);
    }
  }

  const sent = await notify(review, links);
  if (!sent && !links) {
    return {
      status: "error",
      message: "L'envoi a échoué. Réessayez dans un instant.",
    };
  }

  /* Déposé depuis l'espace client : la demande d'avis s'efface (ADR-085). */
  const demande = String(formData.get("demande") ?? "");
  if (demande) {
    const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
    if (owner) {
      await markReview(owner, demande, "doneAt").catch((err) =>
        console.error("[avis] Demande non mise à jour :", err),
      );
      revalidatePath("/mon-suivi/espace", "layout");
    }
  }

  return {
    status: "success",
    message: "Merci. Votre avis a bien été reçu ; il sera publié après relecture.",
  };
}

/** E-mail à Express PB, avec le bouton de publication. */
async function notify(
  review: Review,
  links: { publish: string; remove: string } | undefined,
): Promise<boolean> {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const to = process.env.LEAD_EMAIL_TO as string;
  const from = process.env.LEAD_EMAIL_FROM ?? "onboarding@resend.dev";
  const { subject, html, text } = reviewEmail(review, links);

  try {
    const { error } = await resend.emails.send({ from, to, subject, html, text });
    if (error) {
      console.error("[avis] Resend :", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[avis] Resend :", err);
    return false;
  }
}
