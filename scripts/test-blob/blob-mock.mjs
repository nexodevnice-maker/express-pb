// Faux magasin Vercel Blob en mémoire, pour les tests (LESSONS_LEARNED : jamais le vrai).
// Compte chaque opération dans $BLOB_MOCK_LOG.
import fs from "node:fs";
const g = globalThis;
if (!g.__blobMock) {
  const seedFile = process.env.BLOB_MOCK_SEED;
  const data = new Map(seedFile ? Object.entries(JSON.parse(fs.readFileSync(seedFile, "utf8"))) : []);
  g.__blobMock = { data };
}
const store = g.__blobMock.data;
const log = (op, path) => { if (process.env.BLOB_MOCK_LOG) fs.appendFileSync(process.env.BLOB_MOCK_LOG, `${op}\t${path}\n`); };
export async function list({ prefix = "", limit = 1000, cursor } = {}) {
  log("list", prefix);
  const all = [...store.keys()].filter((k) => k.startsWith(prefix)).sort();
  const start = cursor ? Number(cursor) : 0;
  const page = all.slice(start, start + limit);
  const hasMore = start + limit < all.length;
  return { blobs: page.map((pathname) => ({ pathname, url: "mock://" + pathname, size: store.get(pathname).length, uploadedAt: new Date() })), hasMore, cursor: hasMore ? String(start + limit) : undefined, folders: [] };
}
export async function get(pathname) {
  log("get", pathname);
  if (!store.has(pathname)) return null;
  return { stream: new Blob([store.get(pathname)]).stream(), blob: { pathname } };
}
export async function put(pathname, body) {
  log("put", pathname);
  store.set(pathname, typeof body === "string" ? body : String(body));
  return { pathname, url: "mock://" + pathname };
}
export async function del(pathname) {
  for (const p of [].concat(pathname)) { log("del", p); store.delete(p); }
}
export async function rename(from, to) { log("rename", from); store.set(to, store.get(from)); store.delete(from); return { pathname: to }; }
export async function head(pathname) { log("head", pathname); return store.has(pathname) ? { pathname } : null; }
