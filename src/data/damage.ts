/**
 * Ce qu'il faut savoir pour commander le bon vitrage (ADR-050).
 *
 * Trois questions, et trois seulement : quel vitrage, quel dégât, et ce qui
 * se trouve derrière le pare-brise. Ce dernier point n'est pas un détail —
 * deux pare-brise d'un même modèle ne sont pas le même article selon qu'il y
 * a une caméra, un capteur de pluie ou un affichage tête haute. C'est la
 * cause numéro un d'un déplacement pour rien.
 */

export const GLAZINGS = [
  { value: "pare-brise", label: "Pare-brise", hint: "La vitre avant" },
  { value: "laterale", label: "Vitre latérale", hint: "Portière avant ou arrière" },
  { value: "lunette", label: "Lunette arrière", hint: "La vitre du coffre" },
  /* Confirmé par Express PB le 2026-10-30 : « tous les vitrages automobiles,
     […] et optiques avant/arrière ». */
  { value: "optique", label: "Optique de phare", hint: "Phare ou feu, avant ou arrière" },
] as const;

export const DAMAGES = [
  { value: "impact", label: "Un impact", hint: "Un éclat, un point" },
  { value: "fissure", label: "Une fissure", hint: "Un trait qui court" },
] as const;

/**
 * Les équipements logés derrière un pare-brise. Ce sont des options
 * automobiles standard, pas des prestations d'Express PB : les énumérer
 * n'engage rien et évite de commander le mauvais article.
 */
export const EQUIPMENT = [
  {
    value: "camera",
    label: "Caméra d'aide à la conduite",
    hint: "Un boîtier derrière le rétroviseur",
  },
  {
    value: "pluie",
    label: "Capteur de pluie",
    hint: "Les essuie-glaces se déclenchent seuls",
  },
  {
    value: "chauffant",
    label: "Pare-brise chauffant",
    hint: "De fins fils dans le verre",
  },
  {
    value: "tete-haute",
    label: "Affichage tête haute",
    hint: "La vitesse projetée sur la vitre",
  },
] as const;

/** Réponse exclusive : la cocher décoche tout le reste. */
export const EQUIPMENT_UNKNOWN = "inconnu";

export type Glazing = (typeof GLAZINGS)[number]["value"];
export type Damage = (typeof DAMAGES)[number]["value"];

/**
 * Le besoin se **déduit** du vitrage et du dégât : on ne pose pas deux fois
 * la même question (ADR-034). Un impact sur un pare-brise se répare ; une
 * fissure, ou tout autre vitrage, se remplace.
 */
export function serviceFrom(glazing: string, damage: string): string {
  if (glazing === "laterale" || glazing === "lunette" || glazing === "optique")
    return "vitrage";
  if (glazing !== "pare-brise") return "";
  if (damage === "impact") return "impact";
  if (damage === "fissure") return "remplacement";
  return "";
}

/** L'inverse, pour les liens entrants `?besoin=…` (ADR-022). */
export function glazingFrom(service?: string): { glazing: string; damage: string } {
  if (service === "impact") return { glazing: "pare-brise", damage: "impact" };
  /* « remplacement » ne dit pas si c'est une fissure ou un gros impact : on
     pré-remplit le vitrage, on laisse la question du dégât ouverte. */
  if (service === "remplacement") return { glazing: "pare-brise", damage: "" };
  if (service === "vitrage") return { glazing: "", damage: "" };
  return { glazing: "", damage: "" };
}
