import { business } from "@/config/business";

/**
 * La carte de la zone d'intervention, en hologramme (ADR-042, refaite par ADR-100).
 *
 * **Le vrai tracé** de la France métropolitaine, de la Corse et des îles de
 * l'Atlantique (Ré, Oléron, Belle-Île, Noirmoutier) : Natural Earth 1:10 m
 * (domaine public), extrait une fois et simplifié à ~2 km près — pas de
 * bibliothèque, pas de carreaux distants, aucun JavaScript.
 *
 * Projection du composant, inchangée : x = (lon + 5) × 14,15 ;
 * y = (51,1 − lat) × 20,41 (équirectangulaire corrigée à 46° N : la France n'y
 * est ni écrasée ni étirée).
 *
 * L'hologramme : la France en points lumineux sur un écran sombre, penchée en
 * 3D et qui oscille lentement. Toutes les 5 s, un faisceau **peint** la
 * nouvelle couleur en passant (2,4 s, départ et arrivée en douceur) : de
 * gauche à droite le bleu-blanc-rouge, puis en balancier, de droite à gauche,
 * le bleu. Une lumière court lentement le long des côtes, une onde part de la
 * zone desservie. La chorégraphie des couleurs est en SMIL : un seul fil de
 * temps pour la découpe et le faisceau, toujours synchrones, aussi dans
 * Safari. Moins d'animations demandé : la carte reste bleue, immobile.
 *
 * Toute la France n'est jamais « allumée » comme zone : seule la zone
 * desservie porte le repère (invariant 1). Décoratif → `aria-hidden` : la
 * zone se lit en toutes lettres juste à côté.
 */

