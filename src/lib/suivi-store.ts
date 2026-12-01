import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import { del, get, list, put } from "@vercel/blob";
import { cache } from "react";
import { business } from "@/config/business";
import { loyalty } from "@/data/offers";

/**
 * « Mon suivi » — stockage et sécurité (ADR-068).
 *
 * Tout vit dans le magasin Blob **privé** déjà utilisé par les avis :
 *
 *   suivi/demandes/<client>/<id>.json   une demande, son statut, son bonus
 *   suivi/parrainages/<parrain>/<id>.json  le lien filleul → parrain
 *   suivi/codes/<client>.json           le code à 6 chiffres en cours
 *   suivi/profils/<client>.json         nom, code de parrainage, parrain (ADR-076)
 *   suivi/parrains/<CODE>.json          à qui appartient un code de parrainage
 *   suivi/filleuls/<parrain>/<client>.json  un proche inscrit avec le lien
 *   suivi/fidelite/<parrain>/<client>.json  un client ramené, validé par Express PB
 *   suivi/recompenses/<client>/<id>.json    une récompense demandée (ADR-077)
 *   suivi/receptions/<client>.json      comment il reçoit ses gains, RIB chiffré (ADR-085)
 *   suivi/admin/auth.json               connexion à l'administration (ADR-080)
 *   suivi/adresses/<empreinte>.json     à quel espace mène une adresse changée (ADR-092)
 *   suivi/changements/<client>.json     le code d'un changement d'adresse en cours (ADR-092)
 *
 * `<client>` n'est jamais l'adresse e-mail en clair : c'est une empreinte
 * HMAC de l'adresse, calculée avec une clé qui ne quitte pas le serveur.
 * Lire la liste des fichiers ne révèle donc aucune adresse.
 *
 * C'est l'empreinte de la **première** adresse du client, et elle ne change plus :
 * un changement d'adresse ne déplace aucun fichier (voir `accountOf`).
 *
 * L'e-mail est obligatoire depuis ADR-084. Une demande plus ancienne, sans e-mail,
 * reste rangée sous `sans-email` : Express PB peut en
 * suivre le statut par l'e-mail de la demande, mais le client n'a pas
 * d'espace (il faut une adresse pour s'y connecter).
 */

const ROOT = "suivi/";
const DEMANDES = `${ROOT}demandes/`;
const PARRAINAGES = `${ROOT}parrainages/`;
const CODES = `${ROOT}codes/`;
const PROFILS = `${ROOT}profils/`;
const PARRAINS = `${ROOT}parrains/`;
const FILLEULS = `${ROOT}filleuls/`;
const FIDELITE = `${ROOT}fidelite/`;
const RECOMPENSES = `${ROOT}recompenses/`;
const RECEPTIONS = `${ROOT}receptions/`;
const ADRESSES = `${ROOT}adresses/`;
const CHANGEMENTS = `${ROOT}changements/`;
export const NO_EMAIL = "sans-email";

const ID_PATTERN = /^\d{4}-\d{2}-\d{2}-[a-f0-9]{8}$/;
const OWNER_PATTERN = /^(?:[A-Za-z0-9_-]{22}|sans-email)$/;

/** Durée de validité d'un code, nombre d'essais, délai entre deux envois. */
export const CODE_TTL_MS = 10 * 60 * 1000;
export const CODE_MAX_ATTEMPTS = 5;
export const CODE_RESEND_MS = 60 * 1000;
/** Durée d'une session « Mon suivi ». */
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type Status = "recue" | "confirmee" | "realisee" | "annulee";
export type InsuranceState = "a-declarer" | "declare" | "accord" | "paye" | "refus";
export type PartState = "a-commander" | "commandee" | "recue";
export const STATUSES: Status[] = ["recue", "confirmee", "realisee", "annulee"];

/** Ce qu'Express PB peut déclencher depuis l'e-mail d'une demande. */
export type StaffAction =
  | "confirmee"
  | "realisee"
  | "annulee"
  | "bonus-verse"
  | "parrainage-verse";

export const STAFF_ACTIONS: StaffAction[] = [
  "confirmee",
  "realisee",
  "annulee",
  "bonus-verse",
  "parrainage-verse",
];

export type Demande = {
  id: string;
  /** Empreinte de l'e-mail du client, ou `sans-email`. */
  owner: string;
  createdAt: string;
  email?: string;
  name: string;
  phone: string;
  serviceLabel: string;
  vehicle: string;
  plate?: string;
  glazing?: string;
  damage?: string;
  address: string;
  city?: string;
  wantedDate?: string;
  insured: string;
  insurer?: string;
  status: Status;
  history: { status: Status; at: string }[];
  /** Versement du bonus. Le mode n'est ici que pour les choix d'avant ADR-085 : il vit dans la réception. */
  payout: { mode: string | null; chosenAt?: string; paidAt?: string };
  /** Parrain éventuel : son empreinte (pour son espace) et son adresse
      (pour qu'Express PB sache à qui verser). */
  referrer?: { owner: string; email: string; name?: string; paidAt?: string };
  /** L'avis demandé après l'intervention (ADR-085) : déposé, ou « plus tard ». */
  review?: { doneAt?: string; dismissedAt?: string };
  /** Le rendez-vous fixé par Express PB (ADR-104) : jour et heure de Paris. */
  appointment?: Appointment;
  /** Le suivi de la prise en charge par l'assurance (ADR-104). */
  insurance?: InsuranceFile;
  /** Le vitrage commandé pour l'intervention (ADR-112). */
  part?: PartFile;
  /** L'alerte « demande oubliée » programmée chez Resend (ADR-104). */
  alert?: { id: string; at: string };
};

export type Appointment = {
  /** `AAAA-MM-JJ`. */
  date: string;
  /** `HH:MM`, heure de Paris. Absente : l'heure reste à fixer. */
  time?: string;
  setAt: string;
};

export type InsuranceFile = {
  state: InsuranceState;
  /** L'assureur, s'il diffère de ce que le client a indiqué. */
  insurer?: string;
  claimNumber?: string;
  /** En euros, telle que l'assureur l'annonce. */
  franchise?: number;
  note?: string;
  /** Dernière nouvelle : changement d'étape ou relance. */
  updatedAt: string;
  history: { state: InsuranceState | "relance"; at: string }[];
};

export type PartFile = {
  state: PartState;
  /** Le fournisseur chez qui le vitrage est commandé. */
  supplier?: string;
  /** La référence du vitrage, ou le numéro de commande, tels que notés par Express PB. */
  reference?: string;
  /** La livraison annoncée par le fournisseur, `AAAA-MM-JJ`. */
  expected?: string;
  note?: string;
  /** Dernier changement d'étape. */
  updatedAt: string;
  history: { state: PartState; at: string }[];
};

export function isStoreEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isValidId(id: string): boolean {
  return ID_PATTERN.test(id);
}

export function isValidOwner(owner: string): boolean {
  return OWNER_PATTERN.test(owner);
}

/* ── Clés ──────────────────────────────────────────────────────────────────
   Dérivées du jeton Blob, comme pour les avis (ADR-036) : aucun secret de
   plus à créer. Une clé par usage, pour qu'une signature valable ici ne le
   soit jamais ailleurs. */

function key(purpose: string): Buffer {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error("BLOB_READ_WRITE_TOKEN absent");
  return createHmac("sha256", token).update(`express-pb:suivi:${purpose}:v1`).digest();
}

