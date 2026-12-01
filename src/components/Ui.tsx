import type { ReactNode } from "react";

/** Le filet sous un titre : une courte ligne de points qui défile (ADR-083). */
export function DiagonalRule({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`diagonal-rule ${className}`} />;
}

/**
 * Mot fort en bleu dans un titre.
 * Un seul groupe de mots par titre, jamais deux (ADR-018).
 */
export function Hl({
  children,
  block = false,
  bright = false,
}: {
  children: ReactNode;
  /** Met le groupe de mots sur sa propre ligne (titres en deux temps). */
  block?: boolean;
  /**
   * Sur fond marine : le bleu d accent n y tient que 2.33:1, le bleu vif
   * 3.95:1 — suffisant pour un grand titre (seuil 3:1 au-dela de 24 px gras),
   * jamais pour du texte courant.
   */
  bright?: boolean;
}) {
  return (
    <span
      className={`${bright ? "text-[var(--color-accent-bright)]" : "text-[var(--color-accent)]"} ${block ? "block" : ""}`}
    >
      {children}
    </span>
  );
}

/**
 * Section.
 * `tone` :
 *  - "page"  (défaut) : transparente, le fond de page gris bleuté apparaît ;
 *  - "white" : bandeau blanc pleine largeur.
 */
export function Section({
  id,
  children,
  className = "",
  tone = "page",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  /**
   * `navy` : fond marine **sur mobile uniquement**, avec bord supérieur en
   * biais (ADR-023). L'accent y bascule en bleu vif, que `Hl` et les pictos
   * lisent directement : le bleu d'accent ne tient que 2.33:1 sur marine,
   * le bleu vif 3.95:1 — suffisant pour un grand titre et pour un picto.
   */
  tone?: "page" | "white" | "navy" | "blue";
}) {
  /* Le fond « page » est posé explicitement depuis ADR-057 : une section
     remonte sur la précédente le temps du biais, et une section transparente
     laisserait voir celle du dessous à travers elle. */
  const bg =
    tone === "white"
      ? "bg-[var(--color-bg)]"
      : tone === "navy"
        ? "slant-top bg-[var(--color-navy)]"
        : tone === "blue"
          ? "rs-blueblock"
          : "bg-[var(--color-page)]";
  return (
    // scroll-mt : un lien d'ancre ne doit pas faire atterrir le titre
    // sous le rétroviseur (mobile) ou l'en-tête collant (desktop).
    <section
      id={id}
      className={`relative scroll-mt-28 overflow-hidden ${bg} ${className}`}
    >
      {/* La ligne de points qui marque le passage à cette section (ADR-083). */}
      <span aria-hidden="true" className={`rs-dots ${tone === "blue" ? "rs-dots-white" : ""}`} />
      <div
        className={`relative mx-auto max-w-6xl px-4 sm:px-6 sm:py-24 ${
          tone === "navy" ? "pb-16 pt-20" : "py-16"
        }`}
      >
        {/* Le contenu arrive au défilement : `rs-in` cache les pièces de la
            section (en-tête, rideaux, rangées) jusqu'à ce que le moteur
            unique des apparitions les fasse arriver (Reveal, ADR-097). */}
        <div className="rs-in">{children}</div>
      </div>
    </section>
  );
}