/* Métropole et îles de l'Atlantique. */
const FRANCE =
  "M106.4 0.3 L107.7 2.8 L107.4 5.2 L109.9 7.5 L111.6 8.2 L112.4 7.2 L115.0 6.5 L116.7 8.7 L117.0 " +
  "11.7 L118.3 12.5 L119.9 11.8 L120.2 12.5 L121.8 12.7 L123.0 16.4 L123.9 15.4 L127.4 15.4 L129.1 " +
  "17.2 L130.0 17.0 L129.2 19.8 L129.9 19.8 L130.3 21.2 L129.2 22.1 L129.2 22.9 L133.9 23.8 L136.6 " +
  "22.7 L137.0 20.7 L138.9 19.2 L139.7 19.6 L138.4 23.3 L139.5 24.2 L139.3 26.6 L141.1 26.6 L143.9 " +
  "28.8 L145.1 28.7 L145.7 30.4 L147.2 30.6 L148.0 32.7 L152.1 31.6 L155.1 33.8 L158.4 32.7 L161.3 " +
  "33.4 L163.8 35.5 L163.5 36.2 L165.6 38.5 L165.7 39.6 L167.3 39.8 L167.5 38.6 L168.6 38.6 L170.0 " +
  "39.1 L170.4 40.7 L171.0 40.0 L173.7 40.7 L175.6 39.4 L178.8 42.1 L183.0 42.1 L186.8 43.7 L185.2 " +
  "46.8 L183.5 47.8 L181.3 50.7 L180.4 56.3 L178.0 60.9 L178.6 63.9 L177.0 69.2 L178.1 71.7 L176.6 " +
  "72.6 L176.4 73.9 L175.7 73.7 L175.3 74.8 L173.2 75.2 L172.2 74.6 L172.4 73.7 L169.4 73.7 L169.7 " +
  "74.4 L167.9 76.5 L169.9 76.2 L170.3 77.0 L165.5 81.9 L165.1 83.3 L161.9 84.8 L161.7 88.6 L157.3 " +
  "92.2 L157.7 92.8 L156.4 95.5 L157.6 96.5 L157.0 98.9 L155.0 100.0 L155.1 101.4 L157.6 101.0 " +
  "L159.6 99.2 L158.7 97.7 L159.5 96.4 L162.5 94.9 L164.4 94.8 L166.8 95.6 L166.3 97.0 L167.4 98.6 " +
  "L166.6 101.4 L168.0 101.8 L167.7 103.0 L168.6 103.1 L170.1 105.6 L169.1 107.0 L167.0 107.6 " +
  "L166.9 109.8 L169.3 111.4 L169.5 114.1 L172.1 116.1 L170.6 120.1 L169.2 120.2 L167.6 121.9 " +
  "L166.1 121.3 L164.2 122.4 L164.9 123.8 L165.9 124.2 L166.2 126.4 L169.9 128.1 L170.6 130.9 " +
  "L169.2 131.0 L167.5 134.0 L168.6 136.0 L168.0 137.5 L169.5 140.0 L174.6 142.4 L179.1 141.3 " +
  "L179.6 143.5 L176.8 147.2 L176.9 149.2 L176.0 150.2 L175.3 149.8 L174.5 151.3 L171.9 151.9 " +
  "L171.8 154.0 L169.2 154.3 L168.3 156.6 L166.0 157.0 L165.8 158.1 L164.0 159.8 L165.5 159.7 " +
  "L165.3 161.2 L161.3 162.3 L160.9 163.5 L158.7 162.9 L157.9 163.4 L158.2 164.6 L157.0 164.7 " +
  "L157.2 163.6 L156.0 163.7 L154.8 162.6 L154.0 162.9 L155.0 163.7 L153.6 164.4 L151.1 161.7 " +
  "L150.1 162.0 L148.9 161.0 L146.7 161.1 L146.3 158.5 L145.7 158.1 L144.9 158.6 L142.0 158.5 " +
  "L141.9 157.0 L144.0 156.6 L144.7 155.5 L144.6 155.0 L143.5 155.4 L141.9 153.9 L142.2 156.6 " +
  "L139.6 156.7 L140.1 157.8 L139.4 158.4 L138.1 156.7 L137.2 153.5 L137.9 156.7 L139.0 157.8 " +
  "L138.5 158.3 L135.7 158.0 L135.6 156.5 L134.6 156.0 L129.9 155.8 L128.8 154.0 L126.7 154.3 " +
  "L122.0 157.7 L120.4 159.6 L117.7 159.9 L114.8 163.1 L113.8 166.5 L113.8 172.9 L113.9 174.4 " +
  "L115.1 175.0 L115.8 176.9 L112.2 176.1 L108.8 177.4 L108.1 178.1 L108.4 178.8 L106.8 178.6 " +
  "L106.3 179.1 L103.0 177.0 L101.0 177.2 L99.0 178.6 L98.0 176.8 L95.0 175.7 L95.7 174.2 L95.1 " +
  "173.3 L92.4 172.5 L91.0 173.6 L89.7 171.3 L87.0 171.3 L86.2 170.0 L83.8 169.7 L82.2 168.8 L80.0 " +
  "168.6 L79.8 171.8 L76.3 171.8 L75.8 171.1 L74.6 172.1 L73.1 170.9 L70.2 171.8 L69.0 171.1 L68.5 " +
  "169.5 L67.4 169.7 L66.2 168.5 L64.8 169.6 L63.2 169.2 L62.7 170.0 L60.3 167.7 L60.0 166.4 L57.4 " +
  "166.4 L54.5 165.2 L52.2 163.9 L52.5 163.1 L51.7 163.4 L51.4 164.6 L50.1 164.4 L49.7 163.7 L50.9 " +
  "160.4 L49.0 159.5 L47.8 160.3 L47.1 159.1 L46.0 159.4 L45.3 157.7 L47.2 157.1 L49.8 153.5 L52.6 " +
  "138.7 L52.9 133.6 L54.0 131.3 L56.0 131.2 L54.2 129.0 L52.9 132.1 L54.6 114.5 L55.7 112.9 L55.9 " +
  "114.0 L59.9 117.9 L60.5 121.5 L62.8 124.8 L63.0 126.5 L63.1 125.0 L62.3 124.0 L63.7 124.5 L61.5 " +
  "122.5 L60.6 117.1 L59.5 114.8 L55.4 111.0 L53.1 110.0 L53.4 108.3 L54.3 108.0 L56.8 109.9 L54.5 " +
  "106.8 L55.6 105.8 L55.0 103.7 L55.9 103.3 L53.6 100.5 L55.0 97.9 L54.1 97.4 L53.2 98.3 L51.6 " +
  "96.9 L50.2 97.1 L49.8 95.8 L47.8 95.3 L45.5 93.2 L45.4 94.0 L43.7 90.0 L40.8 87.4 L40.6 85.8 " +
  "L42.6 82.9 L42.0 81.8 L39.0 80.8 L40.1 80.3 L40.2 78.2 L42.2 77.6 L46.3 79.4 L42.3 77.2 L40.4 " +
  "77.3 L38.5 78.6 L34.8 77.6 L36.3 77.4 L34.6 75.8 L36.9 75.0 L36.1 74.9 L35.5 73.6 L37.3 73.3 " +
  "L33.6 73.2 L34.3 72.4 L32.8 73.4 L30.7 73.4 L29.6 72.3 L32.0 72.4 L32.5 70.6 L32.4 71.4 L31.3 " +
  "70.6 L29.5 71.5 L28.6 70.1 L29.2 72.2 L28.1 71.3 L27.3 71.9 L26.6 71.5 L27.1 73.9 L26.5 73.9 " +
  "L26.3 71.5 L25.4 70.6 L26.6 68.7 L25.6 68.4 L26.0 69.2 L25.1 70.3 L23.2 69.4 L24.3 69.6 L23.2 " +
  "69.2 L24.3 67.6 L23.1 69.0 L22.0 69.3 L20.8 67.8 L16.3 67.3 L14.7 65.3 L13.6 66.2 L12.3 64.8 " +
  "L12.6 65.9 L11.5 65.8 L12.0 66.5 L11.5 67.1 L8.9 67.2 L9.2 66.1 L8.0 63.8 L6.6 62.7 L6.1 63.2 " +
  "L3.8 62.4 L4.2 61.8 L10.1 61.1 L9.9 59.3 L8.8 58.5 L7.3 58.3 L6.3 59.7 L6.3 57.9 L5.3 57.8 L6.2 " +
  "56.3 L6.8 57.2 L11.5 57.0 L9.5 56.7 L10.4 55.9 L7.7 56.4 L10.1 54.4 L3.5 56.3 L3.0 54.4 L3.9 " +
  "51.7 L6.0 51.7 L5.6 51.0 L6.6 51.0 L6.2 50.4 L9.3 49.4 L9.8 50.2 L11.4 50.0 L11.7 49.2 L13.3 " +
  "49.3 L14.5 48.3 L14.8 49.9 L15.7 49.4 L16.3 50.4 L16.8 48.3 L20.0 49.3 L20.1 48.3 L20.8 48.2 " +
  "L20.1 47.1 L21.0 46.1 L22.7 46.8 L25.0 45.5 L25.2 47.1 L27.0 45.5 L26.5 47.8 L27.4 46.5 L28.2 " +
  "46.5 L27.7 47.2 L29.3 47.6 L29.1 48.3 L32.8 52.9 L35.6 50.0 L37.0 50.0 L38.0 49.0 L38.5 49.6 " +
  "L37.8 50.4 L38.9 50.0 L39.4 51.4 L39.7 50.7 L40.0 51.4 L40.4 50.3 L41.7 50.0 L42.7 52.8 L43.3 " +
  "52.4 L42.7 51.2 L43.1 51.5 L42.0 50.1 L43.2 49.0 L44.6 48.7 L44.4 50.2 L45.4 50.7 L51.6 50.1 " +
  "L48.8 48.0 L48.1 45.9 L48.9 44.2 L48.9 42.2 L49.4 42.2 L48.2 42.3 L48.6 39.9 L48.0 38.5 L48.8 " +
  "38.2 L47.8 38.4 L46.7 35.6 L45.1 35.0 L44.1 32.0 L44.7 30.2 L43.2 29.0 L43.4 28.1 L48.0 29.6 " +
  "L50.8 28.3 L52.9 28.7 L53.4 30.1 L52.3 31.5 L54.1 34.4 L54.0 35.6 L54.9 35.8 L55.6 34.8 L57.4 " +
  "34.9 L64.9 35.9 L67.7 37.1 L70.9 36.0 L73.1 34.4 L76.6 33.6 L77.7 32.8 L75.6 33.5 L71.8 32.4 " +
  "L73.4 28.5 L79.2 25.4 L88.0 22.9 L91.4 19.9 L92.3 18.1 L94.4 18.5 L92.6 16.8 L92.7 15.3 L93.5 " +
  "14.9 L92.7 14.2 L93.5 11.3 L92.9 8.6 L93.5 6.3 L93.1 4.7 L97.9 2.1 Z M53.5 105.2 L54.1 106.1 " +
  "L53.4 107.8 L50.9 103.0 L53.1 104.0 Z M52.6 100.9 L49.7 99.9 L48.7 98.9 L52.2 99.9 Z M39.6 84.0 " +
  "L40.4 84.5 L40.4 85.5 L38.7 84.1 L38.3 83.0 L39.6 83.2 Z M26.7 76.9 L27.4 77.1 L27.0 77.6 L25.1 " +
  "77.3 L24.6 75.8 Z";

