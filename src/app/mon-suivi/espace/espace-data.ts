import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { activeOffers } from "@/data/offers";
import { siteUrl } from "@/lib/email/layout";
import {
  cardUrl,
  getProfil,
  getReception,
  listCredits,
  listDemandes,
  listFilleuls,
  listInscrits,
  listRewards,
  readSession,
  SESSION_COOKIE,
  type Demande,
  type Inscrit,
  type LoyaltyCredit,
  type LoyaltyReward,
  type Profil,
  type ReceptionView,
} from "@/lib/suivi-store";

export const hasBonus = activeOffers.some((o) => o.id === "jusqu-a-400");
export const hasReferral = activeOffers.some((o) => o.id === "parrainage");

export type EspaceData = {
  demandes: Demande[];
  filleuls: Demande[];
  inscrits: Inscrit[];
  profil: Profil | null;
  credits: LoyaltyCredit[];
  rewards: LoyaltyReward[];
  reception: ReceptionView | null;
  baseUrl: string;
  cardUrl: string;
};

/**
 * Tout ce que l'espace affiche, lu une fois par affichage : le cadre et la page se le
 * partagent. Sans session, retour à la connexion : le cadre seul ne protège pas une
 * navigation, chaque page passe donc par ici.
 */
export const espaceData = cache(async (): Promise<EspaceData> => {
  await connection();
  const owner = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!owner) redirect("/mon-suivi");

  const [demandes, filleuls, inscrits, profil, credits, rewards, saved] = await Promise.all([
    listDemandes(owner),
    hasReferral ? listFilleuls(owner) : Promise.resolve([]),
    hasReferral ? listInscrits(owner) : Promise.resolve([]),
    getProfil(owner),
    listCredits(owner),
    listRewards(owner),
    getReception(owner),
  ]);

  /* Un choix fait avant ADR-085 n'existe que sur les demandes. */
  const former = demandes.find((d) => d.payout.mode)?.payout.mode;
  return {
    demandes,
    filleuls,
    inscrits,
    profil,
    credits,
    rewards,
    reception: saved ?? (former ? { mode: former } : null),
    baseUrl: siteUrl(),
    cardUrl: cardUrl(owner),
  };
});
