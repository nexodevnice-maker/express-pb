/**
 * NAP unique d'Express PB (Express Pare-Brise) — source de vérité unique (invariant 2).
 * Aucun téléphone, aucune adresse, aucun e-mail en dur ailleurs dans le code.
 *
 * Règle : tout ce qui n'a pas été confirmé par le client reste en `[PLACEHOLDER]`
 * et s'affiche comme un manque, jamais comme une donnée (ADR-003).
 *
 * ⚠️ Ce fichier est importé côté client : il ne doit JAMAIS contenir de secret
 * ni l'adresse de réception des demandes (celle-ci vit dans LEAD_EMAIL_TO).
 */

export const PLACEHOLDER = "À remplir" as const;

export const business = {
  /** Nom de marque — strictement identique partout (invariant 1). */
  name: "Express PB",
  /**
   * Autres graphies sous lesquelles on cherche la marque. Lues par les données
   * structurées (`alternateName`), jamais affichées. « Express Vitrage » est le
   * nom écrit sur le logo fourni : à confirmer avec le client.
   */
  alternateNames: ["Express Pare-Brise", "EXPRESS PB", "Express-PB", "Express Vitrage"],
  /** Signature (proposée, à valider par le client). Jamais utilisée comme titre principal. */
  tagline: "Votre pare-brise, en express",
  /** Ce que fait l'entreprise, dans ses propres termes. */
  activity:
    "Pare-brise, vitres latérales, lunette arrière et optiques, réparés ou remplacés chez vous. Recalibrage ADAS",

  /** Un seul numéro : appel ET WhatsApp. ⚠️ À fournir par le client. */
  phone: {
    display: PLACEHOLDER as string,
    /** Format international pour href="tel:" (vide tant que non fourni). */
    tel: "" as string,
    /** Format wa.me (sans + ni espaces), vide tant que non fourni. */
    whatsapp: "" as string,
  },

  /** Horaires. ⚠️ À fournir par le client. */
  hours: {
    short: PLACEHOLDER as string,
    /** Les jours seuls, pour une phrase. */
    days7: "horaires à remplir" as string,
    long: "aux horaires à remplir" as string,
    /** Format schema.org / Google Business (vide tant que non fourni). */
    days: [] as string[],
    opens: "" as string,
    closes: "" as string,
  },

  /**
   * Zone d'intervention : l'Île-de-France, donnée par l'utilisateur le
   * 2026-12-01. Si `zoneProvided` repasse à faux, la recherche de ville, la
   * carte et les pages villes sont masquées et la zone s'affiche « à remplir ».
   * `mainCity` porte ici la région : aucune ville principale n'a été donnée.
   */
  zoneProvided: true as boolean,
  mainCity: { name: "Île-de-France", at: "en Île-de-France", slug: "", dept: "" },

  areas: [
    { code: "75", label: "Paris", article: "" },
    { code: "77", label: "Seine-et-Marne", article: "la" },
    { code: "78", label: "Yvelines", article: "les" },
    { code: "91", label: "Essonne", article: "l'" },
    { code: "92", label: "Hauts-de-Seine", article: "les" },
    { code: "93", label: "Seine-Saint-Denis", article: "la" },
    { code: "94", label: "Val-de-Marne", article: "le" },
    { code: "95", label: "Val-d'Oise", article: "le" },
  ] as { code: string; label: string; article: string }[],

  /** Mentions légales. ⚠️ Tout est à fournir par le client (Kbis). */
  legal: {
    legalName: PLACEHOLDER as string,
    legalForm: PLACEHOLDER as string,
    shareCapital: PLACEHOLDER as string,
    rcs: PLACEHOLDER as string,
    siren: PLACEHOLDER as string,
    siret: PLACEHOLDER as string,
    vatNumber: PLACEHOLDER as string,
    addressStreet: PLACEHOLDER as string,
    addressPostalCode: PLACEHOLDER as string,
    addressCity: PLACEHOLDER as string,
    publicationManager: PLACEHOLDER as string,
    craftRegister: PLACEHOLDER as string,
    insurancePro: PLACEHOLDER as string,
    consumerMediator: PLACEHOLDER as string,
    /** Coordonnées du siège, pour les données structurées. Jamais affichées. */
    geo: null as { latitude: number; longitude: number } | null,
  },

  /** E-mail affiché publiquement. ⚠️ À fournir. */
  publicEmail: PLACEHOLDER as string,
  /** La seule adresse qui peut recevoir un code de connexion à l'administration. ⚠️ À fournir. */
  adminEmail: PLACEHOLDER as string,

  /** Fiche Google Business : `null` tant qu'elle n'existe pas. */
  googleBusinessUrl: null as string | null,
  googleReviewUrl: null as string | null,

  directories: {
    pagesJaunes: null as string | null,
    bingPlaces: null as string | null,
    applePlans: null as string | null,
  },

  /** Comptes officiels (données structurées uniquement). Aucun connu. */
  socials: {} as Record<string, string>,

  /** Domaine de production : aucun pour l'instant (site sur *.vercel.app). */
  domain: null as string | null,
} as const;

