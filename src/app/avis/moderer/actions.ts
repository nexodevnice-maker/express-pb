"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  publishPending,
  sign,
  unpublish,
  verify,
  type ModerationAction,
} from "@/lib/reviews-store";

/**
 * Confirmation d'un lien de modération (ADR-036). La signature est vérifiée
 * une seconde fois ici : la page de confirmation n'est qu'un affichage.
 */
export async function confirmModeration(formData: FormData) {
  const action = String(formData.get("action") ?? "");
  const id = String(formData.get("id") ?? "");
  const sig = String(formData.get("sig") ?? "");

  if (
    (action !== "publier" && action !== "retirer") ||
    !verify(action as ModerationAction, id, sig)
  ) {
    redirect("/avis/moderer?fait=invalide");
  }

  let ok = true;
  try {
    if (action === "publier") await publishPending(id);
    else await unpublish(id);
    updateTag("avis");
  } catch (err) {
    console.error("[avis] modération impossible :", err);
    ok = false;
  }

  if (!ok) redirect("/avis/moderer?fait=erreur");
  if (action === "publier") {
    redirect(`/avis/moderer?fait=publie&id=${id}&sig=${sign("retirer", id)}`);
  }
  redirect("/avis/moderer?fait=retire");
}
