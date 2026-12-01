/**
 * Assureurs les plus courants, simple aide à la saisie (ADR-040, ADR-061).
 * L'ordre compte : les huit premiers sont proposés en un toucher.
 * La liste n'engage rien : on peut toujours taper un autre nom.
 */
export const INSURERS = [
  "AXA",
  "MAIF",
  "Macif",
  "MAAF",
  "Matmut",
  "GMF",
  "Allianz",
  "Groupama",
  "MMA",
  "Generali",
  "Direct Assurance",
  "Pacifica",
  "L'olivier",
  "Crédit Agricole",
  "Banque Populaire",
  "Société Générale",
] as const;

/** Combien d'assureurs en pastilles, au-dessus du champ. */
export const QUICK_INSURERS = 8;
