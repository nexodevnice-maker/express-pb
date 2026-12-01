import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { del, get, list, put, rename } from "@vercel/blob";
import { cacheLife, cacheTag } from "next/cache";
import type { Review } from "@/data/reviews";

/**
 * Stockage des avis — Vercel Blob, magasin privé `express-pb-avis` (ADR-036).
 *
 * `avis/publies/`    : affichés sur le site.
 * `avis/en-attente/` : refusés par le contrôle ou contrôle indisponible ;
 *                      publiables par Express PB via un lien signé.
 */

const PUBLISHED = "avis/publies/";
const PENDING = "avis/en-attente/";
const ID_PATTERN = /^\d{4}-\d{2}-\d{2}-[a-f0-9]{8}$/;

export type StoredReview = Review & {
  id: string;
  /** Date ISO de dépôt. */
  createdAt: string;
};

export type ModerationAction = "publier" | "retirer";

export function isStoreEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isValidId(id: string): boolean {
  return ID_PATTERN.test(id);
}

function pathFor(where: "publie" | "attente", id: string) {
  return `${where === "publie" ? PUBLISHED : PENDING}${id}.json`;
}

async function readReview(pathname: string): Promise<StoredReview | null> {
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result) return null;
  const text = await new Response(result.stream).text();
  return JSON.parse(text) as StoredReview;
}

/** Avis publiés, du plus récent au plus ancien. Mis en cache jusqu'au
    prochain `updateTag("avis")`. */
export async function getPublishedReviews(): Promise<StoredReview[]> {
  "use cache";
  cacheTag("avis");
  cacheLife("days");

  if (!isStoreEnabled()) return [];
  try {
    const { blobs } = await list({ prefix: PUBLISHED });
    const items = await Promise.all(blobs.map((b) => readReview(b.pathname)));
    return items
      .filter((r): r is StoredReview => r !== null)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    console.error("[avis] lecture impossible :", err);
    /* L'erreur doit rester ici : levée, elle ferait échouer le build. Mais une panne du
       stockage ne se garde que quelques minutes : les avis reviennent tout seuls. */
    cacheLife("minutes");
    return [];
  }
}

/** Enregistre un avis, publié ou en attente. */
export async function saveReview(
  review: Review,
  where: "publie" | "attente",
): Promise<StoredReview> {
  const createdAt = new Date().toISOString();
  const stored: StoredReview = {
    ...review,
    id: `${createdAt.slice(0, 10)}-${randomUUID().replace(/-/g, "").slice(0, 8)}`,
    createdAt,
  };
  await put(pathFor(where, stored.id), JSON.stringify(stored), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
  });
  return stored;
}

export async function getReview(
  id: string,
  where: "publie" | "attente",
): Promise<StoredReview | null> {
  if (!isValidId(id)) return null;
  try {
    return await readReview(pathFor(where, id));
  } catch {
    return null;
  }
}

/** Passe un avis en attente dans les avis publiés. */
export async function publishPending(id: string): Promise<void> {
  await rename(pathFor("attente", id), pathFor("publie", id), {
    access: "private",
    contentType: "application/json",
  });
}

export async function unpublish(id: string): Promise<void> {
  await del(pathFor("publie", id));
}

/* ── Liens signés ──────────────────────────────────────────────────────────
   La clé est dérivée du jeton Blob, qui ne quitte jamais le serveur : aucun
   secret supplémentaire à créer. Si le jeton change, les anciens liens
   cessent simplement de fonctionner. */

function signingKey(): string {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error("BLOB_READ_WRITE_TOKEN absent");
  return createHmac("sha256", token).update("express-pb:avis:v1").digest("hex");
}

export function sign(action: ModerationAction, id: string): string {
  return createHmac("sha256", signingKey())
    .update(`${action}:${id}`)
    .digest("base64url");
}

export function verify(
  action: ModerationAction,
  id: string,
  signature: string,
): boolean {
  if (!isValidId(id) || !signature) return false;
  const expected = Buffer.from(sign(action, id));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function moderationUrl(action: ModerationAction, id: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://express-pb.vercel.app";
  const params = new URLSearchParams({ action, id, sig: sign(action, id) });
  return `${base}/avis/moderer?${params.toString()}`;
}
