import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { insuranceOf, isForgotten, needsNudge, partAlert } from "@/lib/admin-insights";
import { parisDay } from "@/lib/admin-time";
import { ADMIN_COOKIE, loadAdminData, readAdminSession } from "@/lib/suivi-store";

/**
 * Le panel lit tout d'un seul coup (ADR-081). `cache` partage le résultat entre le
 * cadre et la page d'un même affichage : une seule lecture, pas deux.
 */

export const adminData = cache(() => loadAdminData());

/** Une seule heure pour toute la page. */
export const adminNow = cache(() => Date.now());

/** À appeler dans chaque page : le cadre seul ne protège pas une navigation. */
export const isAdmin = cache(async (): Promise<boolean> => {
  await connection();
  return readAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
});

/** Ce qui attend un geste : une pastille rouge par rubrique (ADR-106). */
export type Badges = {
  /** Tout ce qui attend, pour le cockpit et l'icône de l'appli. */
  total?: number;
  /** Demandes à confirmer. */
  demandes?: number;
  /** Parrainages faits, points à valider. */
  points?: number;
  /** À confirmer, et parrainages à valider. */
  accueil?: number;
  /** Dont les demandes sans réponse depuis plus de deux heures (ADR-104). */
  oubliees?: number;
  /** Interventions du jour, et celles des prochains jours dont la pièce manque (ADR-112). */
  planning?: number;
  /** Pièces à commander, ou pas encore reçues à l'approche du rendez-vous (ADR-112). */
  pieces?: number;
  /** Dossiers d'assurance à déclarer ou à relancer. */
  assurance?: number;
  remises?: number;
};

/** Les compteurs de la navigation. Une erreur ici ne bloque jamais le panel. */
export async function adminBadges(): Promise<Badges> {
  try {
    const { rows, rewards } = await adminData();
    const now = adminNow();
    const day = parisDay(now);
    const demandes = rows.filter((r) => r.demande.status === "recue").length;
    const points = rows.filter((r) => r.state === "a-valider").length;
    const key = (r: (typeof rows)[number]) => `${r.demande.owner}/${r.demande.id}`;
    const todayIds = rows.filter((r) => r.demande.status === "confirmee" && r.demande.appointment?.date === day).map(key);
    const pieceIds = rows.filter((r) => partAlert(r.demande, now)?.tone === "alert").map(key);
    /* Une intervention du jour dont la pièce manque ne compte qu'une fois. */
    const planning = new Set([...todayIds, ...pieceIds]).size;
    const assurance = rows.filter((r) => (insuranceOf(r.demande) === "a-declarer" && r.demande.status !== "recue") || needsNudge(r.demande, now)).length;
    const remises = rewards.filter((r) => !r.reward.paidAt).length;
    return {
      total: demandes + points + planning + assurance + remises,
      demandes,
      points,
      accueil: demandes + points,
      oubliees: rows.filter((r) => isForgotten(r.demande, now)).length,
      planning,
      pieces: pieceIds.length,
      assurance,
      remises,
    };
  } catch (err) {
    console.error("[admin] Compteurs indisponibles :", err);
    return {};
  }
}
