import { business, isProvided } from "@/config/business";
import { siteUrl } from "@/config/site";
import { services } from "@/data/services";
import { villes } from "@/data/villes";
import type { FaqItem } from "@/data/faq";

/**
 * Données structurées schema.org (ADR-087, complétées par ADR-088). Tout vient
 * du NAP unique (`business.ts`) : rien n'est écrit deux fois, rien n'est inventé.
 * Pas d'`aggregateRating` : une note auto-déclarée est interdite par Google
 * tant qu'elle ne vient pas d'avis réels affichés (CONFORMITE §5).
 */

export const BUSINESS_ID = () => `${siteUrl()}/#entreprise`;
export const WEBSITE_ID = () => `${siteUrl()}/#site`;

const abs = (path: string) => `${siteUrl()}${path}`;

/** Une date de contenu (AAAA-MM-JJ) en date et heure avec fuseau, comme le demande Google (ADR-091). */
const isoDate = (day: string) => `${day}T12:00:00+01:00`;

/**
 * Le premier titre qui tient dans ce que Google affiche (≈ 60 caractères,
 * ADR-088) ; à défaut, le dernier proposé. Du plus complet au plus court.
 */
export function fitTitle(...candidates: string[]): string {
  return candidates.find((t) => t.length <= 60) ?? candidates[candidates.length - 1];
}

/**
 * La première description qui tient dans ce que Google affiche (≈ 155
 * caractères, ADR-088) ; à défaut, la dernière proposée.
 */
export function fitDescription(...candidates: string[]): string {
  return candidates.find((t) => t.length <= 155) ?? candidates[candidates.length - 1];
}

/** « 132 042 920 » → « 132042920 » : la forme attendue par les registres. */
const sirenDigits = (siren: string) => siren.replace(/\D/g, "");

/** L'entreprise vue comme auteur et éditeur : nommée, pas seulement référencée. */
const businessRef = () => ({ "@type": "AutoRepair", "@id": BUSINESS_ID(), name: business.name, url: abs("/") });

/** Les profils réels de l'entreprise ailleurs sur le web : fiche Google, annuaires renseignés, comptes officiels. */
export function profileUrls(): string[] {
  return [
    business.googleBusinessUrl,
    ...Object.values(business.directories),
    ...Object.values(business.socials),
  ].filter(
    (u): u is string => typeof u === "string" && u.length > 0,
  );
}

export function localBusinessSchema() {
  const { legal } = business;
  return {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    "@id": BUSINESS_ID(),
    name: business.name,
    alternateName: [...business.alternateNames],
    ...(isProvided(legal.legalName) ? { legalName: legal.legalName } : {}),
    /* Le SIREN distingue Express PB de ses éventuels homonymes
       (ADR-107). ISO 6523, code 0002 = répertoire SIRENE. */
    ...(isProvided(legal.siren)
      ? {
          identifier: { "@type": "PropertyValue", propertyID: "SIREN", value: sirenDigits(legal.siren) },
          iso6523Code: `0002:${sirenDigits(legal.siren)}`,
        }
      : {}),
    url: abs("/"),
    logo: abs("/brand/app-512.png"),
    image: abs("/brand/app-512.png"),
    description: `${business.activity}.`,
    slogan: business.tagline,
    telephone: business.phone.tel,
    ...(isProvided(business.publicEmail) ? { email: business.publicEmail } : {}),
    address: {
      "@type": "PostalAddress",
      ...(isProvided(legal.addressStreet) ? { streetAddress: legal.addressStreet } : {}),
      ...(isProvided(legal.addressPostalCode) ? { postalCode: legal.addressPostalCode } : {}),
      ...(isProvided(legal.addressCity) ? { addressLocality: legal.addressCity } : {}),
      addressCountry: "FR",
    },
    ...(legal.geo ? { geo: { "@type": "GeoCoordinates", latitude: legal.geo.latitude, longitude: legal.geo.longitude } } : {}),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: business.phone.tel,
      contactType: "customer service",
      availableLanguage: "French",
      areaServed: "FR",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: business.hours.opens,
        closes: business.hours.closes,
      },
    ],
    /* Les départements, puis les villes qui ont leur page : toutes desservies (ADR-074). */
    /* Nice en tête (ADR-109), puis les départements, puis les autres villes. */
    areaServed: [
      { "@type": "AdministrativeArea", name: business.mainCity.name },
      ...business.areas.map((a) => ({
        "@type": "AdministrativeArea",
        name: `${a.label} (${a.code})`,
      })),
      ...villes
        .filter((v) => v.name !== business.mainCity.name)
        .map((v) => ({ "@type": "City", name: v.name })),
    ],
    knowsAbout: [
      "Remplacement de pare-brise",
      "Réparation d'impact de pare-brise",
      "Vitre latérale",
      "Lunette arrière",
      "Recalibrage de caméra ADAS",
      "Assurance bris de glace",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Interventions sur vitrage automobile",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.detail },
      })),
    },
    /* La fiche Google relie l'entreprise du site à celle de Maps (ADR-090). */
    ...(profileUrls().length ? { sameAs: profileUrls() } : {}),
    ...(business.googleBusinessUrl ? { hasMap: business.googleBusinessUrl } : {}),
  };
}