function mac(purpose: string, value: string): string {
  return createHmac("sha256", key(purpose)).update(value).digest("base64url");
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Empreinte stable d'une adresse : 22 caractères, sans l'adresse. Pour savoir à quel
    espace mène une adresse, c'est `accountOf` : un client peut en avoir changé. */
export function ownerOf(email: string): string {
  return mac("email", normalizeEmail(email)).slice(0, 22);
}

/* ── Lecture / écriture ─────────────────────────────────────────────────── */

/** `null` : le fichier n'existe pas. Une panne de lecture, elle, lève une erreur. */
async function readJsonStrict<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result) return null;
  return JSON.parse(await new Response(result.stream).text()) as T;
}

async function readJson<T>(pathname: string): Promise<T | null> {
  try {
    return await readJsonStrict<T>(pathname);
  } catch {
    return null;
  }
}

async function writeJson(pathname: string, value: unknown): Promise<void> {
  await put(pathname, JSON.stringify(value), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  const index = requestIndex();
  index.added.add(pathname);
  index.removed.delete(pathname);
}

async function remove(pathname: string): Promise<void> {
  await del(pathname);
  const index = requestIndex();
  index.removed.add(pathname);
  index.added.delete(pathname);
}

/* ── Index du magasin (ADR-086) ──────────────────────────────────────────────
   Lister coûte une opération « avancée », la plus chère, et c'est ce qui avait fait
   suspendre le magasin sur Hobby : l'espace en faisait 5 par écran. Désormais, une
   seule liste de `suivi/` par affichage (1 000 fichiers par page), partagée par toutes
   les fonctions de la même requête, puis on filtre en mémoire.
   Ce qu'écrit ou efface la requête elle-même s'y ajoute : une action qui enregistre
   puis réaffiche voit son propre enregistrement. Hors d'une requête, `cache` ne
   mémorise rien : chaque appel relit le magasin, comme avant. */

type RequestIndex = {
  paths: Promise<Set<string>> | null;
  added: Set<string>;
  removed: Set<string>;
};

const requestIndex = cache(
  (): RequestIndex => ({ paths: null, added: new Set(), removed: new Set() }),
);

async function listStore(): Promise<Set<string>> {
  const paths = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: ROOT, limit: 1000, cursor });
    for (const b of page.blobs) paths.add(b.pathname);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return paths;
}

/** Tous les fichiers de `suivi/`, tels que cette requête les connaît. */
async function storePaths(): Promise<string[]> {
  const index = requestIndex();
  if (!index.paths) {
    /* Une panne n'est pas mémorisée : l'appel suivant réessaie. */
    index.paths = listStore().catch((err) => {
      index.paths = null;
      throw err;
    });
  }
  const listed = await index.paths;
  const all = new Set([...listed, ...index.added]);
  for (const p of index.removed) all.delete(p);
  return [...all];
}

async function pathsUnder(prefix: string): Promise<string[]> {
  return (await storePaths()).filter((p) => p.startsWith(prefix));
}

function demandePath(owner: string, id: string) {
  return `${DEMANDES}${owner}/${id}.json`;
}

export function newId(): string {
  const now = new Date().toISOString();
  return `${now.slice(0, 10)}-${randomUUID().replace(/-/g, "").slice(0, 8)}`;
}

export async function saveDemande(demande: Demande): Promise<void> {
  await writeJson(demandePath(demande.owner, demande.id), demande);
  if (demande.referrer) {
    await writeJson(`${PARRAINAGES}${demande.referrer.owner}/${demande.id}.json`, {
      owner: demande.owner,
      id: demande.id,
      createdAt: demande.createdAt,
    });
  }
}

export async function getDemande(owner: string, id: string): Promise<Demande | null> {
  if (!isValidOwner(owner) || !isValidId(id)) return null;
  return readJson<Demande>(demandePath(owner, id));
}

/** Les demandes d'un client, de la plus récente à la plus ancienne. */
export async function listDemandes(owner: string): Promise<Demande[]> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return [];
  const paths = await pathsUnder(`${DEMANDES}${owner}/`);
  const items = await Promise.all(paths.map((p) => readJson<Demande>(p)));
  return items
    .filter((d): d is Demande => d !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Cette adresse a-t-elle un espace ? Une demande, au moins un filleul (un parrain
    peut n'avoir jamais fait de demande lui-même), ou un profil. Une seule liste, et
    aucune lecture : c'est la question que pose chaque demande de code, anonyme. */
export async function hasAccount(owner: string): Promise<boolean> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return false;
  const own = `${DEMANDES}${owner}/`;
  const referred = `${PARRAINAGES}${owner}/`;
  const profil = `${PROFILS}${owner}.json`;
  return (await storePaths()).some((p) => p.startsWith(own) || p.startsWith(referred) || p === profil);
}

/** Retire une demande dont l'envoi a échoué : le client va la renvoyer, elle
    apparaîtrait en double dans son suivi. */
export async function deleteDemande(demande: Demande): Promise<void> {
  await remove(demandePath(demande.owner, demande.id));
  if (demande.referrer) {
    await remove(`${PARRAINAGES}${demande.referrer.owner}/${demande.id}.json`);
  }
}

/** Les demandes faites par des filleuls de ce client. */
export async function listFilleuls(owner: string): Promise<Demande[]> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return [];
  const paths = await pathsUnder(`${PARRAINAGES}${owner}/`);
  const links = await Promise.all(
    paths.map((p) => readJson<{ owner: string; id: string }>(p)),
  );
  const items = await Promise.all(
    links
      .filter((l): l is { owner: string; id: string } => l !== null)
      .map((l) => getDemande(l.owner, l.id)),
  );
  return items
    .filter((d): d is Demande => d !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Applique une action d'Express PB. `changed` est faux si elle était déjà
 * faite (double appui, lien rouvert) : rien n'est réécrit, et le client n'a
 * pas à être prévenu deux fois (ADR-070).
 */
export async function applyStaffAction(
  owner: string,
  id: string,
  action: StaffAction,
): Promise<{ demande: Demande; changed: boolean } | null> {
  const d = await getDemande(owner, id);
  if (!d) return null;
  const at = new Date().toISOString();
  if (action === "bonus-verse") {
    if (d.payout.paidAt) return { demande: d, changed: false };
    d.payout = { ...d.payout, paidAt: at };
  } else if (action === "parrainage-verse") {
    if (!d.referrer) return null;
    if (d.referrer.paidAt) return { demande: d, changed: false };
    d.referrer = { ...d.referrer, paidAt: at };
  } else {
    if (d.status === action) return { demande: d, changed: false };
    d.status = action;
    d.history = [...d.history, { status: action, at }];
  }
  await writeJson(demandePath(owner, id), d);
  return { demande: d, changed: true };
}

/**
 * Modifie une demande depuis Express Gestion (rendez-vous, assurance, alerte). Relit
 * le fichier juste avant d'écrire : on ne repose jamais une version périmée.
 */
export async function updateDemande(
  owner: string,
  id: string,
  change: (d: Demande) => Demande | null,
): Promise<Demande | null> {
  if (!isValidOwner(owner) || !isValidId(id)) return null;
  const d = await getDemande(owner, id);
  if (!d) return null;
  const next = change(structuredClone(d));
  if (!next) return null;
  await writeJson(demandePath(owner, id), next);
  return next;
}

/** Après l'intervention, l'avis est demandé à tous, une fois, sans condition (ADR-085). */
export const reviewDue = (d: Demande) => d.status === "realisee" && !d.review;

export async function markReview(
  owner: string,
  id: string,
  kind: "doneAt" | "dismissedAt",
): Promise<boolean> {
  const d = await getDemande(owner, id);
  if (!d || d.status !== "realisee") return false;
  await writeJson(demandePath(owner, id), {
    ...d,
    review: { ...d.review, [kind]: new Date().toISOString() },
  } satisfies Demande);
  return true;
}

/* ── Comment recevoir ses gains (ADR-085) ─────────────────────────────────────
   Un seul fichier par client, un seul choix pour tous ses gains. L'IBAN et le nom du
   titulaire sont chiffrés (AES-256-GCM), liés à ce client : copié sur un autre
   dossier, le contenu ne s'ouvre plus. Rien d'autre que les 4 derniers chiffres ne
   sort d'ici, sauf `revealRib`, que seul le panel appelle. */

type Reception = {
  mode: string;
  at: string;
  carte?: string;
  objet?: string;
  rib?: { sealed: string; last4: string; at: string };
};

/** Ce qu'un écran peut afficher : jamais le RIB. */
export type ReceptionView = { mode: string; at?: string; carte?: string; objet?: string; ribLast4?: string };

const toReceptionView = (r: Reception): ReceptionView => ({
  mode: r.mode,
  at: r.at,
  carte: r.carte,
  objet: r.objet,
  ribLast4: r.rib?.last4,
});

/** Le client a-t-il renseigné ce qu'il faut pour le mode choisi ? */
export function receptionReady(r: ReceptionView | null): boolean {
  if (!r) return false;
  if (r.mode === "virement") return Boolean(r.ribLast4);
  if (r.mode === "cheque-cadeau") return Boolean(r.carte);
  if (r.mode === "objet") return Boolean(r.objet);
  return false;
}

const receptionPath = (owner: string) => `${RECEPTIONS}${owner}.json`;

function sealRib(owner: string, value: { iban: string; holder: string }): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key("rib"), iv);
  cipher.setAAD(Buffer.from(owner));
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map((b) => b.toString("base64url")).join(".");
}

