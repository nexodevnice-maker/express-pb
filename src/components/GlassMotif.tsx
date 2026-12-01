/**
 * Motifs de verre — le vocabulaire graphique d'Express PB.
 *
 * Tiré **directement** de la planche d'identité, pas inventé : le logo porte un
 * pare-brise dont la vitre est découpée en **trois stries de reflet en
 * diagonale**, bleu vitre séparées de blanc, et le flanc du van reprend ces
 * mêmes obliques en bleu électrique.
 *
 * Aucune photographie, aucune image générée (ADR-013). Aucune 3D : ces SVG de
 * quelques centaines d'octets font ce travail, là où une scène WebGL coûterait
 * des centaines de kilo-octets et du GPU sur le téléphone de quelqu'un qui a un
 * pare-brise fissuré (ADR-006).
 */

/**
 * Vitre miniature insérée dans le titre, entre « remplacé » et « chez vous »
 * (ADR-027, redessinée par ADR-028).
 *
 * La première version se lisait comme une arche, pas comme un pare-brise. Ce
 * qui manquait n'était pas du détail mais de la **géométrie** :
 *  - un pare-brise vu de face est un **trapèze** nettement plus large en bas
 *    qu'en haut, aux angles arrondis, pas une demi-lune ;
 *  - il est ceint d'un **joint sombre** — c'est lui qui le détache du reste ;
 *  - et deux **essuie-glaces** suffisent à le rendre reconnaissable
 *    instantanément, bien avant les reflets.
 * Le verre reçoit un dégradé plus saturé, sans quoi le reflet blanc qui le
 * balaie ne se verrait pas.
 *
 * L'animation vit dans `globals.css` (`.mini-glass`). `prefers-reduced-motion`
 * la réduit à une apparition en fondu, sans aucun déplacement.
 *
 * Purement décoratif → `aria-hidden` : le titre se lit « Pare-brise réparé ou
 * remplacé chez vous », la vitre n'y ajoute aucun mot.
 */
export function MiniWindshield({ className = "" }: { className?: string }) {
  /* Trapèze aux angles arrondis : large en bas, resserré en haut. */
  const pane =
    "M44 12 C 62 9, 80 9, 98 12 C 110 14, 116 23, 127 57 C 129 62, 126 66, 120 66 L 22 66 C 16 66, 13 62, 15 57 C 26 23, 32 14, 44 12 Z";
  /* Le verre lui-même, en retrait du joint. */
  const glass =
    "M46 18 C 62 15.5, 80 15.5, 96 18 C 106 19.5, 111 27, 120.5 56.5 C 122 60.5, 120 61 116 61 L 26 61 C 22 61, 20 60.5, 21.5 56.5 C 31 27, 36 19.5, 46 18 Z";

  return (
    <span
      aria-hidden="true"
      className={`mini-glass inline-block align-[-0.2em] ${className}`}
    >
      <svg viewBox="0 0 142 78" fill="none" className="h-full w-auto">
        <defs>
          {/* Verre : clair en haut à gauche, plus dense en bas à droite —
              c'est ce dégradé qui donne la lecture « vitre » plutôt
              qu'« aplat », et qui permet au reflet blanc de se voir. */}
          <linearGradient id="rs-mini-glass" x1="0.1" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#eaf5fe" />
            <stop offset="45%" stopColor="var(--color-glass)" />
            <stop offset="100%" stopColor="var(--color-glass-deep)" />
          </linearGradient>
          <linearGradient id="rs-mini-streak" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <clipPath id="rs-mini-clip">
            <path d={glass} />
          </clipPath>
        </defs>

        {/* Le joint, sombre : c'est lui qui détache la vitre du fond blanc */}
        <path className="pane" d={pane} fill="var(--color-navy)" />

        {/* Le verre */}
        <path className="pane" d={glass} fill="url(#rs-mini-glass)" />

        {/* Les trois stries de reflet, en cascade */}
        <g clipPath="url(#rs-mini-clip)">
          <path
            className="streak"
            d="M92 8 L 64 70"
            stroke="url(#rs-mini-streak)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            className="streak"
            d="M110 10 L 88 70"
            stroke="url(#rs-mini-streak)"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            className="streak"
            d="M121 16 L 104 70"
            stroke="url(#rs-mini-streak)"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>

        {/* Deux essuie-glaces : le signal le plus immédiat qu'il s'agit bien
            d'un pare-brise, lisible même à 48 px de haut */}
        <g
          className="pane"
          stroke="var(--color-navy)"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.85"
        >
          <path d="M54 60 L 36 34" />
          <path d="M100 60 L 82 34" />
        </g>

        {/* Le filet électrique du logo, posé sur le haut du joint */}
        <path
          className="pane"
          d="M44 12 C 62 9, 80 9, 98 12 C 110 14, 116 23, 127 57"
          stroke="var(--color-accent-bright)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/**
 * Éclat d'impact — la petite étoile du picto « réparation d'impact », reprise
 * en ponctuation. Quelques-uns suffisent : c'est un accent, pas une texture.
 */
export function Eclat({
  className = "",
  size = 14,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-accent-bright)"
      strokeWidth="2.4"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <circle cx="12" cy="12" r="2" fill="var(--color-accent)" stroke="none" />
      <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" />
      <path d="m5.6 5.6 2.6 2.6M15.8 15.8l2.6 2.6M18.4 5.6l-2.6 2.6M8.2 15.8l-2.6 2.6" />
    </svg>
  );
}