export function SectionTitle({
  children,
  lead,
  as: Tag = "h2",
  onDark = false,
  n,
  eyebrow,
  variant = "pill",
  align = "left",
}: {
  children: ReactNode;
  lead?: ReactNode;
  as?: "h2" | "h3";
  /** Dans une section `tone="navy"` : blanc sur mobile, normal au-delà. */
  onDark?: boolean;
  /**
   * Comment le numéro se montre (ADR-057). `pill` : la pastille, discrète.
   * `big` : le grand numéro évidé, qui devient la pièce graphique de la
   * section. On les alterne pour que deux sections voisines ne s'ouvrent
   * jamais de la même façon.
   */
  variant?: "pill" | "big";
  /** `center` : pour les sections courtes, qui se lisent d'un bloc. */
  align?: "left" | "center";
  /**
   * Numéro de section (ADR-048). Il ne décore pas : il dit au visiteur qu'il
   * parcourt un chemin et combien il en reste.
   */
  n?: string;
  /**
   * La phrase de surtitre, en petites capitales. C'est là que vit la
   * formulation longue qu'on cherche sur un moteur de recherche
   * (« remplacement de pare-brise à domicile dans le Var »), pendant que le
   * titre, lui, reste court et se lit d'un coup.
   */
  eyebrow?: string;
}) {
  const big = variant === "big" && n;
  const centered = align === "center";
  return (
    /* `rs-head` : ce bloc ne monte pas d'un seul tenant comme les autres —
       ses pièces arrivent chacune à leur façon (ADR-065) : le titre glisse
       de derrière son masque, le filet se trace, le chapeau suit. */
    <div
      className={`rs-head max-w-2xl ${centered ? "mx-auto text-center" : ""}`}
    >
      {(n || eyebrow) && (
        <p
          className={`rs-sec-head flex gap-3 ${big ? "mb-5 items-end" : "mb-4 items-start"} ${
            centered ? "justify-center" : ""
          }`}
        >
          {n &&
            (big ? (
              <span
                aria-hidden="true"
                className={`rs-big-n tnum shrink-0 ${onDark ? "rs-big-n-light" : ""}`}
              >
                {n}
              </span>
            ) : (
              <span
                className={`tnum grid h-6 w-6 shrink-0 place-content-center rounded-full text-[0.6875rem] font-bold ${
                  onDark
                    ? "bg-white/15 text-white"
                    : "bg-[var(--color-accent)] text-white"
                }`}
              >
                {n}
              </span>
            ))}
          {eyebrow && (
            <span
              className={`text-[0.6875rem] font-bold uppercase leading-[1.5] tracking-[0.14em] ${
                onDark ? "text-white/70" : "text-[var(--color-muted)]"
              } ${big ? "max-w-[15rem] pb-0.5 text-left" : ""}`}
            >
              {eyebrow}
            </span>
          )}
        </p>
      )}
      <Tag
        className={`text-[1.85rem] font-bold leading-[1.15] tracking-[-0.015em] sm:text-[2.25rem] ${
          onDark
            ? "text-white"
            : "text-[var(--color-fg-strong)]"
        }`}
      >
        {/* Le masque : le titre est rangé juste sous sa propre ligne, et
            glisse vers le haut pour apparaître — on le voit « sortir » de
            la page au lieu de s'y allumer (relevé sur la référence). */}
        <span className="rs-mask">
          <span>{children}</span>
        </span>
      </Tag>
      {/* Filet + éclat : la ponctuation identitaire de chaque section */}
      <div
        className={`mt-4 flex items-center gap-2.5 ${centered ? "justify-center" : ""}`}
      >
        <DiagonalRule className="w-16" />
      </div>
      {lead && (
        <p
          className={`rs-head-lead mt-5 text-[1.0625rem] leading-relaxed ${
            onDark
              ? "text-white/80"
              : "text-[var(--color-muted)]"
          }`}
        >
          {lead}
        </p>
      )}
    </div>
  );
}

/**
 * Marqueur de manque. Le site affiche ce qu'il ne sait pas plutôt que de
 * le combler avec du texte plausible (ADR-003, ADR-017).
 *
 * Volontairement sobre : gris neutre avec un filet ambre sur le bord. Il doit
 * se lire quand on tombe dessus, jamais voler la vedette au bouton d'action.
 *
 * TODO(contenu): chaque bloc Todo disparaît quand Express PB fournit l'info.
 */
export function Todo({
  children,
  label = "À compléter par Express PB",
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <div className="rounded-[var(--radius-card)] border-l-[3px] border-[var(--color-warning-border)] bg-[var(--color-surface)] px-4 py-3.5 text-[0.9375rem] text-[var(--color-fg)]">
      <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
        {label}
      </p>
      <div className="mt-1.5 leading-relaxed text-[var(--color-muted)]">
        {children}
      </div>
    </div>
  );
}

/** Puce « coche » — réservée aux listes de conditions. */
export function Check({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-accent)"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`mt-0.5 shrink-0 ${className}`}
    >
      <path d="M4 12.5 9 17.5 20 6.5" />
    </svg>
  );
}

/** La coche d'un « c'est enregistré » : elle se dessine à son apparition (ADR-093, `.rs-drawn`). */
export function DrawnCheck({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`rs-drawn shrink-0 ${className}`}
    >
      <path pathLength="1" d="M4 12.5 9 17.5 20 6.5" />
    </svg>
  );
}

