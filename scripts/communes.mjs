/**
 * Régénère `src/data/communes.ts` depuis l'API officielle du découpage
 * administratif (geo.api.gouv.fr). À relancer si la zone change : `node scripts/communes.mjs`.
 */
import { writeFileSync } from "node:fs";

const DEPTS = ["75", "77", "78", "91", "92", "93", "94", "95"];
const rows = [];
for (const dept of DEPTS) {
  const res = await fetch(
    `https://geo.api.gouv.fr/departements/${dept}/communes?fields=nom,codesPostaux,population`,
  );
  if (!res.ok) throw new Error(`${dept} : ${res.status}`);
  for (const c of await res.json()) {
    rows.push({ name: c.nom, codes: c.codesPostaux, population: c.population ?? 0 });
  }
}
/* Les plus peuplées d'abord : ce sont elles qu'on propose en premier. */
rows.sort((a, b) => b.population - a.population);

const lines = rows.map((r) => `  ${JSON.stringify(`${r.name}|${r.codes.join(",")}`)},`);
writeFileSync(
  new URL("../src/data/communes.ts", import.meta.url),
  `/**
 * Toutes les communes de la zone d'intervention (ADR-074) : Alpes-Maritimes,
 * Var et Bouches-du-Rhône. Express PB intervient dans chacune d'elles.
 *
 * Fichier généré par \`scripts/communes.mjs\` depuis geo.api.gouv.fr : ne pas
 * le modifier à la main. « Nom|codes postaux », les plus peuplées d'abord.
 */

const RAW = [
${lines.join("\n")}
];

export type Commune = { name: string; dept: string; codes: string[] };

export const communes: Commune[] = RAW.map((row) => {
  const [name, codes] = row.split("|");
  const list = codes.split(",");
  return { name, dept: list[0].slice(0, 2), codes: list };
});

/** Les quartiers que tout le monde cherche, et qui ne sont pas des communes. */
export const communeAliases: Record<string, string> = {
  "juan les pins": "Antibes",
  "cap d antibes": "Antibes",
  "golfe juan": "Vallauris",
  "la bocca": "Cannes",
  "cannes la bocca": "Cannes",
  "sophia antipolis": "Valbonne",
  "les issambres": "Roquebrune-sur-Argens",
  "port grimaud": "Grimaud",
  "les lecques": "Saint-Cyr-sur-Mer",
  "les milles": "Aix-en-Provence",
};

/** Les villes les plus peuplées d'un département, pour la liste de l'accueil. */
export const mainCommunes = (dept: string, count: number): Commune[] =>
  communes.filter((c) => c.dept === dept).slice(0, count);
`,
);
console.log(rows.length, "communes");