function openRib(owner: string, sealed: string): { iban: string; holder: string } | null {
  try {
    const [iv, tag, body] = sealed.split(".").map((part) => Buffer.from(part, "base64url"));
    const decipher = createDecipheriv("aes-256-gcm", key("rib"), iv);
    decipher.setAAD(Buffer.from(owner));
    decipher.setAuthTag(tag);
    return JSON.parse(Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8"));
  } catch {
    return null;
  }
}

/* Lecture stricte : en cas de panne, mieux vaut une erreur que d'afficher un ancien
   choix, ou d'écrire par-dessus un RIB qu'on n'a pas réussi à lire. */
export async function getReception(owner: string): Promise<ReceptionView | null> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return null;
  const r = await readJsonStrict<Reception>(receptionPath(owner));
  return r ? toReceptionView(r) : null;
}

/** Sans nouvel IBAN, celui déjà enregistré reste. `ribChanged` : le client doit en être averti. */
export async function saveReception(
  owner: string,
  input: { mode: string; carte?: string; objet?: string; iban?: string; holder?: string },
): Promise<{ ribChanged: boolean; last4?: string }> {
  const current = await readJsonStrict<Reception>(receptionPath(owner));
  const at = new Date().toISOString();
  const rib =
    input.iban && input.holder
      ? { sealed: sealRib(owner, { iban: input.iban, holder: input.holder }), last4: input.iban.slice(-4), at }
      : current?.rib;
  await writeJson(receptionPath(owner), {
    mode: input.mode,
    at,
    carte: input.carte ?? current?.carte,
    objet: input.objet ?? current?.objet,
    rib,
  } satisfies Reception);
  return { ribChanged: Boolean(input.iban && input.holder), last4: rib?.last4 };
}

export async function removeRib(owner: string): Promise<void> {
  const current = await readJsonStrict<Reception>(receptionPath(owner));
  if (!current?.rib) return;
  await writeJson(receptionPath(owner), { ...current, rib: undefined } satisfies Reception);
}

/** Le RIB en clair. À n'appeler que derrière une session d'administration. */
export async function revealRib(owner: string): Promise<{ iban: string; holder: string } | null> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return null;
  const r = await readJson<Reception>(receptionPath(owner));
  return r?.rib ? openRib(owner, r.rib.sealed) : null;
}

/** Plus aucun virement dû : le RIB n'a plus de raison d'être gardé. `true` s'il est effacé. */
export async function settleRib(owner: string): Promise<boolean> {
  const current = await readJsonStrict<Reception>(receptionPath(owner));
  if (!current?.rib) return false;
  const [demandes, rewards] = await Promise.all([listDemandes(owner), listRewards(owner)]);
  const due =
    rewards.some((r) => r.mode === "virement" && !r.paidAt) ||
    (current.mode === "virement" && demandes.some((d) => !d.payout.paidAt && d.status !== "annulee"));
  if (due) return false;
  await writeJson(receptionPath(owner), { ...current, rib: undefined } satisfies Reception);
  return true;
}

/* ── Parrainage par lien (ADR-076) ───────────────────────────────────────── */

export type Profil = {
  owner: string;
  /** L'adresse de connexion actuelle. */
  email: string;
  /** Peut être vide pour un parrain dont on ne connaît que l'adresse : lire avec `||`. */
  name: string;
  createdAt: string;
  /** Saisis par le client dans son espace (ADR-092) ; sinon, ceux de sa dernière demande. */
  phone?: string;
  address?: string;
  updatedAt?: string;
  /** Son code de parrainage, une fois créé. */
  code?: string;
  /** Qui l'a parrainé. Le premier lien utilisé reste : il n'est jamais remplacé. */
  parrain?: { owner: string; email: string; name: string; code: string; at: string };
};

export type ReferralCode = { owner: string; email: string; name: string; createdAt: string };
export type Inscrit = { owner: string; name: string; createdAt: string };

/* Sans 0, O, 1, I ni L : le code doit pouvoir se dicter au téléphone. */
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const REFERRAL_PATTERN = /^[2-9A-HJKMNP-Z]{8}$/;

/** « rs-7kq2 mx4p » redevient « 7KQ2MX4P » ; `null` si ce n'est pas un code. */
export function normalizeReferralCode(raw: string): string | null {
  const code = raw.toUpperCase().replace(/^RS(?=[-\s])/, "").replace(/[\s-]/g, "");
  return REFERRAL_PATTERN.test(code) ? code : null;
}

export async function getProfil(owner: string): Promise<Profil | null> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return null;
  return readJson<Profil>(`${PROFILS}${owner}.json`);
}

export async function getReferralCode(code: string): Promise<ReferralCode | null> {
  if (!REFERRAL_PATTERN.test(code)) return null;
  return readJson<ReferralCode>(`${PARRAINS}${code}.json`);
}

/** Le code de ce client : créé au premier appel, le même ensuite. */
export async function ensureReferralCode(
  owner: string,
  email: string,
  name: string,
): Promise<string> {
  const profil = await getProfil(owner);
  if (profil?.code) return profil.code;
  let code = "";
  do {
    code = Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
  } while (await getReferralCode(code));
  const createdAt = new Date().toISOString();
  await writeJson(`${PARRAINS}${code}.json`, { owner, email, name, createdAt } satisfies ReferralCode);
  await writeJson(`${PROFILS}${owner}.json`, {
    ...(profil ?? { owner, email, name, createdAt }),
    code,
  } satisfies Profil);
  return code;
}

/**
 * Inscrit un proche, une fois son adresse prouvée par le code à 6 chiffres.
 * `false` : il avait déjà un parrain, ou c'est le parrain lui-même.
 */