/** Lien WhatsApp avec un message pré-rempli court et utile. */
export function whatsappHref(message?: string): string {
  /* Numéro non fourni : le lien ne mène nulle part plutôt que vers un faux numéro. */
  if (!business.phone.whatsapp) return "/contact";
  const base = `https://wa.me/${business.phone.whatsapp}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

/** Lien d'appel (vers la page contact tant que le numéro n'est pas fourni). */
export const telHref = business.phone.tel ? `tel:${business.phone.tel}` : "/contact";

/** « a, b et c » : une énumération en français, quel que soit le nombre. */
export function joinFr(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}`;
}

/** Libellé affiché tant que la zone d'intervention n'est pas fournie. */
const ZONE_TODO = "zone d'intervention à remplir";

/** La zone en liste, pour un libellé (« Zone d'intervention : … »). */
export const areasSentence = business.zoneProvided
  ? `${business.mainCity.name} : ${joinFr(business.areas.map((a) => `${a.label} (${a.code})`))}`
  : "À remplir";

/** La zone dans une phrase : « en Île-de-France ». */
export const areasIn = business.zoneProvided
  ? business.mainCity.at
  : `dans sa zone d'intervention (à remplir)`;

/** La forme courte, telle qu'on la dit (« le 75, le 77… et le 95 »). */
const COUNT_WORDS = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"];
export const areaCodesSpoken = !business.zoneProvided
  ? ZONE_TODO
  : business.areas.length > 3
    ? `ses ${COUNT_WORDS[business.areas.length] ?? business.areas.length} départements`
    : joinFr(business.areas.map((a) => `le ${a.code}`));

/** Vrai seulement quand l'information a été fournie. */
export function isProvided(value: string): boolean {
  return value !== PLACEHOLDER && value.trim().length > 0;
}

/**
 * Le site est-il publiable au sens de la LCEN ?
 *
 * Tant que la raison sociale, le RCS, l'adresse du siège et le responsable
 * de la publication manquent, le site reste accessible (pour relecture) mais
 * **non indexable** : il ne doit pas remonter dans un moteur de recherche
 * avant d'être conforme. Le jour où ces champs sont remplis, l'indexation
 * s'active toute seule, sans toucher au code. Le RCS remplace le SIRET depuis
 * le 2026-11-03 : c'est ce que la LCEN demande à une société, et ce que donne le Kbis.
 */
export function isLegallyPublishable(): boolean {
  const { legal } = business;
  return [
    legal.legalName,
    legal.rcs,
    legal.addressStreet,
    legal.addressPostalCode,
    legal.addressCity,
    legal.publicationManager,
  ].every(isProvided);
}