/* La Corse. */
const CORSE =
  "M192.0 181.5 L191.7 180.8 L193.7 180.2 L192.5 179.3 L192.6 178.6 L191.8 178.8 L191.7 178.0 " +
  "L193.3 177.0 L194.0 173.9 L195.1 174.2 L195.3 173.3 L198.4 172.5 L199.8 170.8 L201.4 171.0 " +
  "L202.3 172.0 L203.0 170.5 L202.4 168.6 L203.2 166.8 L202.9 165.5 L204.1 165.0 L205.0 168.7 " +
  "L204.3 172.7 L205.6 174.2 L206.0 182.8 L203.8 186.7 L203.8 191.7 L203.0 193.5 L202.1 193.8 " +
  "L203.1 194.0 L201.8 195.3 L201.9 196.6 L201.1 197.0 L201.1 197.8 L201.6 197.4 L201.2 198.5 " +
  "L199.5 197.9 L199.2 196.3 L198.6 196.7 L195.2 194.8 L195.3 193.1 L197.0 192.0 L193.2 190.8 " +
  "L195.1 189.3 L194.6 188.9 L195.3 187.6 L194.8 187.1 L192.6 187.8 L192.3 186.4 L194.5 184.6 " +
  "L193.8 183.5 L191.9 182.6 L192.4 182.3 Z";