export async function attachParrain(
  owner: string,
  email: string,
  name: string,
  code: string,
  referral: ReferralCode,
): Promise<boolean> {
  if (owner === referral.owner) return false;
  const profil = await getProfil(owner);
  if (profil?.parrain) return false;
  const at = new Date().toISOString();
  await writeJson(`${PROFILS}${owner}.json`, {
    ...(profil ?? { owner, email: normalizeEmail(email), name, createdAt: at }),
    parrain: { owner: referral.owner, email: referral.email, name: referral.name, code, at },
  } satisfies Profil);
  await writeJson(`${FILLEULS}${referral.owner}/${owner}.json`, {
    owner,
    name,
    createdAt: at,
  } satisfies Inscrit);
  return true;
}

/** Les proches inscrits avec le lien de ce client. */
export async function listInscrits(owner: string): Promise<Inscrit[]> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return [];
  const paths = await pathsUnder(`${FILLEULS}${owner}/`);
  const items = await Promise.all(paths.map((p) => readJson<Inscrit>(p)));
  return items
    .filter((i): i is Inscrit => i !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* ── Carte de fidélité (ADR-077) ─────────────────────────────────────────────
   Un fichier par client ramené : écrire deux fois le même ne compte qu'une fois,
   même si Express PB touche deux fois le bouton. Le solde se recalcule à chaque
   lecture : il n'existe aucun compteur à corrompre. */

export type LoyaltyCredit = {
  key: string;
  filleulOwner: string;
  filleulName: string;
  demandeId: string;
  at: string;
  /** Ajout ou retrait à la main (ADR-104) : points, positifs ou négatifs, et motif.
      Absent : un parrainage, qui vaut `loyalty.pointsPerClient`. */
  points?: number;
  reason?: string;
};

/** Un mouvement fait à la main dans Express Gestion, et non un parrainage. */
export const isManualCredit = (c: LoyaltyCredit) => c.points !== undefined;
export const creditPoints = (c: LoyaltyCredit) => c.points ?? loyalty.pointsPerClient;

export type LoyaltyReward = {
  id: string;
  at: string;
  mode: string;
  points: number;
  paidAt?: string;
  /** L'enseigne ou l'objet demandé, tel qu'au moment de la demande (ADR-085). */
  detail?: string;
  ribLast4?: string;
};

export type PendingCredit = {
  key: string;
  parrainOwner: string;
  parrainName: string;
  filleulOwner: string;
  filleulName: string;
  demandeId: string;
  serviceLabel: string;
};

const KEY_PATTERN = /^(?:[A-Za-z0-9_-]{22}|d-\d{4}-\d{2}-\d{2}-[a-f0-9]{8}|m-[a-f0-9]{12})$/;
const REWARD_PATTERN = /^[a-f0-9]{12}$/;

/** Un mois de calendrier : du 31 janvier, on arrive au 28 février, pas en mars. */
function addMonths(iso: string, months: number): number {
  const d = new Date(iso);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.getTime();
}

/**
 * Le solde, recalculé en rejouant l'historique dans l'ordre. Les points sont
 * perdus si plus d'un mois passe sans nouveau parrainage validé. Ce qui a déjà
 * été demandé reste dû : la demande a retiré ces points avant leur expiration.
 * Un ajout à la main compte comme un parrainage pour la validité ; un retrait,
 * lui, ne prolonge rien (ADR-104).
 */
export function loyaltyState(
  credits: LoyaltyCredit[],
  rewards: LoyaltyReward[],
  now = Date.now(),
): { balance: number; expiresAt?: string; expired: boolean } {
  const events = [
    ...credits.map((c) => ({ at: c.at, points: creditPoints(c), credit: creditPoints(c) > 0 })),
    ...rewards.map((r) => ({ at: r.at, points: -r.points, credit: false })),
  ].sort((x, y) => x.at.localeCompare(y.at));

  let balance = 0;
  let last: string | undefined;
  let expired = false;
  const lapse = (time: number) => {
    if (last && balance > 0 && time > addMonths(last, loyalty.validityMonths)) {
      balance = 0;
      expired = true;
    }
  };
  for (const e of events) {
    lapse(new Date(e.at).getTime());
    balance += e.points;
    if (e.credit) last = e.at;
  }
  lapse(now);
  return {
    balance,
    expired: expired && balance === 0,
    expiresAt:
      balance > 0 && last
        ? new Date(addMonths(last, loyalty.validityMonths)).toISOString()
        : undefined,
  };
}

export const loyaltyBalance = (
  credits: LoyaltyCredit[],
  rewards: LoyaltyReward[],
  now?: number,
) => loyaltyState(credits, rewards, now).balance;

/** Le nom et l'adresse d'un client, d'après ce que le site connaît de lui. */
export async function contactOf(owner: string): Promise<{ email?: string; name?: string }> {
  const [profil, demandes, filleuls] = await Promise.all([
    getProfil(owner),
    listDemandes(owner),
    listFilleuls(owner),
  ]);
  const referred = filleuls.find((f) => f.referrer?.email)?.referrer;
  return {
    email: profil?.email ?? demandes.find((d) => d.email)?.email ?? referred?.email,
    name: profil?.name || demandes[0]?.name || referred?.name,
  };
}

/** La clé d'un client ramené : son empreinte, ou sa demande s'il n'a pas d'e-mail. */
export const creditKey = (d: Demande) => (d.owner === NO_EMAIL ? `d-${d.id}` : d.owner);

/**
 * Un client ramené compte si sa demande est passée par le parrainage et si son
 * vitrage est remplacé : la condition du parrainage (`offers.ts`). Une réparation
 * d'impact ne remplace pas de vitrage, et un parrainage déjà versé avec l'ancien
 * bouton de l'e-mail ne paie pas deux fois.
 */
export const isCountable = (d: Demande) =>
  Boolean(d.referrer) &&
  !d.referrer?.paidAt &&
  d.status === "realisee" &&
  d.serviceLabel !== "Réparation d'impact";

export async function listCredits(owner: string): Promise<LoyaltyCredit[]> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return [];
  const paths = await pathsUnder(`${FIDELITE}${owner}/`);
  const items = await Promise.all(paths.map((p) => readJson<LoyaltyCredit>(p)));
  return items
    .filter((c): c is LoyaltyCredit => c !== null)
    .sort((a, b) => b.at.localeCompare(a.at));
}

export async function listRewards(owner: string): Promise<LoyaltyReward[]> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return [];
  const paths = await pathsUnder(`${RECOMPENSES}${owner}/`);
  const items = await Promise.all(paths.map((p) => readJson<LoyaltyReward>(p)));
  return items
    .filter((r): r is LoyaltyReward => r !== null)
    .sort((a, b) => b.at.localeCompare(a.at));
}

/**
 * Ce qu'Express PB peut valider en scannant cette carte : les clients que le
 * titulaire a ramenés, et le titulaire lui-même s'il a été parrainé. La carte du
 * parrain comme celle du proche, chez qui Express PB se trouve, font l'affaire.
 */
export async function pendingCredits(holder: string): Promise<PendingCredit[]> {
  const [ramenes, own] = await Promise.all([listFilleuls(holder), listDemandes(holder)]);
  const candidates = [...ramenes, ...own].filter(isCountable);
  const seen = new Set<string>();
  const pending: PendingCredit[] = [];
  const credited = new Map<string, Set<string>>();
  for (const d of candidates) {
    const key = creditKey(d);
    if (seen.has(key) || !d.referrer) continue;
    seen.add(key);
    const parrain = d.referrer.owner;
    if (!credited.has(parrain)) {
      credited.set(parrain, new Set((await listCredits(parrain)).map((c) => c.key)));
    }
    if (credited.get(parrain)?.has(key)) continue;
    pending.push({
      key,
      parrainOwner: parrain,
      parrainName: d.referrer.name ?? (await contactOf(parrain)).name ?? d.referrer.email,
      filleulOwner: d.owner,
      filleulName: d.name,
      demandeId: d.id,
      serviceLabel: d.serviceLabel,
    });
  }
  return pending;
}

