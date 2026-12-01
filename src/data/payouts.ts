/**
 * Comment recevoir ses gains (bonus « jusqu'à [montant à remplir] », parrainage, carte de
 * fidélité), au choix du client dans son espace (ADR-068, ADR-085). Un seul choix
 * pour tous ses gains : il renseigne ce qu'il faut, une fois.
 *
 * Règle n°1 de CLAUDE.md : seul ce qui est confirmé s'affiche. Les modes ont été
 * fixés par Express PB le 2026-11-01.
 */

export type PayoutMode = {
  id: string;
  label: string;
  detail: string;
  enabled: boolean;
};

export const payoutModes: PayoutMode[] = [
  {
    id: "virement",
    label: "Virement bancaire",
    detail: "Sur le compte de votre RIB.",
    enabled: true,
  },
  {
    /* L'identifiant reste : il est déjà enregistré sur des demandes. */
    id: "cheque-cadeau",
    label: "Carte cadeau",
    detail: "À l'enseigne que vous souhaitez.",
    enabled: true,
  },
  {
    id: "objet",
    label: "Un objet de cette valeur",
    detail: "Celui que vous voulez.",
    enabled: true,
  },
];

export const activePayoutModes = payoutModes.filter((m) => m.enabled);

export function payoutLabel(id: string | null | undefined): string | null {
  return payoutModes.find((m) => m.id === id)?.label ?? null;
}