/**
 * Carte de contenu : une plaque de verre (ADR-056) — dégradé de lumière,
 * arête claire, reflet en biais. Elle se détache aussi bien sur le fond de
 * page que sur une section blanche.
 */
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rs-glass rounded-[var(--radius-card)] p-6 sm:p-7 ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Bloc posé à l'intérieur d'une section blanche. Depuis ADR-056, même verre
 * que la carte : son dégradé et son ombre le détachent du blanc, là où il
 * fallait avant une nuance de fond à part.
 */
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rs-glass rounded-[var(--radius-card)] p-6 sm:p-7 ${className}`}
    >
      {children}
    </div>
  );
}

/* ── Pictos ────────────────────────────────────────────────────────────────
   Repris des quatre pictos floqués sur le van et sur l'autocollant
   pare-brise : remplacement, réparation d'impact, toutes marques, prise en
   charge assurance. Redessinés en trait fin, même épaisseur que le filet du
   logo. Ce ne sont pas des icônes de banque : c'est l'identité du van.      */

type IconProps = { className?: string };

const iconBase = {
  width: 26,
  height: 26,
  viewBox: "0 0 24 24",
  fill: "none" as const,
  stroke: "var(--color-accent)",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
  focusable: "false" as const,
};

/** Réparation d'impact — l'éclat en étoile. */
export function IconImpact({ className = "" }: IconProps) {
  return (
    <svg {...iconBase} className={`shrink-0 ${className}`}>
      <circle cx="12" cy="12" r="2.3" fill="var(--color-accent)" stroke="none" />
      <path d="M12 2.8v4.4M12 16.8v4.4M2.8 12h4.4M16.8 12h4.4" />
      <path d="m5.5 5.5 3 3M15.5 15.5l3 3M18.5 5.5l-3 3M8.5 15.5l-3 3" />
    </svg>
  );
}

/*
 * IconCar et IconShield, ainsi que `Person` dans InsuranceFlow.tsx : tracés de
 * Lucide (lucide-static 0.468.0, icônes car, shield-check, user-round), copiés
 * sans ajouter de dépendance (ADR-071).
 *
 * ISC License. Copyright (c) Lucide Icons and Contributors.
 * Permission to use, copy, modify, and/or distribute this software for any
 * purpose with or without fee is hereby granted, provided that the above
 * copyright notice and this permission notice appear in all copies.
 * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
 * REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
 * AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
 * INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
 * LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
 * OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
 * PERFORMANCE OF THIS SOFTWARE.
 */

/** Toutes marques, tous véhicules — profil de voiture. */
export function IconCar({ className = "" }: IconProps) {
  return (
    <svg {...iconBase} className={`shrink-0 ${className}`}>
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" />
      <path d="M9 17h6" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  );
}

/** Prise en charge assurance — bouclier et coche. */
export function IconShield({ className = "" }: IconProps) {
  return (
    <svg {...iconBase} className={`shrink-0 ${className}`}>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

/**
 * Vitres latérales et lunette arrière (ADR-032) — une portière vue de côté,
 * sa vitre au bord avant incliné et sa poignée. Le pare-brise est un trapèze
 * vu de face : les deux pictos ne doivent jamais se confondre à 26 px.
 */
export function IconSideWindow({ className = "" }: IconProps) {
  return (
    <svg {...iconBase} className={`shrink-0 ${className}`}>
      <path d="M3.8 20.2v-7.7l5.6-7h9.4a1.6 1.6 0 0 1 1.6 1.6v13.1Z" />
      <path d="M6.7 11.6 10.3 7.6h7.5v4Z" />
      <path d="M13.6 15.4h3.2" />
    </svg>
  );
}

/**
 * Calibrage ADAS (ADR-032) — la caméra fixée derrière le pare-brise :
 * le boîtier, l'objectif, et sa platine de fixation.
 */
export function IconCamera({ className = "" }: IconProps) {
  return (
    <svg {...iconBase} className={`shrink-0 ${className}`}>
      <path d="M8.5 4.6h7" />
      <path d="M12 4.6v2.6" />
      <rect x="4" y="7.2" width="16" height="10.6" rx="2.4" />
      <circle cx="12" cy="12.5" r="2.7" />
    </svg>
  );
}

/**
 * Bande défilante « 0 € » : la délimitation entre deux sections (ADR-072).
 * La condition reste attachée au montant (ADR-033). Décorative pour un lecteur
 * d'écran : l'information figure en toutes lettres dans la page.
 */
export function ZeroBand() {
  const line = (
    <ul className="flex shrink-0 items-center gap-8 pr-8">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="flex shrink-0 items-baseline gap-2.5 whitespace-nowrap text-white">
          <span className="font-display tnum text-[1.5rem] font-extrabold leading-none">
            0&nbsp;€
          </span>
          <span className="text-[0.9375rem] font-semibold">
            à avancer avec la garantie bris de glace
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div aria-hidden="true" className="rs-marquee rs-zeroband bg-[var(--color-accent)] py-3.5">
      <div className="rs-marquee-track">
        {line}
        {line}
      </div>
    </div>
  );
}