/**
 * Compte un client ramené. Tout est revérifié sur la demande elle-même : un
 * formulaire trafiqué ne peut pas créer de points. `null` : conditions non remplies.
 */
export async function creditClient(
  filleulOwner: string,
  demandeId: string,
): Promise<{ parrain: string; created: boolean } | null> {
  const d = await getDemande(filleulOwner, demandeId);
  if (!d || !d.referrer || !isCountable(d)) return null;
  const parrain = d.referrer.owner;
  if (!isValidOwner(parrain) || parrain === NO_EMAIL || parrain === d.owner) return null;
  const key = creditKey(d);
  const path = `${FIDELITE}${parrain}/${key}.json`;
  if (await readJson<LoyaltyCredit>(path)) return { parrain, created: false };
  await writeJson(path, {
    key,
    filleulOwner: d.owner,
    filleulName: d.name,
    demandeId: d.id,
    at: new Date().toISOString(),
  } satisfies LoyaltyCredit);
  return { parrain, created: true };
}

/**
 * Ajoute ou retire des points à la main (ADR-104). Le solde ne descend jamais
 * sous zéro : `"solde"` si le retrait dépasse ce qu'il reste.
 */
export async function adjustPoints(
  owner: string,
  delta: number,
  reason: string,
): Promise<{ balance: number; expiresAt?: string } | "solde" | null> {
  if (!isValidOwner(owner) || owner === NO_EMAIL) return null;
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 1000) return null;
  const motive = reason.trim().slice(0, 120);
  if (!motive) return null;
  const [credits, rewards] = await Promise.all([listCredits(owner), listRewards(owner)]);
  if (loyaltyBalance(credits, rewards) + delta < 0) return "solde";
  const credit: LoyaltyCredit = {
    key: `m-${randomUUID().replace(/-/g, "").slice(0, 12)}`,
    filleulOwner: "",
    filleulName: motive,
    demandeId: "",
    at: new Date().toISOString(),
    points: delta,
    reason: motive,
  };
  await writeJson(`${FIDELITE}${owner}/${credit.key}.json`, credit);
  const after = loyaltyState([...credits, credit], rewards);
  return { balance: after.balance, expiresAt: after.expiresAt };
}

export async function undoCredit(parrain: string, key: string): Promise<boolean> {
  if (!isValidOwner(parrain) || !KEY_PATTERN.test(key)) return false;
  const path = `${FIDELITE}${parrain}/${key}.json`;
  if (!(await readJson<LoyaltyCredit>(path))) return false;
  await remove(path);
  return true;
}

/** Le client demande ses euros, pour tout son solde : les points sont retirés tout de suite. */
export async function requestReward(owner: string, reception: ReceptionView | null): Promise<LoyaltyReward | null> {
  if (!reception || !receptionReady(reception)) return null;
  const { mode } = reception;
  if (!loyalty.rewardModes.some((m) => m.id === mode)) return null;
  const [credits, rewards] = await Promise.all([listCredits(owner), listRewards(owner)]);
  const points = loyaltyBalance(credits, rewards);
  if (points < loyalty.pointsPerClient) return null;
  const reward: LoyaltyReward = {
    id: randomUUID().replace(/-/g, "").slice(0, 12),
    at: new Date().toISOString(),
    mode,
    points,
    detail: mode === "objet" ? reception.objet : mode === "cheque-cadeau" ? reception.carte : undefined,
    ribLast4: mode === "virement" ? reception.ribLast4 : undefined,
  };
  await writeJson(`${RECOMPENSES}${owner}/${reward.id}.json`, reward);
  return reward;
}

export async function markRewardPaid(owner: string, id: string): Promise<boolean> {
  if (!isValidOwner(owner) || !REWARD_PATTERN.test(id)) return false;
  const path = `${RECOMPENSES}${owner}/${id}.json`;
  const reward = await readJson<LoyaltyReward>(path);
  if (!reward) return false;
  if (!reward.paidAt) {
    await writeJson(path, { ...reward, paidAt: new Date().toISOString() } satisfies LoyaltyReward);
  }
  return true;
}

export type OverviewRow = {
  demande: Demande;
  state: "sans-parrain" | "impact" | "annulee" | "attente" | "a-valider" | "compte" | "verse";
  parrainName?: string;
};

export type RewardRow = { owner: string; reward: LoyaltyReward; name?: string; email?: string };

export type ParrainRow = {
  owner: string;
  name: string;
  card: string;
  credits: LoyaltyCredit[];
  rewards: LoyaltyReward[];
};

export type AdminData = {
  rows: OverviewRow[];
  rewards: RewardRow[];
  parrains: ParrainRow[];
  /** Ce qu'on sait d'un client : son nom et son adresse. */
  contacts: Map<string, { name?: string; email?: string }>;
  credits: Map<string, LoyaltyCredit[]>;
  receptions: Map<string, ReceptionView>;
};

/** Lit par paquets : assez vite, sans saturer le magasin. */
async function readAll<T>(paths: string[]): Promise<(T | null)[]> {
  const out: (T | null)[] = [];
  for (let i = 0; i < paths.length; i += 24) {
    out.push(...(await Promise.all(paths.slice(i, i + 24).map((p) => readJson<T>(p)))));
  }
  return out;
}

/**
 * Tout ce que le panel affiche, en une seule liste du magasin puis une lecture
 * groupée (ADR-081). Chaque écran en déduit ce qu'il montre : plus de relecture
 * client par client.
 */
