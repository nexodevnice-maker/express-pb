/**
 * Lire et contrôler un IBAN (ADR-085). Rien d'autre ici : ce fichier sert aussi au
 * navigateur, pour dire tout de suite qu'un chiffre a été mal recopié.
 */

/** « fr76 3000-6000… » redevient « FR7630006000… ». */
export function normalizeIban(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Par groupes de quatre, comme sur un RIB. */
export function formatIban(raw: string): string {
  return normalizeIban(raw).replace(/(.{4})(?=.)/g, "$1 ");
}

/** La clé de contrôle (norme ISO 13616) : elle repère une faute de frappe, pas un compte fermé. */
export function isValidIban(raw: string): boolean {
  const iban = normalizeIban(raw);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  const moved = iban.slice(4) + iban.slice(0, 4);
  let rest = 0;
  for (const char of moved) {
    const digits = char >= "A" ? String(char.charCodeAt(0) - 55) : char;
    for (const digit of digits) rest = (rest * 10 + Number(digit)) % 97;
  }
  return rest === 1;
}