/** Le site lui-même : c'est ce que Google lit pour afficher « Express PB » comme nom de site. */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID(),
    name: business.name,
    /* Google choisit le nom de site d'après `name` ; les autres graphies l'aident
       à ne pas retomber sur le domaine (2026-11-04). */
    alternateName: [...business.alternateNames],
    url: abs("/"),
    inLanguage: "fr-FR",
    publisher: { "@id": BUSINESS_ID() },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/**
 * Les services rendus dans une ville : le prestataire est l'entreprise, déclarée
 * une fois. Deux services nommés depuis ADR-120, parce que ce sont deux
 * recherches distinctes : « impact pare-brise <ville> » et « remplacement
 * pare-brise <ville> ».
 */
export function cityServiceSchema(city: { name: string; at: string; path: string; deptLabel: string }) {
  const areaServed = {
    "@type": "City",
    name: city.name,
    containedInPlace: { "@type": "AdministrativeArea", name: city.deptLabel },
  };
  const base = {
    "@context": "https://schema.org",
    "@type": "Service",
    image: abs(`${city.path}/opengraph-image`),
    provider: { "@id": BUSINESS_ID() },
    areaServed,
  };
  return [
    {
      ...base,
      name: `Remplacement de pare-brise ${city.at}`,
      serviceType: "Remplacement de pare-brise à domicile",
      url: abs(city.path),
    },
    {
      ...base,
      name: `Réparation d'impact de pare-brise ${city.at}`,
      serviceType: "Réparation d'impact de pare-brise à domicile",
      url: abs(`${city.path}#impact`),
    },
  ];
}

/** Une prestation (ADR-088) : rendue dans toute la zone, par l'entreprise. */
export function prestationSchema(p: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.name,
    serviceType: p.name,
    description: p.description,
    url: abs(p.path),
    image: abs(`${p.path}/opengraph-image`),
    provider: { "@id": BUSINESS_ID() },
    areaServed: business.areas.map((a) => ({ "@type": "AdministrativeArea", name: `${a.label} (${a.code})` })),
  };
}

export function articleSchema(a: {
  title: string;
  description: string;
  path: string;
  publishedAt: string;
  updatedAt: string;
  /** La rubrique de l'article (ADR-120). */
  section?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.description,
    url: abs(a.path),
    mainEntityOfPage: abs(a.path),
    datePublished: isoDate(a.publishedAt),
    dateModified: isoDate(a.updatedAt),
    inLanguage: "fr-FR",
    ...(a.section ? { articleSection: a.section } : {}),
    /* L'image de partage de l'article : 1200 × 630, ce que demandent les résultats enrichis. */
    image: abs(`${a.path}/opengraph-image`),
    author: businessRef(),
    publisher: { ...businessRef(), logo: abs("/brand/app-512.png") },
    isPartOf: { "@id": `${abs("/conseils")}#blog` },
  };
}

/** L'index du blog : la liste de ses articles. */
export function blogSchema(posts: { title: string; path: string; publishedAt: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${abs("/conseils")}#blog`,
    name: `Conseils pare-brise — ${business.name}`,
    url: abs("/conseils"),
    inLanguage: "fr-FR",
    publisher: { "@id": BUSINESS_ID() },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: abs(p.path),
      datePublished: isoDate(p.publishedAt),
    })),
  };
}

/** Une rubrique du blog (ADR-120) : la page qui rassemble les articles d'un sujet. */
export function rubriqueSchema(r: {
  name: string;
  description: string;
  path: string;
  posts: { title: string; path: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: r.name,
    description: r.description,
    url: abs(r.path),
    inLanguage: "fr-FR",
    isPartOf: { "@id": `${abs("/conseils")}#blog` },
    publisher: { "@id": BUSINESS_ID() },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: r.posts.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.title,
        url: abs(p.path),
      })),
    },
  };
}
