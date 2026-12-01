import { loyalty } from "@/data/offers";
import type { Demande, OverviewRow, Status } from "@/lib/suivi-store";

/** Ce que partagent les vues serveur et la liste des demandes, côté navigateur. */

export const HOME = "/administration/sso";

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const dossierHref = (d: Demande) =>
  `${HOME}/dossier?o=${encodeURIComponent(d.owner)}&d=${encodeURIComponent(d.id)}`;

export function Plate({ value }: { value?: string }) {
  if (!value) return <span className="rs-a-noplate">Sans plaque</span>;
  return (
    <span className="rs-plate">
      <span aria-hidden="true" className="rs-plate-side">F</span>
      <span className="rs-plate-num tnum">{value}</span>
      <span aria-hidden="true" className="rs-plate-side" />
    </span>
  );
}

export const STATUS: Record<Status, { label: string; tone: string; at: number }> = {
  recue: { label: "À confirmer", tone: "wait", at: 0 },
  confirmee: { label: "Rendez-vous fixé", tone: "go", at: 50 },
  realisee: { label: "Faite", tone: "done", at: 100 },
  annulee: { label: "Annulée", tone: "off", at: 0 },
};

export function State({ status }: { status: Status }) {
  const s = STATUS[status];
  return (
    <span className="rs-a-state" data-tone={s.tone}>
      <i aria-hidden="true" />
      {s.label}
    </span>
  );
}

export function pointsValue(r: OverviewRow): { head: string; sub: string } {
  switch (r.state) {
    case "compte":
      return { head: `+${loyalty.pointsPerClient} pts`, sub: `comptés pour ${r.parrainName}` };
    case "a-valider":
      return { head: "À ajouter", sub: `pour ${r.parrainName}` };
    case "attente":
      return { head: `${loyalty.pointsPerClient} pts`, sub: `pour ${r.parrainName}, à l'intervention` };
    case "verse":
      return { head: "Parrainage versé", sub: `à ${r.parrainName}` };
    case "impact":
      return { head: "Aucun point", sub: "réparation d'impact" };
    case "annulee":
      return { head: "Aucun point", sub: "demande annulée" };
    default:
      return { head: "Aucun point", sub: "sans parrain" };
  }
}
