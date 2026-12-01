import { COMMUNE_POINTS, project, ZONE_COAST, ZONE_VIEW } from "@/data/zone-geo";

/**
 * La carte de la zone, en hologramme (ADR-104) : l'Île-de-France,
 * en points lumineux, balayé par un faisceau ; un repère par commune
 * d'intervention. Bleu : planifiée cette semaine. Ambre : à confirmer. Rouge :
 * sans réponse depuis plus de deux heures. Une commune sans coordonnées connues
 * n'a pas de repère : elle est comptée à part, jamais placée au hasard.
 */

export type Pin = { commune: string; tone: "plan" | "wait" | "late"; count: number };

const REFS = ["Paris", "Versailles", "Cergy", "Meaux", "Melun", "Créteil"];
const TONE_LABEL: Record<Pin["tone"], string> = { plan: "planifiée", wait: "à confirmer", late: "sans réponse" };

export function ZoneRadar({ pins, unplaced }: { pins: Pin[]; unplaced: number }) {
  const v = ZONE_VIEW;
  const placed = pins.filter((p) => COMMUNE_POINTS[p.commune]);
  const count = (tone: Pin["tone"]) => pins.filter((p) => p.tone === tone).reduce((s, p) => s + p.count, 0);
  const summary = placed.length
    ? `Carte de la zone : ${placed.map((p) => `${p.commune}, ${p.count} ${TONE_LABEL[p.tone]}`).join(" ; ")}.`
    : "Carte de la zone : aucune intervention à placer.";
  return (
    <figure className="rs-a-radar">
      <svg viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} className="rs-a-radarsvg" role="img" aria-label={summary}>
        <defs>
          <pattern id="rz-dots" width="0.5" height="0.5" patternUnits="userSpaceOnUse">
            <circle cx="0.25" cy="0.25" r="0.08" fill="#86c8ff" />
          </pattern>
          <linearGradient id="rz-land" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a66f0" stopOpacity="0.34" />
            <stop offset="1" stopColor="#1a66f0" stopOpacity="0.07" />
          </linearGradient>
          <linearGradient id="rz-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#63d6ff" stopOpacity="0" />
            <stop offset="0.82" stopColor="#63d6ff" stopOpacity="0.28" />
            <stop offset="1" stopColor="#d4f4ff" stopOpacity="0.85" />
          </linearGradient>
          <clipPath id="rz-clip">
            <path d={ZONE_COAST} />
          </clipPath>
        </defs>

        <path d={ZONE_COAST} fill="url(#rz-land)" />
        <path d={ZONE_COAST} fill="url(#rz-dots)" opacity="0.75" />
        <g clipPath="url(#rz-clip)">
          <rect className="rs-a-sweep" x={v.x - 9} y={v.y} width="9" height={v.h} fill="url(#rz-beam)" />
        </g>
        <path d={ZONE_COAST} fill="none" className="rs-a-coastglow" />
        <path d={ZONE_COAST} fill="none" className="rs-a-coast" />

        {REFS.map((name) => {
          const pt = COMMUNE_POINTS[name];
          if (!pt) return null;
          const [x, y] = project(pt[0], pt[1]);
          return (
            <g key={name} className="rs-a-ref" transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
              <circle r="0.26" />
              <text x="0.7" y="0.38">{name}</text>
            </g>
          );
        })}

        {placed.map((p, i) => {
          const [lon, lat] = COMMUNE_POINTS[p.commune];
          const [x, y] = project(lon, lat);
          return (
            <g key={p.commune} className="rs-a-pin" data-tone={p.tone} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
              <title>{`${p.commune} : ${p.count} ${TONE_LABEL[p.tone]}`}</title>
              <circle r="1.7" className="rs-a-pinhalo" style={{ animationDelay: `${(i % 5) * 0.45}s` }} />
              <circle r="0.62" className="rs-a-pindot" />
              {p.count > 1 && (
                <text y="-1.05" className="rs-a-pinnum">{p.count}</text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="rs-a-maplegend">
        <span data-tone="plan"><i aria-hidden="true" />Planifiées <b className="tnum">{count("plan")}</b></span>
        <span data-tone="wait"><i aria-hidden="true" />À confirmer <b className="tnum">{count("wait")}</b></span>
        <span data-tone="late"><i aria-hidden="true" />Sans réponse <b className="tnum">{count("late")}</b></span>
        {unplaced > 0 && <span className="rs-a-legendnote">{unplaced} sans commune reconnue</span>}
        <small className="rs-a-credit">Littoral : Natural Earth · communes : GeoNames (CC BY 4.0)</small>
      </figcaption>
    </figure>
  );
}
