import { FORGOTTEN_AFTER_MS, INSURANCE_NUDGE_DAYS, PART_WARN_DAYS } from "@/data/admin";
import { communeAliases, communes } from "@/data/communes";
import { COMMUNE_POINTS } from "@/data/zone-geo";
import { addDays, parisDay, relativeDay } from "@/lib/admin-time";
import type { Demande, InsuranceState, OverviewRow, PartState } from "@/lib/suivi-store";

/**
 * Ce que Express Gestion déduit des dossiers (ADR-104) : rien n'est stocké en plus,
 * tout se recalcule à l'affichage, à partir des demandes elles-mêmes.
 */

/** À confirmer depuis plus de deux heures. */
export const isForgotten = (d: Demande, now: number) =>
  d.status === "recue" && now - new Date(d.createdAt).getTime() >= FORGOTTEN_AFTER_MS;

/** L'étape d'assurance d'un dossier, ou `null` s'il n'y a pas d'assurance en jeu. */
export function insuranceOf(d: Demande): InsuranceState | null {
  if (d.status === "annulee") return null;
  return d.insurance?.state ?? (d.insured === "oui" ? "a-declarer" : null);
}

/** Déclaré ou accordé, mais sans nouvelle depuis une semaine : à relancer. */
export function needsNudge(d: Demande, now: number): boolean {
  const state = insuranceOf(d);
  if (state !== "declare" && state !== "accord") return false;
  const since = d.insurance?.updatedAt ?? d.createdAt;
  return now - new Date(since).getTime() >= INSURANCE_NUDGE_DAYS * 86_400_000;
}

/** Une réparation d'impact se fait à la résine ; un remplacement demande un vitrage (ADR-112). */
export const needsPart = (d: Pick<Demande, "serviceLabel">) => !/^réparation/i.test(d.serviceLabel);

/**
 * L'étape de la pièce, ou `null` quand aucune pièce n'est en jeu : demande
 * annulée, réparation sans suivi ouvert, intervention faite sans suivi.
 */
export function partOf(d: Demande): PartState | null {
  if (d.status === "annulee") return null;
  if (d.part) return d.part.state;
  if (d.status === "realisee") return null;
  return needsPart(d) ? "a-commander" : null;
}

export type PartAlert = { tone: "alert" | "wait"; text: string };

/**
 * Ce que le planning signale (ADR-112) : une intervention confirmée dans les
 * `PART_WARN_DAYS` jours dont la pièce n'est pas reçue. En rouge quand il faut
 * agir : pièce à commander, livraison annoncée après le rendez-vous, ou
 * rendez-vous aujourd'hui ou demain sans la pièce.
 */
export function partAlert(d: Demande, now: number): PartAlert | null {
  const state = partOf(d);
  const a = d.appointment;
  if (!state || state === "recue" || d.status !== "confirmee" || !a) return null;
  const today = parisDay(now);
  if (a.date > addDays(today, PART_WARN_DAYS - 1)) return null;
  if (state === "a-commander") return { tone: "alert", text: "Pièce à commander" };
  const expected = d.part?.expected;
  if (expected && expected > a.date) return { tone: "alert", text: "Livraison prévue après le rendez-vous" };
  if (a.date <= addDays(today, 1)) return { tone: "alert", text: "Pièce pas encore reçue" };
  return { tone: "wait", text: expected ? `Pièce attendue ${relativeDay(expected, today).toLowerCase()}` : "Pièce commandée" };
}

/** Les interventions d'un jour, dans l'ordre de passage : à l'heure, puis celles sans heure. */
export function stopsOn(rows: OverviewRow[], day: string): OverviewRow[] {
  return rows
    .filter((r) => (r.demande.status === "confirmee" || r.demande.status === "realisee") && r.demande.appointment?.date === day)
    .sort((a, b) => (a.demande.appointment?.time ?? "99").localeCompare(b.demande.appointment?.time ?? "99"));
}

/** Confirmées sans jour fixé, et demandes encore à confirmer : ce qui reste à planifier. */
export function toPlan(rows: OverviewRow[]): OverviewRow[] {
  return rows
    .filter((r) => r.demande.status === "recue" || (r.demande.status === "confirmee" && !r.demande.appointment))
    .sort((a, b) => (a.demande.wantedDate ?? "9").localeCompare(b.demande.wantedDate ?? "9") || a.demande.createdAt.localeCompare(b.demande.createdAt));
}

export const today = (now: number) => parisDay(now);

const fold = (v: string) =>
  v
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\bst\b/g, "saint")
    .replace(/\bste\b/g, "sainte")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const BY_NAME = new Map(communes.map((c) => [fold(c.name), c.name]));
const BY_CODE = new Map<string, string[]>();
for (const c of communes) for (const code of c.codes) BY_CODE.set(code, [...(BY_CODE.get(code) ?? []), c.name]);

/**
 * La commune d'une demande : la ville indiquée, sinon un code postal qui ne
 * désigne qu'une commune. Au moindre doute, aucune : la carte ne devine pas.
 */
export function communeOf(d: Pick<Demande, "city" | "address">): string | null {
  if (d.city) {
    const key = fold(d.city);
    const named = BY_NAME.get(key) ?? communeAliases[key];
    if (named) return named;
  }
  const code = `${d.address} ${d.city ?? ""}`.match(/\b(?:75|77|78|91|92|93|94|95)\d{3}\b/)?.[0];
  const candidates = code ? BY_CODE.get(code) : undefined;
  return candidates?.length === 1 ? candidates[0] : null;
}

export const pointOf = (commune: string | null) => (commune ? (COMMUNE_POINTS[commune] ?? null) : null);