export async function loadAdminData(limit = 200): Promise<AdminData> {
  const paths = await storePaths();

  const under = (prefix: string) => paths.filter((p) => p.startsWith(prefix));
  const ownerIn = (prefix: string, p: string) => p.slice(prefix.length).split("/")[0];
  const name = (p: string) => p.slice(p.lastIndexOf("/") + 1);
  /* Le nom du fichier commence par la date : les plus récentes, sans tout lire. */
  const demandePaths = under(DEMANDES)
    .sort((a, b) => name(b).localeCompare(name(a)))
    .slice(0, limit);
  const creditPaths = under(FIDELITE);
  const rewardPaths = under(RECOMPENSES);
  const profilPaths = under(PROFILS);
  const codePaths = under(PARRAINS);
  const receptionPaths = under(RECEPTIONS);

  const [demandesRaw, creditsRaw, rewardsRaw, profils, codes, receptionsRaw] = await Promise.all([
    readAll<Demande>(demandePaths),
    readAll<LoyaltyCredit>(creditPaths),
    readAll<LoyaltyReward>(rewardPaths),
    readAll<Profil>(profilPaths),
    readAll<ReferralCode>(codePaths),
    readAll<Reception>(receptionPaths),
  ]);
  const receptions = new Map<string, ReceptionView>();
  receptionsRaw.forEach((r, i) => {
    if (r) receptions.set(name(receptionPaths[i]).replace(/\.json$/, ""), toReceptionView(r));
  });

  /* Le panel lit le même choix que le client, y compris sur une demande plus récente
     que ce choix. Un bonus déjà versé garde le mode de son versement. */
  const demandes = demandesRaw
    .filter((d): d is Demande => d !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((d) => {
      const chosen = receptions.get(d.owner);
      return chosen && !d.payout.paidAt ? { ...d, payout: { ...d.payout, mode: chosen.mode } } : d;
    });

  const credits = new Map<string, LoyaltyCredit[]>();
  creditsRaw.forEach((c, i) => {
    if (!c) return;
    const owner = ownerIn(FIDELITE, creditPaths[i]);
    credits.set(owner, [...(credits.get(owner) ?? []), c]);
  });
  for (const list of credits.values()) list.sort((a, b) => b.at.localeCompare(a.at));

  const rewardsBy = new Map<string, LoyaltyReward[]>();
  rewardsRaw.forEach((r, i) => {
    if (!r) return;
    const owner = ownerIn(RECOMPENSES, rewardPaths[i]);
    rewardsBy.set(owner, [...(rewardsBy.get(owner) ?? []), r]);
  });

  /* Du plus sûr au moins sûr : le profil, le code, la demande, ce qu'en dit un proche. */
  const contacts = new Map<string, { name?: string; email?: string }>();
  const learn = (owner: string, known: { name?: string; email?: string }) => {
    const current = contacts.get(owner) ?? {};
    contacts.set(owner, { name: current.name || known.name, email: current.email || known.email });
  };
  for (const p of profils) if (p) learn(p.owner, p);
  for (const c of codes) if (c) learn(c.owner, c);
  for (const d of demandes) if (d.owner !== NO_EMAIL) learn(d.owner, d);
  for (const d of demandes) if (d.referrer) learn(d.referrer.owner, d.referrer);

  const rows: OverviewRow[] = demandes.map((d) => {
    if (d.status === "annulee") return { demande: d, state: "annulee" };
    if (d.serviceLabel === "Réparation d'impact") return { demande: d, state: "impact" };
    if (!d.referrer) return { demande: d, state: "sans-parrain" };
    const parrain = d.referrer.owner;
    const counted = (credits.get(parrain) ?? []).some((c) => c.key === creditKey(d));
    return {
      demande: d,
      parrainName: d.referrer.name ?? contacts.get(parrain)?.name ?? d.referrer.email,
      state: counted ? "compte" : d.referrer.paidAt ? "verse" : d.status === "realisee" ? "a-valider" : "attente",
    };
  });

  const rewards: RewardRow[] = [...rewardsBy]
    .flatMap(([owner, list]) =>
      list.map((reward) => ({ owner, reward, ...contacts.get(owner) })),
    )
    .sort((a, b) => b.reward.at.localeCompare(a.reward.at));

  /* Tous ceux qui ont un code de parrainage, ou déjà des points. */
  const owners = new Set<string>([
    ...codes.flatMap((c) => (c ? [c.owner] : [])),
    ...credits.keys(),
  ]);
  const parrains: ParrainRow[] = [...owners].map((owner) => ({
    owner,
    name: contacts.get(owner)?.name ?? "Client",
    card: cardToken(owner),
    credits: credits.get(owner) ?? [],
    rewards: rewardsBy.get(owner) ?? [],
  }));

  return { rows, rewards, parrains, contacts, credits, receptions };
}

/** Ce que montre la fiche d'une carte. */
export function adminCard(data: AdminData, holder: string) {
  const pending: PendingCredit[] = data.rows
    .filter(
      (r) =>
        r.state === "a-valider" &&
        (r.demande.referrer?.owner === holder || r.demande.owner === holder),
    )
    .map((r) => ({
      key: creditKey(r.demande),
      parrainOwner: r.demande.referrer?.owner ?? holder,
      parrainName: r.parrainName ?? "Parrain",
      filleulOwner: r.demande.owner,
      filleulName: r.demande.name,
      demandeId: r.demande.id,
      serviceLabel: r.demande.serviceLabel,
    }));
  return {
    name: data.contacts.get(holder)?.name ?? "Client",
    credits: data.credits.get(holder) ?? [],
    rewards: data.rewards.filter((r) => r.owner === holder),
    pending,
    orphans: data.rows
      .filter(
        (r) =>
          r.state === "sans-parrain" &&
          r.demande.status === "realisee" &&
          r.demande.owner !== holder,
      )
      .map((r) => r.demande),
  };
}

/**
 * Rattache après coup une demande au parrain dont Express PB a scanné la carte.
 * Jamais une demande qui a déjà un parrain, ni la demande du parrain lui-même.
 */
export async function attachParrainToDemande(
  owner: string,
  id: string,
  parrain: string,
): Promise<boolean> {
  if (!isValidOwner(parrain) || parrain === NO_EMAIL || parrain === owner) return false;
  const d = await getDemande(owner, id);
  if (!d || d.referrer) return false;
  const contact = await contactOf(parrain);
  if (!contact.email) return false;
  await saveDemande({
    ...d,
    referrer: { owner: parrain, email: contact.email, name: contact.name },
  });
  return true;
}

/** Le QR ne porte que l'empreinte du client et sa signature : aucune donnée lisible. */
export const cardToken = (owner: string) => `${owner}.${mac("carte", owner).slice(0, 16)}`;

export function ownerFromCard(token: string): string | null {
  const [owner, sig] = token.split(".");
  if (!owner || !sig || !isValidOwner(owner) || owner === NO_EMAIL) return null;
  return same(sig, mac("carte", owner).slice(0, 16)) ? owner : null;
}

export function cardUrl(owner: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://express-pb.vercel.app";
  return `${base}/mon-suivi/scan?c=${encodeURIComponent(cardToken(owner))}`;
}

/* ── Connexion à l'administration (ADR-080) ─────────────────────────────────
   Une seule adresse autorisée. Le code n'est jamais stocké en clair, ne sert
   qu'une fois, et ne vaut que dans le navigateur qui l'a demandé. Tout l'état est
   dans le magasin, pas en mémoire : il vaut pour tous les serveurs à la fois. */

export const ADMIN_COOKIE = "__Host-rs_admin";
export const ADMIN_CHALLENGE_COOKIE = "__Host-rs_admin_defi";
export const ADMIN_SESSION_MS = 24 * 60 * 60 * 1000;
/** Depuis l'appli « Express Gestion » posée sur l'écran d'accueil (ADR-102) : 30 jours. */
export const ADMIN_APP_SESSION_MS = 30 * 24 * 60 * 60 * 1000;
export const ADMIN_CODE_TTL_MS = 10 * 60 * 1000;
const ADMIN_CODE_RESEND_MS = 60 * 1000;
const ADMIN_CODE_DIGITS = 8;
const ADMIN_CODE_ATTEMPTS = 3;
/* Au-delà de 6 codes faux en une heure, plus rien ne passe pendant une heure. */
const ADMIN_MAX_FAILURES = 6;
const ADMIN_LOCK_MS = 60 * 60 * 1000;

const ADMIN_AUTH = `${ROOT}admin/auth.json`;

type AdminAuth = {
  /** Empreinte du code, liée au navigateur qui l'a demandé. */
  hash?: string;
  expiresAt?: number;
  sentAt?: number;
  attempts?: number;
  failures?: number;
  failSince?: number;
  lockedUntil?: number;
  /** Change à chaque déconnexion : toutes les sessions en cours tombent. */
  generation?: number;
};

export function isAdminEmail(email: string): boolean {
  return same(mac("admin-email", normalizeEmail(email)), mac("admin-email", normalizeEmail(business.adminEmail)));
}

export async function issueAdminCode(
  now = Date.now(),
): Promise<{ code: string; challenge: string } | { retry: number } | { locked: true }> {
  const auth = (await readJson<AdminAuth>(ADMIN_AUTH)) ?? {};
  if (auth.lockedUntil && now < auth.lockedUntil) return { locked: true };
  if (auth.sentAt && now - auth.sentAt < ADMIN_CODE_RESEND_MS) {
    return { retry: ADMIN_CODE_RESEND_MS - (now - auth.sentAt) };
  }
  const code = String(randomInt(0, 10 ** ADMIN_CODE_DIGITS)).padStart(ADMIN_CODE_DIGITS, "0");
  const challenge = randomUUID();
  /* Un nouveau code remplace l'ancien. */
  await writeJson(ADMIN_AUTH, {
    ...auth,
    hash: mac("admin-code", `${challenge}:${code}`),
    expiresAt: now + ADMIN_CODE_TTL_MS,
    sentAt: now,
    attempts: 0,
  } satisfies AdminAuth);
  return { code, challenge };
}

export type AdminCodeCheck = "ok" | "faux" | "bloque";

export async function checkAdminCode(
  code: string,
  challenge: string | undefined,
  now = Date.now(),
): Promise<AdminCodeCheck> {
  const auth = (await readJson<AdminAuth>(ADMIN_AUTH)) ?? {};
  if (auth.lockedUntil && now < auth.lockedUntil) return "bloque";

  const valid =
    Boolean(auth.hash && challenge && auth.expiresAt && now <= auth.expiresAt) &&
    (auth.attempts ?? 0) < ADMIN_CODE_ATTEMPTS &&
    same(auth.hash as string, mac("admin-code", `${challenge}:${code}`));

  if (valid) {
    await writeJson(ADMIN_AUTH, { generation: auth.generation ?? 0 } satisfies AdminAuth);
    return "ok";
  }

  /* Un code faux compte, et use le code en cours comme le total de l'heure. */
  const recent = auth.failSince && now - auth.failSince < ADMIN_LOCK_MS;
  const failures = (recent ? (auth.failures ?? 0) : 0) + 1;
  const locked = failures >= ADMIN_MAX_FAILURES;
  await writeJson(ADMIN_AUTH, {
    ...auth,
    attempts: (auth.attempts ?? 0) + 1,
    failures: locked ? 0 : failures,
    failSince: recent ? auth.failSince : now,
    lockedUntil: locked ? now + ADMIN_LOCK_MS : undefined,
    ...(locked ? { hash: undefined, expiresAt: undefined } : {}),
  } satisfies AdminAuth);
  return locked ? "bloque" : "faux";
}

export async function adminSessionToken(now = Date.now(), duration = ADMIN_SESSION_MS): Promise<string> {
  const auth = await readJson<AdminAuth>(ADMIN_AUTH);
  const payload = `${auth?.generation ?? 0}.${now + duration}`;
  return `${payload}.${mac("admin-session", payload)}`;
}

export async function readAdminSession(token: string | undefined, now = Date.now()): Promise<boolean> {
  if (!token) return false;
  const [generation, exp, sig] = token.split(".");
  if (!generation || !exp || !sig) return false;
  if (!same(sig, mac("admin-session", `${generation}.${exp}`))) return false;
  if (Number(exp) < now) return false;
  const auth = await readJson<AdminAuth>(ADMIN_AUTH);
  return String(auth?.generation ?? 0) === generation;
}

/** Déconnecte tous les appareils d'un coup, y compris les autres personnes connectées. */
export async function revokeAdminSessions(): Promise<void> {
  const auth = (await readJson<AdminAuth>(ADMIN_AUTH)) ?? {};
  await writeJson(ADMIN_AUTH, { ...auth, generation: (auth.generation ?? 0) + 1 } satisfies AdminAuth);
}

/** L'adresse du panel, ou de la fiche d'une carte. Ouvrir ne connecte jamais. */
export function adminUrl(card?: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://express-pb.vercel.app";
  if (!card) return `${base}/administration/sso`;
  return `${base}/administration/sso/carte?c=${encodeURIComponent(card)}`;
}

/* ── Adresse de connexion et coordonnées (ADR-092) ───────────────────────────
   L'espace garde l'empreinte de sa première adresse pour identifiant : changer
   d'adresse ne déplace ni demande, ni point, ni RIB (chiffré avec cet identifiant), ni
   carte (son QR le porte), et les liens des e-mails déjà envoyés restent bons.
   `adresses/<empreinte>.json` dit à quel espace mène une adresse ; sans ce fichier,
   elle mène à l'espace de même empreinte, comme avant.
   L'ancienne adresse est redirigée vers un espace neuf et vide : elle n'ouvre plus
   rien, et peut resservir pour une nouvelle demande sans rien voir de l'ancien espace. */

type Adresse = { owner: string; at: string };

const adressePath = (hash: string) => `${ADRESSES}${hash}.json`;
const profilPath = (owner: string) => `${PROFILS}${owner}.json`;
const changePath = (owner: string) => `${CHANGEMENTS}${owner}.json`;

/** À quel espace mène cette empreinte d'adresse. Lecture stricte : en cas de panne,
    l'ancienne adresse d'un client ne doit pas rouvrir son espace par défaut. */
async function accountOfHash(hash: string): Promise<string> {
  const link = await readJsonStrict<Adresse>(adressePath(hash));
  return link && isValidOwner(link.owner) && link.owner !== NO_EMAIL ? link.owner : hash;
}

/** L'espace auquel mène une adresse e-mail. Partout où l'on part d'une adresse tapée,
    c'est lui qu'il faut, pas `ownerOf`. Une lecture simple, sans liste du magasin. */
export function accountOf(email: string): Promise<string> {
  return accountOfHash(ownerOf(email));
}

/** Un identifiant d'espace neuf, de la même forme qu'une empreinte (22 caractères). */
const freshOwner = () => randomBytes(16).toString("base64url");

/** Le profil d'un client qui n'en avait pas : son adresse et son nom, d'après ses demandes. */
async function newProfil(owner: string, at: string): Promise<Profil> {
  const contact = await contactOf(owner);
  if (!contact.email) throw new Error("Adresse du client introuvable");
  return { owner, email: normalizeEmail(contact.email), name: contact.name ?? "", createdAt: at };
}

export type ProfilInput = { name: string; phone: string; address: string };

/**
 * Le client corrige ses coordonnées. Elles valent aussi pour ses demandes en cours :
 * c'est là qu'Express PB les lit pour l'appeler et venir. Une demande terminée ou
 * annulée garde ce qui était vrai à l'époque. Renvoie les demandes en cours modifiées,
 * telles qu'avant : Express PB doit en être prévenu.
 */
export async function updateProfil(
  owner: string,
  input: ProfilInput,
): Promise<{ changed: Demande[]; email: string }> {
  const at = new Date().toISOString();
  const profil = (await readJsonStrict<Profil>(profilPath(owner))) ?? (await newProfil(owner, at));
  await writeJson(profilPath(owner), { ...profil, ...input, updatedAt: at } satisfies Profil);

  const changed: Demande[] = [];
  for (const d of await listDemandes(owner)) {
    if (d.status !== "recue" && d.status !== "confirmee") continue;
    if (d.name === input.name && d.phone === input.phone && d.address === input.address) continue;
    await writeJson(demandePath(owner, d.id), {
      ...d,
      ...input,
      /* La ville venait de la suggestion d'adresse : elle ne vaut plus pour une autre adresse. */
      city: d.address === input.address ? d.city : undefined,
    } satisfies Demande);
    changed.push(d);
  }

  /* Le nom que voient les proches sur la page du lien de parrainage. */
  if (profil.code && profil.name !== input.name) {
    const path = `${PARRAINS}${profil.code}.json`;
    const referral = await readJsonStrict<ReferralCode>(path);
    if (referral) await writeJson(path, { ...referral, name: input.name } satisfies ReferralCode);
  }
  return { changed, email: profil.email };
}

type EmailChange = { email: string; hash: string; expiresAt: number; sentAt: number; attempts: number };

/** Un code pour prouver que la nouvelle adresse est bien à lui. Un nouveau remplace
    l'ancien, mais pas plus d'un par minute, quelle que soit l'adresse visée. */
export async function issueEmailChange(
  owner: string,
  email: string,
): Promise<{ code: string } | { retry: number }> {
  const now = Date.now();
  const current = await readJson<EmailChange>(changePath(owner));
  if (current && now - current.sentAt < CODE_RESEND_MS) {
    return { retry: CODE_RESEND_MS - (now - current.sentAt) };
  }
  const target = normalizeEmail(email);
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await writeJson(changePath(owner), {
    email: target,
    hash: mac("email-change", `${owner}:${target}:${code}`),
    expiresAt: now + CODE_TTL_MS,
    sentAt: now,
    attempts: 0,
  } satisfies EmailChange);
  return { code };
}

export type EmailChangeCheck = { result: "ok"; email: string } | { result: "faux" | "expire" | "bloque" };

/** Vérifie le code. Juste, il reste en place jusqu'à la fin de `changeEmail`, qui
    l'efface : une panne entre les deux se rattrape en touchant de nouveau le bouton. */
export async function checkEmailChange(owner: string, code: string): Promise<EmailChangeCheck> {
  const record = await readJsonStrict<EmailChange>(changePath(owner));
  if (!record || Date.now() > record.expiresAt) return { result: "expire" };
  if (record.attempts >= CODE_MAX_ATTEMPTS) return { result: "bloque" };
  if (same(record.hash, mac("email-change", `${owner}:${record.email}:${code}`))) {
    return { result: "ok", email: record.email };
  }
  const attempts = record.attempts + 1;
  await writeJson(changePath(owner), { ...record, attempts } satisfies EmailChange);
  return { result: attempts >= CODE_MAX_ATTEMPTS ? "bloque" : "faux" };
}

/**
 * Change l'adresse de connexion, une fois la nouvelle prouvée par son code.
 * `"pris"` : cette adresse mène déjà à un autre espace qui a des données ; deux
 * clients ne se fusionnent pas sans Express PB.
 * L'ancienne adresse n'est retirée qu'à la fin : une panne au milieu la laisse valable.
 */
export async function changeEmail(owner: string, email: string): Promise<{ previous?: string } | "pris"> {
  const target = normalizeEmail(email);
  const targetHash = ownerOf(target);
  const reached = await accountOfHash(targetHash);
  if (reached !== owner && (await hasAccount(reached))) return "pris";

  const at = new Date().toISOString();
  const profil = (await readJsonStrict<Profil>(profilPath(owner))) ?? (await newProfil(owner, at));
  const previous = profil.email;

  await writeJson(adressePath(targetHash), { owner, at } satisfies Adresse);
  await writeJson(profilPath(owner), { ...profil, email: target, updatedAt: at } satisfies Profil);

  /* Express PB écrit au client à l'adresse de sa demande, y compris pour l'avis. */
  for (const d of await listDemandes(owner)) {
    if (d.email !== target) await writeJson(demandePath(owner, d.id), { ...d, email: target } satisfies Demande);
  }
  /* Un proche qui s'inscrit avec son lien le fait savoir à cette adresse. */
  if (profil.code) {
    const path = `${PARRAINS}${profil.code}.json`;
    const referral = await readJsonStrict<ReferralCode>(path);
    if (referral) await writeJson(path, { ...referral, email: target } satisfies ReferralCode);
  }

  /* Enfin, les anciennes adresses : l'actuelle, et celle d'origine si elle mène encore
     ici. Un code de connexion demandé avec l'ancienne juste avant ne vaut plus. */
  for (const hash of new Set([ownerOf(previous), owner])) {
    if (hash !== targetHash && (await accountOfHash(hash)) === owner) {
      await writeJson(adressePath(hash), { owner: freshOwner(), at } satisfies Adresse);
    }
  }
  await remove(`${CODES}${owner}.json`).catch(() => undefined);
  await remove(changePath(owner)).catch(() => undefined);
  return { previous: previous !== target ? previous : undefined };
}

/* ── Code à 6 chiffres ──────────────────────────────────────────────────── */

type CodeRecord = {
  hash: string;
  expiresAt: number;
  sentAt: number;
  attempts: number;
};

/** `retry` : millisecondes à attendre avant de pouvoir redemander un code. */
export async function issueCode(
  owner: string,
): Promise<{ code: string } | { retry: number }> {
  const path = `${CODES}${owner}.json`;
  const now = Date.now();
  const current = await readJson<CodeRecord>(path);
  if (current && now - current.sentAt < CODE_RESEND_MS) {
    return { retry: CODE_RESEND_MS - (now - current.sentAt) };
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await writeJson(path, {
    hash: mac("code", `${owner}:${code}`),
    expiresAt: now + CODE_TTL_MS,
    sentAt: now,
    attempts: 0,
  } satisfies CodeRecord);
  return { code };
}

export type CodeCheck = "ok" | "faux" | "expire" | "bloque";

/** Vérifie un code. Un code juste est consommé ; un code faux use un essai. */
export async function checkCode(owner: string, code: string): Promise<CodeCheck> {
  const path = `${CODES}${owner}.json`;
  const record = await readJson<CodeRecord>(path);
  if (!record || Date.now() > record.expiresAt) return "expire";
  if (record.attempts >= CODE_MAX_ATTEMPTS) return "bloque";
  if (same(record.hash, mac("code", `${owner}:${code}`))) {
    await remove(path);
    return "ok";
  }
  const attempts = record.attempts + 1;
  await writeJson(path, { ...record, attempts });
  return attempts >= CODE_MAX_ATTEMPTS ? "bloque" : "faux";
}

/* ── Session ─────────────────────────────────────────────────────────────── */

export const SESSION_COOKIE = "rs_suivi";

export function sessionToken(owner: string): string {
  const exp = Date.now() + SESSION_TTL_MS;
  return `${owner}.${exp}.${mac("session", `${owner}.${exp}`)}`;
}

/** L'empreinte du client connecté, ou `null`. */
export function readSession(token: string | undefined): string | null {
  if (!token) return null;
  const [owner, exp, sig] = token.split(".");
  if (!owner || !exp || !sig || !isValidOwner(owner)) return null;
  if (!same(sig, mac("session", `${owner}.${exp}`))) return null;
  if (Number(exp) < Date.now()) return null;
  return owner;
}

/* ── Liens signés pour Express PB ─────────────────────────────────────────── */

export function signStaff(owner: string, id: string, action: StaffAction): string {
  return mac("staff", `${owner}:${id}:${action}`);
}

export function verifyStaff(
  owner: string,
  id: string,
  action: string,
  sig: string,
): action is StaffAction {
  if (!STAFF_ACTIONS.includes(action as StaffAction)) return false;
  if (!isValidOwner(owner) || !isValidId(id) || !sig) return false;
  return same(sig, signStaff(owner, id, action as StaffAction));
}

export function staffUrl(owner: string, id: string, action: StaffAction): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://express-pb.vercel.app";
  const params = new URLSearchParams({
    c: owner,
    id,
    action,
    sig: signStaff(owner, id, action),
  });
  return `${base}/mon-suivi/statut?${params.toString()}`;
}
