import { communeAliases, communes, type Commune } from "@/data/communes";

/**
 * Recherche d'une commune de la zone (ADR-074). « mouans sartoux »,
 * « Mouans-Sartoux », « 06370 » ou « St Raphael » doivent tous aboutir : une
 * faute de frappe ne doit jamais envoyer un client de la zone chez un partenaire.
 */

/** Sans accents, sans tirets, « st » devient « saint ». */
export function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/[-'’.]/g, " ")
    .replace(/\bst\b/g, "saint")
    .replace(/\bste\b/g, "sainte")
    .replace(/\s+/g, " ")
    .trim();
}

/** « la seyne sur mer » se cherche aussi sans son article. */
const bare = (value: string) => value.replace(/^(?:le|la|les|l) /, "");

const INDEX = communes.map((c) => ({ c, key: fold(c.name), short: bare(fold(c.name)) }));

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        next[j - 1] + 1,
        row[j] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    row = next;
  }
  return row[b.length];
}

/** La commune désignée par ce qu'on a tapé, ou rien si elle est hors zone. */
export function findCommune(raw: string): Commune | undefined {
  const postal = raw.match(/\b\d{5}\b/)?.[0];
  if (postal) return communes.find((c) => c.codes.includes(postal));

  /* « Marseille 8e », « Marseille 8ème » : l'arrondissement ne compte pas. */
  const q = fold(raw).replace(/ \d+\s?(?:e|er|eme)?$/, "");
  if (q.length < 2) return undefined;

  const alias = communeAliases[q];
  if (alias) return communes.find((c) => c.name === alias);

  const exact = INDEX.find((x) => x.key === q || x.short === bare(q));
  if (exact) return exact.c;

  /* Une faute de frappe : seulement si une seule commune est assez proche. */
  if (q.length < 5) return undefined;
  const tolerance = q.length < 9 ? 1 : 2;
  const close = INDEX.filter(
    (x) => Math.abs(x.key.length - q.length) <= tolerance && distance(x.key, q) <= tolerance,
  );
  return close.length === 1 ? close[0].c : undefined;
}

/** Les suggestions du champ : d'abord ce qui commence pareil. */
export function suggestCommunes(raw: string, count = 5): Commune[] {
  const q = fold(raw);
  if (q.length < 2) return [];
  if (/^\d+$/.test(q)) {
    return communes.filter((c) => c.codes.some((code) => code.startsWith(q))).slice(0, count);
  }
  const starts = INDEX.filter((x) => x.key.startsWith(q) || x.short.startsWith(q));
  const contains = INDEX.filter(
    (x) => !x.key.startsWith(q) && !x.short.startsWith(q) && x.key.includes(q),
  );
  return [...starts, ...contains].slice(0, count).map((x) => x.c);
}
