// Données d'essai : un client avec 2 demandes, un filleul, un inscrit, des points, une récompense.
import { createHmac } from "node:crypto";
import fs from "node:fs";
const token = process.env.BLOB_READ_WRITE_TOKEN;
const key = (p) => createHmac("sha256", token).update(`express-pb:suivi:${p}:v1`).digest();
const mac = (p, v) => createHmac("sha256", key(p)).update(v).digest("base64url");
const ownerOf = (e) => mac("email", e).slice(0, 22);
const A = ownerOf("client-a@example.com"), B = ownerOf("filleul-b@example.com");
const now = new Date().toISOString();
const dem = (owner, id, extra = {}) => ({ id, owner, createdAt: now, email: owner === A ? "client-a@example.com" : "filleul-b@example.com", name: owner === A ? "Client A" : "Filleul B", phone: "0600000000", serviceLabel: "Remplacement de pare-brise", vehicle: "Test", address: "Test", insured: "oui", status: "realisee", history: [{ status: "recue", at: now }], payout: { mode: null }, ...extra });
const seed = {
  [`suivi/demandes/${A}/2026-11-01-aaaaaaaa.json`]: dem(A, "2026-11-01-aaaaaaaa"),
  [`suivi/demandes/${A}/2026-11-02-bbbbbbbb.json`]: dem(A, "2026-11-02-bbbbbbbb", { status: "recue" }),
  [`suivi/demandes/${B}/2026-11-02-cccccccc.json`]: dem(B, "2026-11-02-cccccccc", { referrer: { owner: A, email: "client-a@example.com", name: "Client A" } }),
  [`suivi/parrainages/${A}/2026-11-02-cccccccc.json`]: { owner: B, id: "2026-11-02-cccccccc", createdAt: now },
  [`suivi/filleuls/${A}/${B}.json`]: { owner: B, name: "Filleul B", createdAt: now },
  [`suivi/fidelite/${A}/${B}.json`]: { key: B, filleulOwner: B, filleulName: "Filleul B", demandeId: "2026-11-02-cccccccc", at: now },
  [`suivi/recompenses/${A}/aaaaaaaaaaaa.json`]: { id: "aaaaaaaaaaaa", at: now, mode: "objet", points: 1, detail: "Test" },
  [`suivi/receptions/${A}.json`]: { mode: "objet", at: now, objet: "Un objet de test" },
};
for (let i = 0; i < 40; i++) seed[`suivi/demandes/autre${String(i).padStart(17, "0")}/2026-10-0${i % 9 + 1}-${String(i).padStart(8, "0")}.json`] = { id: "x" };
fs.writeFileSync(process.argv[2], JSON.stringify(Object.fromEntries(Object.entries(seed).map(([k, v]) => [k, JSON.stringify(v)]))));
const exp = Date.now() + 86400000;
console.log(`${A}.${exp}.${mac("session", `${A}.${exp}`)}`);