/* Centre approché de la zone desservie et rayon qui couvre l'Île-de-France :
   de ≈ 1,4° E à ≈ 3,6° E autour de 48,7° N. Un repère, pas un tracé de
   limites : on ne dessine pas une frontière qu'on n'a pas mesurée. */
const ZONE = { cx: 106, cy: 49, r: 14 };

export function CoverageMap({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`rs-holo ${className}`}>
      <div className="rs-holo-stage relative">
        <svg viewBox="-6 -6 224 216" className="rs-holo-map h-auto w-full">
          <defs>
            {/* Les points de l'écran : un masque, que la couleur traverse. */}
            <pattern id="rs-holo-dots" width="4.2" height="4.2" patternUnits="userSpaceOnUse">
              <circle cx="2.1" cy="2.1" r="1.12" fill="#fff" />
            </pattern>
            <mask id="rs-holo-mask" maskUnits="userSpaceOnUse" x="-6" y="-6" width="224" height="216">
              <rect x="-6" y="-6" width="224" height="216" fill="url(#rs-holo-dots)" />
            </mask>
            {/* La découpe qui révèle le tricolore : sa largeur suit le faisceau.
                Cycle de 10 s — bleu (0 → 2,6 s), le tricolore arrive (→ 5 s),
                tricolore (→ 7,6 s), le bleu revient (→ 10 s). */}
            <clipPath id="rs-holo-reveal">
              <rect x="-6" y="-6" width="0" height="216">
                <animate
                  attributeName="width"
                  dur="10s"
                  repeatCount="indefinite"
                  values="0;0;230;230;0"
                  keyTimes="0;0.26;0.5;0.76;1"
                  calcMode="spline"
                  keySplines="0 0 1 1;0.65 0 0.35 1;0 0 1 1;0.65 0 0.35 1"
                />
              </rect>
            </clipPath>
            <clipPath id="rs-holo-clip">
              <path d={FRANCE} />
              <path d={CORSE} />
            </clipPath>
            {/* Bleu, blanc, rouge en bandes franches, de Brest à l'Alsace ;
                la Corse, à l'est, prend le rouge. */}
            <linearGradient id="rs-holo-tri" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="186" y2="0">
              <stop offset="0" stopColor="#3d74ff" />
              <stop offset="0.333" stopColor="#3d74ff" />
              <stop offset="0.333" stopColor="#ffffff" />
              <stop offset="0.666" stopColor="#ffffff" />
              <stop offset="0.666" stopColor="#ff4655" />
              <stop offset="1" stopColor="#ff4655" />
            </linearGradient>
            {/* Le faisceau qui balaie la carte à chaque changement. */}
            <linearGradient id="rs-holo-beam" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#bfe0ff" stopOpacity="0" />
              <stop offset="0.42" stopColor="#d9ecff" stopOpacity="0.35" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="0.58" stopColor="#d9ecff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#bfe0ff" stopOpacity="0" />
            </linearGradient>
            {/* La lueur des points : un hologramme éclaire, il ne se pose pas. */}
            <filter id="rs-holo-glow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="0.9" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g clipPath="url(#rs-holo-clip)">
            <g mask="url(#rs-holo-mask)" filter="url(#rs-holo-glow)">
              <rect x="-6" y="-6" width="224" height="216" fill="#4f8dff" />
              <rect className="rs-holo-tri" x="-6" y="-6" width="224" height="216" fill="url(#rs-holo-tri)" clipPath="url(#rs-holo-reveal)" />
            </g>
            {/* Le faisceau, posé sur le bord de la découpe : il allume les
                points qu'il traverse. */}
            <rect className="rs-holo-beam" x="-34" y="-6" width="56" height="216" fill="url(#rs-holo-beam)" opacity="0">
              <animate
                attributeName="x"
                dur="10s"
                repeatCount="indefinite"
                values="-34;-34;196;196;-34"
                keyTimes="0;0.26;0.5;0.76;1"
                calcMode="spline"
                keySplines="0 0 1 1;0.65 0 0.35 1;0 0 1 1;0.65 0 0.35 1"
              />
              <animate
                attributeName="opacity"
                dur="10s"
                repeatCount="indefinite"
                values="0;0;1;1;0;0;1;1;0"
                keyTimes="0;0.26;0.3;0.46;0.5;0.76;0.8;0.96;1"
              />
            </rect>
          </g>

          {/* Le contour, un fil de lumière. */}
          <g className="rs-holo-edge" fill="none" stroke="#8fc0ff" strokeWidth="0.6" strokeLinejoin="round">
            <path d={FRANCE} />
            <path d={CORSE} />
          </g>
          {/* Une lumière qui court lentement le long des côtes. */}
          <path
            className="rs-holo-comet"
            d={FRANCE}
            pathLength="1000"
            fill="none"
            stroke="#e6f3ff"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          {/* La zone desservie : un halo, une onde, un point. */}
          <circle cx={ZONE.cx} cy={ZONE.cy} r={ZONE.r} fill="#4f8dff" opacity="0.16" />
          <circle className="rs-holo-ping" cx={ZONE.cx} cy={ZONE.cy} r="9" fill="none" stroke="#9fd0ff" strokeWidth="1" />
          <circle className="rs-holo-ping rs-holo-ping-2" cx={ZONE.cx} cy={ZONE.cy} r="9" fill="none" stroke="#9fd0ff" strokeWidth="1" />
          <circle cx={ZONE.cx} cy={ZONE.cy} r="4.2" fill="#ffffff" />
          <circle cx={ZONE.cx} cy={ZONE.cy} r="2" fill="var(--color-accent)" />
        </svg>

        {/* L'étiquette en HTML et non en SVG : même police, même rendu, même
            taille de texte que partout ailleurs. */}
        <span className="rs-holo-tag absolute left-[50%] top-[25.5%] -translate-x-1/2 -translate-y-[195%] whitespace-nowrap rounded-[var(--radius-pill)] px-3 py-1.5 text-[0.75rem] font-bold uppercase tracking-[0.1em] text-white">
          {business.areas.length > 3 ? business.mainCity.name : business.areas.map((a) => a.code).join(" · ")}
        </span>
      </div>
    </div>
  );
}
