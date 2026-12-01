import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  LinearFilter,
  Matrix3,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  NormalBlending,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import { buildFracture } from "@/components/intro/fracture";
import {
  COMPOSITE_FS,
  COMPOSITE_VS,
  PIECES_FS,
  PIECES_VS,
  RIBBONS_FS,
  RIBBONS_VS,
  createGlassUniforms,
} from "@/components/intro/glass";

/**
 * L'intro en 3D (ADR-108) : de nuit, sur la route de la Côte, vue du siège
 * conducteur. Le visiteur touche le pare-brise — ou, sans geste, un gravillon
 * arrive tout seul : le verre se fend depuis le point touché, au ralenti, puis
 * tout se rembobine. La fissure se résorbe vers son point de départ, remplie
 * d'une lumière bleue — la résine —, et la caméra traverse le pare-brise pour
 * arriver sur le site.
 *
 * Rendu en deux étages (complément du 2026-11-06 (2)) :
 *  - **le décor** (ciel, route, mer, façades, lumières) est calculé dans une
 *    image à part, aussi fine que l'appareil le permet (2 pixels par pixel CSS
 *    au plus, finesse adaptée à la cadence mesurée) ;
 *  - **le verre** — composition, fissures, éclats — est calculé à la densité
 *    de l'écran (`glass.ts`) : le trait des fissures et l'arête des éclats
 *    restent nets même quand le décor doit s'alléger.
 *
 * Pensé pour un téléphone qui a déjà rechargé la page faute de mémoire
 * (ADR-067) :
 *  - aucune texture téléchargée, aucun modèle : le ciel, la route et la mer
 *    sont **calculés** par de petits shaders plein écran ;
 *  - pas de tampon de profondeur ni de multi-échantillonnage : chaque bord
 *    fin est anticrénelé dans son shader ;
 *  - la brisure est un maillage calculé une fois (`fracture.ts`), avant la
 *    première image : propagation et réparation ne sont qu'un seuil qui avance
 *    ou recule dans le shader ; au toucher, rien n'est calculé ni téléversé ;
 *  - tout est libéré (`dispose`, perte de contexte forcée) dès la fin : la
 *    scène du diagnostic, plus bas, aura sa mémoire.
 *
 * Si un shader ne compile pas ou que le contexte est perdu, `onFail` rend la
 * main et l'intro s'efface : le site n'est jamais bloqué derrière elle.
 */

export type IntroPhase =
  | "ready"
  | "stone"
  | "impact"
  | "heal"
  | "logo"
  | "dive"
  | "done";

export type IntroSceneOptions = {
  onPhase: (phase: IntroPhase) => void;
  onFail: () => void;
  /** Ne jamais abandonner pour lenteur (intro rejouée à la demande). */
  patient?: boolean;
  /**
   * Espace client (ADR-117) : tant que cette fonction répond `true`, le logo
   * reste posé sur le verre réparé et la traversée attend (au plus
   * `HOLD_MAX`). La route, elle, continue de défiler.
   */
  holdBeforeDive?: () => boolean;
  /** Cadence mesurée (médiane) et densités du décor et du verre, toutes les 40 images. */
  onStats?: (fps: number, world: number, screen: number) => void;
};

/** Paliers de finesse du décor, du plus net au plus léger. Le verre n'en change jamais. */
const QUALITY = [1, 0.84, 0.7, 0.58];
/** Pixels du verre au plus : téléphone (iPhone : ≈ 2,8 pixels par pixel CSS) et grand écran. */
const SCREEN_BUDGET = 2_600_000;
const SCREEN_BUDGET_LARGE = 4_200_000;
/** Pixels du décor au plus (iPhone : 2 pixels par pixel CSS). */
const WORLD_BUDGET = 1_600_000;
/** 60 images/s au plus : sur un écran à 120 Hz, une image sur deux. */
const MIN_FRAME = 1000 / 60 - 3;
/** Fenêtre de mesure de la cadence, en images. */
const STAT_FRAMES = 40;

export type IntroScene = {
  /** Impact à l'endroit touché. Renvoie `false` si le moment est passé. */
  strike(clientX: number, clientY: number): boolean;
  /** Abrège : saute directement à la traversée du pare-brise. */
  hurry(): void;
  dispose(): void;
};

/** Point d'impact quand personne ne touche : dans l'axe du conducteur. */
export const AUTO_POINT = { x: -0.12, y: 0.18 };

/** Délai avant le gravillon automatique, une fois la scène prête. */
const AUTO_AFTER = 2000;
const STONE_MS = 520;
/** Distance du verre à l'œil, en mètres. */
const GLASS_D = 0.6;
const PITCH = -0.035;
/** On regarde un peu dans le virage, à droite. */
const YAW = -0.05;
const CAM = new Vector3(1.75, 1.25, 0);
/** Lune basse sur la Baie des Anges, à droite de la route. */
const MOON = new Vector3(0.25, 0.2, -1).normalize();
/** Vitesse de croisière sur la Promenade, en m/s. */
const CRUISE = 26;

/**
 * La Promenade des Anglais, vers le Vieux-Nice : la mer à droite, la ville à
 * gauche, et la route qui épouse la courbe de la Baie des Anges. La courbe
 * est un décalage latéral qui croît avec le carré de la distance : chaque
 * shader et chaque objet du décor la lit au même endroit, `bendAt`.
 */
const BEND = 0.0006;
const bendAt = (z: number) => {
  const a = Math.max(-z, 0);
  return BEND * a * a;
};

/**
 * Le récit, en millisecondes après l'impact : la fissure court en un éclair,
 * les éclats du centre s'envolent au ralenti et flottent (un phare les fait
 * briller), puis le temps se rembobine — ils reviennent se poser, la résine
 * referme les fissures vers le point de choc —, et l'on traverse le verre.
 */
const T = {
  crack: 360,
  burstLen: 1100,
  sweepFrom: 480,
  sweepTo: 1300,
  /** Le rembobinage : les éclats reviennent (et le son de la résine part). */
  back: 1250,
  backLen: 880,
  /** Le temps reprend son cours quand les éclats ont fait demi-tour. */
  slowUntil: 1600,
  heal: 2050,
  healLen: 750,
  logo: 2450,
  scanFrom: 2650,
  scanLen: 850,
  dive: 3300,
  diveLen: 1250,
};

/** Le plus long que la scène attende, cachée, une cadence stable avant de se montrer. */
const BOOT_MAX = 900;
/** Le plus long que le logo attende le compte, avant la traversée (ADR-117). */
const HOLD_MAX = 5000;
/** L'instant du récit où il attend : le logo est posé, le balayage n'a pas commencé. */
const HOLD_AT = T.scanFrom - 1;

const ZENITH = new Vector3(0.01, 0.02, 0.058);
const HORIZON = new Vector3(0.075, 0.105, 0.215);

/* ── Outils ──────────────────────────────────────────────────────────────── */

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (v: number) => 1 - Math.pow(1 - v, 3);
const easeInOutCubic = (v: number) =>
  v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** mulberry32 : reproductible, et bien suffisant ici. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fovFor(aspect: number) {
  if (aspect < 0.8) return 66;
  if (aspect < 1.3) return 54;
  return 44;
}

/* ── GLSL commun ─────────────────────────────────────────────────────────── */

const GLSL_NOISE = /* glsl */ `
/* Aléa sans sinus (Dave Hoskins) : le sinus de grands nombres perd sa précision
   sur beaucoup de puces Android (Mali, Adreno) et le grain tourne en rayures ou en
   blocs. Ces multiplications-là donnent le même grain sur tous les téléphones. */
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fall(float a, float b, float x) { return 1.0 - smoothstep(a, b, x); }
float bendAt(float z) { float a = max(-z, 0.0); return ${BEND.toFixed(5)} * a * a; }
float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
`;

/* ── Le ciel : un triangle plein écran ─────────────────────────────────── */

const SKY_VS = /* glsl */ `
varying vec2 vN;
void main() {
  vN = position.xy;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const SKY_FS = /* glsl */ `
uniform vec2 uTan;
uniform mat3 uRot;
uniform vec3 uMoon;
uniform float uTime;
uniform vec3 uHorizon;
uniform vec3 uZenith;
uniform float uShoot;
varying vec2 vN;
${GLSL_NOISE}
float ridgeNoise(float x) {
  return 0.5 * vnoise(vec2(x, 0.5)) + 0.3 * vnoise(vec2(x * 2.3, 4.5)) + 0.2 * vnoise(vec2(x * 5.1, 9.5));
}
void main() {
  /* La caméra tangue et prend le virage : le ciel suit sa vraie orientation. */
  vec3 d = normalize(uRot * vec3(vN.x * uTan.x, vN.y * uTan.y, -1.0));
  float el = d.y;
  /* Sous l'horizon, le sol recouvre tout : rien à calculer. */
  if (el < -0.03) {
    gl_FragColor = vec4(uHorizon, 1.0);
    return;
  }
  float az = atan(d.x, -d.z);

  vec3 col = mix(uHorizon, uZenith, pow(clamp(el / 0.5, 0.0, 1.0), 0.6));
  /* La lueur des villes de la côte, sur la gauche. */
  col += vec3(0.16, 0.09, 0.16) * exp(-max(el, 0.0) * 22.0) * fall(-0.6, 0.1, az) * 0.6;

  /* La lune, son halo, ses mers. */
  float md = acos(clamp(dot(d, uMoon), -1.0, 1.0));
  col += vec3(0.32, 0.4, 0.6) * exp(-md * 6.0) * 0.28;
  col += vec3(0.7, 0.78, 0.95) * exp(-md * 45.0) * 0.35;
  float disc = fall(0.016, 0.019, md);
  float maria = vnoise(d.xy * 240.0) * 0.14;
  col = mix(col, vec3(0.93, 0.95, 1.0) - maria, disc);

  /* Des nuages effilés, éclairés par la lune, qui glissent lentement. */
  vec2 cq = vec2(az * 2.6 + uTime * 0.000015, el * 11.0);
  float cl = vnoise(cq * vec2(1.0, 1.6)) * 0.62 + vnoise(cq * vec2(2.7, 4.1) + 3.1) * 0.38;
  cl = smoothstep(0.52, 0.86, cl) * smoothstep(0.04, 0.14, el) * fall(0.3, 0.55, el);
  vec3 cloudCol = mix(uZenith * 1.8 + vec3(0.02, 0.025, 0.04), vec3(0.36, 0.42, 0.6), exp(-md * 4.0));
  col = mix(col, cloudCol, cl * 0.6 * (1.0 - disc));

  /* Les étoiles, qui scintillent. */
  vec2 sp = vec2(az, el) * 240.0;
  vec2 cell = floor(sp);
  float h = hash(cell);
  vec2 f = fract(sp) - 0.5 + (vec2(hash(cell + 1.7), hash(cell + 3.1)) - 0.5) * 0.5;
  float star = fall(0.0, 0.2, length(f)) * step(0.982, h) * (h - 0.982) * 55.0;
  star *= 0.55 + 0.45 * sin(uTime * 0.003 + h * 90.0);
  star *= smoothstep(0.03, 0.15, el) * smoothstep(0.05, 0.25, md) * (1.0 - cl);
  col += vec3(0.82, 0.88, 1.0) * star;

  /* Une étoile filante, une seule fois, pendant qu'on attend. */
  if (uShoot > 0.0 && uShoot < 1.0) {
    vec2 a0 = vec2(0.24, 0.44);
    vec2 a1 = vec2(0.02, 0.31);
    vec2 head = mix(a0, a1, uShoot);
    vec2 dir = normalize(a1 - a0);
    vec2 rel = vec2(az, el) - head;
    float along = dot(rel, -dir);
    float across = abs(rel.x * dir.y - rel.y * dir.x);
    float tail = smoothstep(-0.002, 0.002, along) * fall(0.0, 0.09, along);
    col += vec3(0.85, 0.92, 1.0) * tail * exp(-across * across / 0.0000022) * sin(3.14159 * uShoot) * 1.4;
  }

  /* Les reliefs : à droite, au bout de la baie, la colline du Château et le
     mont Boron ; à gauche, les collines de Nice au-dessus de la ville. */
  float ridge = az > 0.0
    ? 0.004 + smoothstep(0.08, 0.45, az) * (0.022 + 0.045 * ridgeNoise(az * 6.0 + 1.3))
      + 0.028 * exp(-pow((az - 0.2) * 16.0, 2.0))
    : 0.006 + fall(-0.7, -0.04, az) * (0.025 + 0.05 * ridgeNoise(az * 5.0 + 4.0));
  float hill = fall(ridge - 0.0015, ridge + 0.0015, el);
  vec3 hillCol = mix(uZenith * 0.55, uHorizon * 0.6, smoothstep(ridge - 0.04, ridge, el) * 0.6);
  col = mix(col, hillCol, hill);
  if (el < 0.0) col = mix(col, uHorizon, 0.9);

  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

/* ── La route, la promenade, la mer : un seul plan ─────────────────────── */

const GROUND_VS = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const GROUND_FS = /* glsl */ `
uniform float uOff;
uniform float uTime;
uniform vec3 uCam;
uniform vec3 uMoon;
uniform vec3 uFog;
uniform vec3 uCar;
varying vec3 vW;
${GLSL_NOISE}
float stripe(float v, float hw, float aa) { return fall(hw - aa, hw + aa, abs(v)); }
/* Le reflet d'une lumière (position sur la route lx, z, hauteur) sur la
   chaussée mouillée : un trait étiré vers l'œil, centré sur le point de
   reflet. sx est la pente latérale du fragment vue de l'œil. */
float reflectStreak(float sx, float ahead, float lx, float lz, float lh) {
  float D = -lz;
  if (D < 1.0) return 0.0;
  float sl = (lx + bendAt(lz) - uCam.x) / D;
  float d0 = D * uCam.y / (lh + uCam.y);
  float across = (sx - sl) / (0.012 + 0.25 / D);
  float alongK = (ahead - d0) / (d0 * 0.9 + 2.0);
  return exp(-across * across - alongK * alongK) * exp(-D * 0.01) * 0.55;
}
void main() {
  float ahead = max(-vW.z, 0.0);
  /* La position en travers de la route, qui suit la courbe de la baie. */
  float xr = vW.x - bendAt(vW.z);
  float q = vW.z - uOff;
  float dist = length(vW - uCam);
  float aa = fwidth(xr) + 0.002;
  float aq = fwidth(q) + 0.002;
  float grainFade = fall(25.0, 90.0, dist);

  /* L'éclairage : les phares, les lampadaires de la Promenade (à droite) et
     du terre-plein (à gauche), tous les 30 m, en quinconce. */
  float spread = 1.3 + ahead * 0.09;
  float beam = smoothstep(2.5, 9.0, ahead) * exp(-ahead * 0.03) * exp(-pow((xr - 1.75) / spread, 2.0));
  float dzR = mod(vW.z - 6.0 - uOff + 15.0, 30.0) - 15.0;
  float dzL = mod(vW.z - 6.0 - uOff, 30.0) - 15.0;
  float poolR = exp(-((xr - 4.4) * (xr - 4.4) * 0.6 + dzR * dzR) / 70.0);
  float poolL = exp(-((xr + 4.4) * (xr + 4.4) * 0.6 + dzL * dzL) / 70.0);
  vec3 light = vec3(0.07, 0.085, 0.13)
    + vec3(1.0, 0.97, 0.9) * beam * 1.25
    + vec3(1.0, 0.86, 0.66) * (poolR * 0.85 + poolL * 0.7);

  vec3 col;
  /* Le grain s'efface dès qu'il devient plus fin qu'un pixel (il revient à sa
     moyenne) : sans cela, il fourmillait en défilant. */
  float gw = max(aa, aq) - 0.002;
  float g1 = mix(0.5, vnoise(vec2(xr, q) * 7.0), clamp(1.5 - gw * 10.0, 0.0, 1.0));
  float g2 = mix(0.5, hash(floor(vec2(xr, q) * 48.0)), clamp(1.5 - gw * 58.0, 0.0, 1.0));
  if (xr > 18.0) {
    /* La Baie des Anges : houle, chemin de lune, reflets du collier de
       lumières qui suit la baie. */
    vec3 V = normalize(vW - uCam);
    float az = atan(V.x, -V.z);
    float moonAz = atan(uMoon.x, -uMoon.z);
    vec2 sp = vec2(xr * 0.22 + uTime * 0.00004, q * 0.9 + uTime * 0.00012);
    float w1 = vnoise(sp * vec2(1.0, 0.35));
    float w2 = vnoise(sp * vec2(2.3, 0.9) + 7.0);
    /* Au loin, la houle devient plus fine qu'un pixel : ses paillettes
       scintillaient au hasard. Elles se fondent en leur éclat moyen. */
    vec2 spw = fwidth(sp);
    float wAA = clamp(1.4 - max(spw.x * 2.3, spw.y * 0.9) * 1.6, 0.0, 1.0);
    float glint = mix(0.16, smoothstep(0.55, 0.95, w1 * 0.6 + w2 * 0.6), wAA);
    float far = smoothstep(15.0, 250.0, dist);
    float moonPath = exp(-pow((az - moonAz) * 8.0, 2.0));
    col = vec3(0.006, 0.016, 0.04) + uFog * 0.35 * far;
    col += vec3(0.62, 0.72, 0.92) * moonPath * glint * (0.25 + 0.75 * far);
    float column = step(0.93, hash(vec2(floor(az * 240.0), 3.0)));
    col += vec3(1.0, 0.8, 0.55) * column * glint * smoothstep(120.0, 700.0, dist) * 0.6;
    /* L'écume qui frange les galets. */
    float foam = fall(0.0, 2.5, xr - 18.0) * smoothstep(0.5, 0.9, vnoise(vec2(q * 0.4 + uTime * 0.0004, 1.0)));
    col += vec3(0.5, 0.58, 0.7) * foam * (0.25 + poolR * 0.6) * grainFade;
  } else {
    vec3 alb;
    if (xr > 11.8) {
      /* Les galets, sous la balustrade. */
      float pebble = mix(0.5, hash(floor(vec2(xr, q) * 6.0)), clamp(1.5 - gw * 8.0, 0.0, 1.0));
      alb = vec3(0.055 + 0.06 * pebble * grainFade + g1 * 0.02);
    } else if (xr > 3.55) {
      /* La Promenade : dallage clair, bordure, et sa piste cyclable bleue. */
      alb = vec3(0.15 + g1 * 0.03 * grainFade);
      alb = mix(alb, vec3(0.04, 0.12, 0.24), stripe(xr - 5.6, 1.1, aa) * 0.85);
      alb = mix(alb, vec3(0.5), stripe(xr - 5.6, 0.04, aa) * step(mod(q, 4.0), 2.0) * 0.6);
      alb = mix(alb, vec3(0.32), stripe(xr - 3.65, 0.1, aa));
    } else if (xr > -3.55) {
      /* Notre chaussée : axe en tirets, lignes de rive. */
      alb = vec3(0.085 + (g1 * 0.05 + g2 * 0.035) * grainFade);
      float edgeLine = stripe(abs(xr) - 3.4, 0.075, aa);
      float dm = mod(q, 13.0);
      float dash = stripe(xr, 0.07, aa) * smoothstep(0.0, aq, dm) * fall(3.0, 3.0 + aq, dm);
      float paint = max(edgeLine, dash);
      alb = mix(alb, vec3(0.78), paint);
      light += vec3(0.6) * paint * beam;
    } else if (xr > -5.2) {
      /* Le terre-plein, entre ses deux bordures. */
      alb = vec3(0.035 + g1 * 0.02);
      alb = mix(alb, vec3(0.3), max(stripe(xr + 3.65, 0.1, aa), stripe(xr + 5.1, 0.1, aa)));
    } else if (xr > -12.3) {
      /* La chaussée d'en face, celle qui va vers l'aéroport. */
      alb = vec3(0.08 + (g1 * 0.05 + g2 * 0.03) * grainFade);
      float dm = mod(q + 5.0, 13.0);
      float dash = stripe(xr + 8.75, 0.07, aa) * smoothstep(0.0, aq, dm) * fall(3.0, 3.0 + aq, dm);
      float edgeLine = max(stripe(xr + 5.35, 0.075, aa), stripe(xr + 12.15, 0.075, aa));
      alb = mix(alb, vec3(0.7), max(dash, edgeLine));
    } else if (xr > -15.5) {
      alb = vec3(0.1 + g1 * 0.04 * grainFade);
    } else {
      alb = vec3(0.03);
    }
    col = alb * light;

    /* La chaussée est mouillée : chaque lampadaire, et les phares de la
       voiture qui croise, y tirent un trait de lumière vers l'œil. */
    if (xr < 3.55 && xr > -12.3) {
      float sx = (vW.x - uCam.x) / max(ahead, 0.3);
      float baseR = mod(6.0 + uOff, 30.0);
      float baseL = mod(21.0 + uOff, 30.0);
      vec3 wet = vec3(0.0);
      for (int i = 0; i < 3; i++) {
        float k = 30.0 * float(i + 1);
        wet += vec3(1.0, 0.84, 0.62) * reflectStreak(sx, ahead, 4.4, baseR - k, 7.0);
        wet += vec3(1.0, 0.84, 0.62) * reflectStreak(sx, ahead, -4.4, baseL - k, 7.0) * 0.85;
      }
      wet += vec3(0.95, 0.97, 1.0) * (reflectStreak(sx, ahead, uCar.x - 0.75, uCar.y, 0.65)
        + reflectStreak(sx, ahead, uCar.x + 0.75, uCar.y, 0.65)) * uCar.z * 2.0;
      col += wet * (0.55 + 0.45 * g1);
    }
  }
  float fog = 1.0 - exp(-dist * 0.0042);
  col = mix(col, uFog, fog);
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

/* ── Les palmiers de la promenade ──────────────────────────────────────── */

/* Un quadrilatère par palmier, face à l'œil ; la silhouette est dessinée
   dans le fragment (tronc qui s'incline, palmes qui retombent et se
   balancent), éclairée par-dessous quand un lampadaire est proche. */
const PALM_VS = /* glsl */ `
attribute vec4 aPalm;
uniform float uOff;
varying vec2 vUv;
varying float vSeed;
varying float vFog;
varying float vLit;
${GLSL_NOISE}
void main() {
  float z = 6.0 - 600.0 + mod(aPalm.y + uOff, 600.0);
  float h = aPalm.z;
  vec3 p = vec3(aPalm.x + bendAt(z) + position.x * h * 0.95, position.y * h, z);
  vUv = uv;
  vSeed = aPalm.w;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vFog = exp(-max(-mv.z, 0.0) * 0.0045) * smoothstep(8.0, 15.0, -mv.z);
  /* Trop près : le palmier est rendu nul, aucun pixel n'est calculé. */
  if (-mv.z < 8.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  float lampZ = aPalm.x < 0.0 ? 21.0 : 6.0;
  float dz = mod(z - lampZ - uOff + 15.0, 30.0) - 15.0;
  vLit = exp(-dz * dz / 50.0);
}
`;

const PALM_FS = /* glsl */ `
uniform vec3 uFog;
uniform float uTime;
varying vec2 vUv;
varying float vSeed;
varying float vFog;
varying float vLit;
${GLSL_NOISE}
void main() {
  vec2 uv = vUv;
  float aa = fwidth(uv.x) * 1.2 + 0.002;
  float sway = sin(uTime * 0.0011 + vSeed * 20.0) * 0.03;
  float lean = 0.05 * sin(vSeed * 9.0);

  /* Le stipe : il s'affine vers le haut et porte ses anneaux. */
  float tx = 0.5 + (lean + sway * 0.5) * uv.y * uv.y;
  float tw = mix(0.03, 0.018, uv.y);
  float trunk = fall(tw - aa, tw + aa, abs(uv.x - tx)) * step(uv.y, 0.8);
  float rings = 0.75 + 0.25 * smoothstep(0.3, 0.7, abs(fract(uv.y * 38.0) - 0.5) * 2.0);

  /* La couronne : neuf palmes, chacune effilée aux deux bouts, arquée par son
     poids, avec sa nervure et ses folioles. Plus d'éventail de lames droites. */
  vec2 crown = vec2(0.5 + (lean + sway * 0.5) * 0.64, 0.8);
  vec2 q = uv - crown;
  float frond = 0.0;
  float rib = 0.0;
  float detail = clamp(0.012 / aa - 0.4, 0.0, 1.0);
  for (int k = 0; k < 9; k++) {
    float fk = float(k);
    float h1 = hash(vec2(fk + 1.0, vSeed * 37.0 + 3.0));
    float h2 = hash(vec2(fk + 11.0, vSeed * 53.0 + 7.0));
    float ang = mix(0.05, 3.09, (fk + 0.5) / 9.0) + (h1 - 0.5) * 0.3 + sway * (0.8 + fk * 0.12);
    float len = 0.16 + 0.1 * h2;
    vec2 dir = vec2(cos(ang), sin(ang));
    float s0 = max(dot(q, dir), 0.0);
    vec2 bent = q + vec2(0.0, (4.2 + 2.6 * h1) * s0 * s0);
    float along = dot(bent, dir) / len;
    if (along <= 0.0 || along >= 1.0) continue;
    float across = dot(bent, vec2(-dir.y, dir.x));
    float hw = 0.03 * pow(sin(3.14159 * along), 0.8) * (1.0 - 0.45 * along);
    float leaf = 0.62 + 0.38 * abs(sin(along * 74.0 + fk * 1.7));
    hw *= mix(1.0, leaf, detail * 0.6);
    frond = max(frond, fall(hw - aa, hw + aa, abs(across)));
    rib = max(rib, fall(aa * 0.35, aa * 1.2, abs(across)) * (1.0 - along) * step(0.04, along));
  }
  frond = max(frond, fall(0.024, 0.036, length(q)));

  float m = max(trunk, frond);
  if (m < 0.01) discard;
  vec3 col = vec3(0.012, 0.016, 0.026) * mix(1.0, rings, trunk);
  float under = clamp(-q.y * 6.0 + 0.4, 0.0, 1.0);
  col += vec3(0.45, 0.42, 0.36) * vLit * (trunk * 0.35 * rings + frond * under * 0.5);
  col += vec3(0.16, 0.18, 0.2) * vLit * rib;
  col = mix(uFog, col, vFog);
  gl_FragColor = vec4(col, m * min(1.0, vFog * 3.0));
}
`;

function buildPalms() {
  const rnd = seeded(60600);
  const data: number[] = [];
  /* Au bord de la Promenade tous les 20 m, sur le terre-plein tous les 30 m,
     décalés des lampadaires. 600 m de boucle. */
  for (let i = 0; i < 30; i++) {
    data.push(5.3 + (rnd() - 0.5) * 0.3, i * 20 + 11 + rnd() * 3, 7.5 + rnd() * 3.5, rnd());
  }
  for (let i = 0; i < 20; i++) {
    data.push(-4.4 + (rnd() - 0.5) * 0.3, i * 30 + 7 + rnd() * 3, 6.5 + rnd() * 3, rnd());
  }
  const base = new PlaneGeometry(1, 1, 1, 1);
  base.translate(0, 0.5, 0);
  const geometry = new InstancedBufferGeometry();
  geometry.index = base.index;
  geometry.setAttribute("position", base.getAttribute("position"));
  geometry.setAttribute("uv", base.getAttribute("uv"));
  geometry.setAttribute("aPalm", new InstancedBufferAttribute(new Float32Array(data), 4));
  geometry.instanceCount = data.length / 4;
  return geometry;
}

/* ── Les chaises bleues de la Promenade ─────────────────────────────────── */

const CHAIR_VS = /* glsl */ `
attribute vec3 aChair;
uniform float uOff;
varying vec2 vUv;
varying float vFog;
varying float vLit;
${GLSL_NOISE}
void main() {
  float z = 6.0 - 600.0 + mod(aChair.y + uOff, 600.0);
  vec3 p = vec3(aChair.x + bendAt(z) + position.x * 0.62, position.y * 0.95, z);
  vUv = uv;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vFog = exp(-max(-mv.z, 0.0) * 0.0045);
  float dz = mod(z - 6.0 - uOff + 15.0, 30.0) - 15.0;
  vLit = exp(-dz * dz / 80.0);
}
`;

const CHAIR_FS = /* glsl */ `
uniform vec3 uFog;
varying vec2 vUv;
varying float vFog;
varying float vLit;
${GLSL_NOISE}
void main() {
  vec2 u = vUv;
  float aa = fwidth(u.x) * 1.5 + 0.004;
  /* Vue de dos, tournée vers la mer : le dossier à lattes, l'assise, les pieds. */
  float back = fall(-aa, aa, sdBox(u - vec2(0.5 + (u.y - 0.75) * 0.12, 0.75), vec2(0.34, 0.19)) - 0.04);
  float seat = fall(-aa, aa, sdBox(u - vec2(0.5, 0.47), vec2(0.42, 0.035)));
  float legs = fall(-aa, aa, min(sdBox(u - vec2(0.2, 0.22), vec2(0.03, 0.23)),
                                 sdBox(u - vec2(0.8, 0.22), vec2(0.03, 0.23))));
  float m = max(back, max(seat, legs));
  if (m < 0.01) discard;
  vec3 blue = vec3(0.03, 0.4, 0.9);
  vec3 col = blue * (0.1 + 0.95 * vLit) + vec3(0.015);
  col *= 0.82 + 0.18 * step(0.5, fract(u.x * 7.0)) * back;
  col = mix(uFog, col, vFog);
  gl_FragColor = vec4(col, m * mix(0.3, 1.0, vFog));
}
`;

function buildChairs() {
  const rnd = seeded(18200);
  const data: number[] = [];
  /* Par petits groupes, comme on les laisse le soir : 600 m de boucle. */
  for (let z = 0; z < 600; z += 4 + rnd() * 6) {
    data.push(10.2 + rnd() * 0.9, z, rnd());
    if (rnd() < 0.5) data.push(10.2 + rnd() * 0.9, z + 0.75, rnd());
  }
  const base = new PlaneGeometry(1, 1, 1, 1);
  base.translate(0, 0.5, 0);
  const geometry = new InstancedBufferGeometry();
  geometry.index = base.index;
  geometry.setAttribute("position", base.getAttribute("position"));
  geometry.setAttribute("uv", base.getAttribute("uv"));
  geometry.setAttribute("aChair", new InstancedBufferAttribute(new Float32Array(data), 3));
  geometry.instanceCount = data.length / 3;
  return geometry;
}

/* ── La balustrade blanche, au bord de la plage ─────────────────────────── */

/* Un ruban vertical posé le long de la baie, découpé par le fragment en
   main courante, lisse basse et balustres. */
const RAIL_VS = /* glsl */ `
varying vec2 vUv;
varying vec3 vW;
${GLSL_NOISE}
void main() {
  float zw = position.x - 294.0;
  vec3 w = vec3(11.8 + bendAt(zw), (position.y + 0.5) * 1.05, zw);
  vUv = uv;
  vW = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}
`;

const RAIL_FS = /* glsl */ `
uniform float uOff;
uniform vec3 uFog;
uniform vec3 uCam;
varying vec2 vUv;
varying vec3 vW;
${GLSL_NOISE}
void main() {
  float y = vUv.y;
  float q = vW.z - uOff;
  float k = q / 0.24;
  float fk = fwidth(k);
  float bal = fall(0.2 - fk, 0.2 + fk, abs(fract(k) - 0.5));
  bal = mix(bal, 0.4, clamp(fk * 1.5, 0.0, 1.0));
  /* Main courante et lisse basse, anticrénelées : de loin, ce sont des traits
     d'un pixel, qui crénelaient. */
  float fy = fwidth(y) + 1e-4;
  float band = smoothstep(0.02 - fy, 0.02 + fy, y);
  float top = smoothstep(0.86 - fy, 0.86 + fy, y) * fall(0.97 - fy, 0.97 + fy, y);
  float low = band * fall(0.1 - fy, 0.1 + fy, y);
  float rail = max(top, low);
  float m = max(rail, bal * band * fall(0.9 - fy, 0.9 + fy, y));
  if (m < 0.01) discard;
  float dz = mod(vW.z - 6.0 - uOff + 15.0, 30.0) - 15.0;
  float lit = 0.12 + 0.75 * exp(-dz * dz / 90.0);
  vec3 col = vec3(0.86, 0.85, 0.8) * lit * (0.75 + 0.25 * rail);
  float dist = length(vW - uCam);
  col = mix(col, uFog, 1.0 - exp(-dist * 0.0042));
  gl_FragColor = vec4(col, m);
}
`;

/* ── Les façades du front de mer ────────────────────────────────────────── */

/* Un ruban de 34 m de haut le long de la ville : immeubles de hauteurs
   inégales, fenêtres allumées au hasard, vitrines au rez-de-chaussée, une
   façade claire de temps en temps. */
const FACADE_VS = /* glsl */ `
varying vec3 vW;
${GLSL_NOISE}
void main() {
  float zw = position.x - 344.0;
  vec3 w = vec3(-15.5 + bendAt(zw), (position.y + 0.5) * 34.0, zw);
  vW = w;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}
`;

const FACADE_FS = /* glsl */ `
uniform float uOff;
uniform vec3 uFog;
uniform vec3 uCam;
varying vec3 vW;
${GLSL_NOISE}
void main() {
  float y = vW.y;
  float q = vW.z - uOff;
  float qb = q / 26.0;
  float block = floor(qb);
  float top = 13.0 + hash(vec2(block, 1.0)) * 17.0;
  /* La ligne des toits, anticrénelée : en haut, et au ressaut entre deux
     immeubles (on mêle la hauteur du voisin sur le dernier demi-pixel). */
  float fy = fwidth(y) + 1e-4;
  float fb = qb - block;
  float topN = 13.0 + hash(vec2(fb < 0.5 ? block - 1.0 : block + 1.0, 1.0)) * 17.0;
  float wN = clamp(0.5 - min(fb, 1.0 - fb) / (fwidth(qb) + 1e-6), 0.0, 0.5);
  float cov = mix(clamp((top - y) / fy + 0.5, 0.0, 1.0), clamp((topN - y) / fy + 0.5, 0.0, 1.0), wN);
  if (cov < 0.004) discard;
  float pale = step(0.72, hash(vec2(block, 5.0)));
  vec3 wall = mix(vec3(0.028, 0.03, 0.042), vec3(0.1, 0.095, 0.095), pale);
  wall += vec3(0.25, 0.2, 0.14) * exp(-y * 0.22) * 0.5;
  /* La corniche, un trait clair sous le toit. */
  wall += vec3(0.08) * fall(0.0, 0.35, abs(y - top + 0.6));

  vec2 cellF = vec2(q / 2.7, (y - 4.0) / 3.3);
  vec2 cell = floor(cellF);
  vec2 f = fract(cellF);
  vec2 fc = fwidth(cellF) + 1e-4;
  float win = smoothstep(0.25 - fc.x, 0.25 + fc.x, f.x) * fall(0.75 - fc.x, 0.75 + fc.x, f.x)
    * smoothstep(0.28 - fc.y, 0.28 + fc.y, f.y) * fall(0.82 - fc.y, 0.82 + fc.y, f.y)
    * step(4.0, y) * step(y, top - 1.5);
  float on = step(0.52, hash(cell + block * 7.3));
  vec3 lampCol = mix(vec3(1.0, 0.78, 0.5), vec3(0.8, 0.88, 1.0), step(0.8, hash(cell + 2.1)));
  vec3 winCol = mix(vec3(0.015, 0.02, 0.03), lampCol * (0.45 + 0.5 * hash(cell + 9.1)), on);
  vec3 col = mix(wall, winCol, win);
  /* Au loin, les fenêtres se fondent en une lueur moyenne. */
  float farMix = clamp(fwidth(cellF.x) * 2.5, 0.0, 1.0);
  col = mix(col, wall + vec3(0.11, 0.09, 0.065) * step(4.0, y), farMix);
  /* Les vitrines du rez-de-chaussée. */
  col += vec3(1.0, 0.82, 0.55) * 0.35 * step(y, 3.2) * step(0.6, hash(vec2(floor(q / 6.0), 3.0)));
  float dist = length(vW - uCam);
  col = mix(col, uFog, 1.0 - exp(-dist * 0.0042));
  gl_FragColor = vec4(col, cov);
}
`;

/* ── Les lumières : lampadaires, catadioptres, villes au loin ──────────── */

const LIGHTS_VS = /* glsl */ `
attribute float aSize;
attribute vec3 aColor;
attribute float aLoop;
attribute float aTw;
uniform float uOff;
uniform float uScale;
uniform float uTime;
varying vec3 vC;
varying float vA;
${GLSL_NOISE}
void main() {
  vec3 p = position;
  if (aLoop > 0.0) {
    p.z = 6.0 - aLoop + mod(position.z + uOff, aLoop);
    p.x += bendAt(p.z);
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = -mv.z;
  gl_PointSize = clamp(aSize * uScale / max(d, 0.1), 1.2, 96.0);
  float fogK = mix(1.0, exp(-d * 0.003), 0.55);
  float tw = aTw > 0.0 ? 0.65 + 0.35 * sin(uTime * 0.004 * aTw + position.x) : 1.0;
  vA = fogK * tw * smoothstep(0.0, 4.0, d);
  vC = aColor;
}
`;

const LIGHTS_FS = /* glsl */ `
varying vec3 vC;
varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float a = (exp(-r * r * 6.0) + 0.5 * exp(-r * r * 40.0)) * vA * (1.0 - smoothstep(0.85, 1.0, r));
  gl_FragColor = vec4(vC, a);
}
`;

/* ── La poussière de verre, au ralenti ─────────────────────────────────── */

/* Les vrais éclats sont des morceaux (`fracture.ts`) ; ces points sont la
   poussière qui part avec eux et scintille. */

const SHARDS_VS = /* glsl */ `
attribute vec3 aDir;
attribute float aSeed;
uniform vec3 uP;
uniform float uS;
uniform float uTime;
uniform float uScale;
uniform float uAlpha;
varying float vA;
varying float vTw;
void main() {
  vec3 p = uP + aDir * uS + vec3(0.0, -0.06, 0.0) * uS * uS;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = (0.0011 + 0.0024 * pow(fract(aSeed * 7.13), 2.0)) * uScale / max(-mv.z, 0.05);
  gl_PointSize = clamp(size, 1.0, 48.0);
  vTw = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(uTime * 0.018 + aSeed * 60.0), 3.0);
  vA = uAlpha * smoothstep(0.0, 0.06, uS);
}
`;

const SHARDS_FS = /* glsl */ `
uniform float uBlue;
varying float vA;
varying float vTw;
${GLSL_NOISE}
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  float core = fall(0.0, 0.5, r);
  float arms = max(fall(0.0, 0.07, abs(c.x)) * fall(0.0, 0.5, abs(c.y)),
                   fall(0.0, 0.07, abs(c.y)) * fall(0.0, 0.5, abs(c.x)));
  float a = (core * core * 0.8 + arms * 0.7 * vTw) * vA;
  vec3 col = mix(vec3(0.88, 0.94, 1.0), vec3(0.1, 0.6, 1.0), uBlue);
  gl_FragColor = vec4(col, a);
}
`;

/* ── Le gravillon ──────────────────────────────────────────────────────── */

const STONE_VS = /* glsl */ `
uniform float uScale;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(0.012 * uScale / max(-mv.z, 0.05), 1.5, 40.0);
}
`;

const STONE_FS = /* glsl */ `
uniform float uAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  float a = (1.0 - smoothstep(0.7, 1.0, r)) * uAlpha;
  float lit = 0.35 + 0.65 * (1.0 - smoothstep(0.0, 0.7, length(c - vec2(-0.15, 0.15)) * 2.0));
  gl_FragColor = vec4(vec3(0.75, 0.72, 0.68) * lit, a);
}
`;

/* ── Les lumières de la scène ──────────────────────────────────────────── */

function buildLights() {
  const rnd = seeded(83063);
  const pos: number[] = [];
  const color: number[] = [];
  const size: number[] = [];
  const loop: number[] = [];
  const tw: number[] = [];
  const add = (
    x: number,
    y: number,
    z: number,
    c: [number, number, number],
    s: number,
    l: number,
    t: number,
  ) => {
    pos.push(x, y, z);
    color.push(c[0], c[1], c[2]);
    size.push(s);
    loop.push(l);
    tw.push(t);
  };

  /* Les lampadaires de la Promenade (à droite) et du terre-plein (à
     gauche), en quinconce tous les 30 m, sur 600 m de boucle. Ils suivent la
     courbe de la baie : c'est le collier de lumières. */
  for (let i = 0; i < 20; i++) {
    add(4.4, 7, i * 30, [1, 0.88, 0.7], 1.5, 600, 0);
    add(-4.4, 7, i * 30 + 15, [1, 0.88, 0.7], 1.3, 600, 0);
  }

  /* Le collier, au-delà : les lampadaires de la Promenade jusqu'au bout de
     la baie, de plus en plus serrés à l'œil. */
  for (let d = 620; d < 1500; d += 9) {
    const x = 4.4 + bendAt(-d);
    if (Math.atan2(x - CAM.x, d) > 1.1) break;
    add(x, 7, -d, [1, 0.86, 0.66], 3.4, 0, 0.6 + rnd());
  }

  /* Tout ce qui précède passe devant les façades ; ce qui suit, derrière. */
  const split = size.length;

  /* Le port et le mont Boron, au bout de la baie, à droite : des lumières
     posées sous la ligne des reliefs. */
  for (let i = 0; i < 150; i++) {
    const x = 200 + rnd() * 650;
    const z = -650 - rnd() * 550;
    const dist = Math.hypot(x - CAM.x, z);
    const az = Math.atan2(x - CAM.x, -z);
    const ridge =
      0.004 + smooth(0.08, 0.45, az) * 0.022 + 0.028 * Math.exp(-Math.pow((az - 0.2) * 16, 2));
    const y = dist * (0.0005 + Math.pow(rnd(), 1.5) * ridge * 0.85);
    const warm = rnd() < 0.75;
    add(x, y, z, warm ? [1, 0.8, 0.55] : [0.8, 0.9, 1], 2 + rnd() * 2.6, 0, 0.5 + rnd() * 2);
  }

  /* Les villas sur les collines de Nice, au-dessus de la ville. */
  for (let i = 0; i < 110; i++) {
    const x = -120 - rnd() * 600;
    const z = -250 - rnd() * 700;
    const dist = Math.hypot(x - CAM.x, z);
    const az = Math.atan2(x - CAM.x, -z);
    const ridge = 0.006 + (1 - smooth(-0.7, -0.04, az)) * 0.025;
    const y = dist * (0.012 + rnd() * ridge * 0.9);
    add(x, y, z, [1, 0.78, 0.5], 1.6 + rnd() * 1.8, 0, 0.3 + rnd());
  }

  const make = (from: number, to: number) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(pos.slice(from * 3, to * 3)), 3),
    );
    geometry.setAttribute(
      "aColor",
      new BufferAttribute(new Float32Array(color.slice(from * 3, to * 3)), 3),
    );
    geometry.setAttribute("aSize", new BufferAttribute(new Float32Array(size.slice(from, to)), 1));
    geometry.setAttribute("aLoop", new BufferAttribute(new Float32Array(loop.slice(from, to)), 1));
    geometry.setAttribute("aTw", new BufferAttribute(new Float32Array(tw.slice(from, to)), 1));
    return geometry;
  };
  return { near: make(0, split), far: make(split, size.length) };
}

function buildShards() {
  const rnd = seeded(4400);
  /* Plus de poussière de verre, plus fine (2026-11-07). */
  const n = 380;
  const dir = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2;
    const spread = Math.pow(rnd(), 1.6) * 0.32;
    dir[i * 3] = Math.cos(a) * spread;
    dir[i * 3 + 1] = Math.sin(a) * spread;
    /* Vers le conducteur : la plupart restent près du verre, quelques-uns
       viennent jusqu'à l'œil. */
    dir[i * 3 + 2] = 0.04 + rnd() * 0.38 * (rnd() < 0.3 ? 1 : 0.35);
    seed[i] = rnd();
  }
  const geometry = new BufferGeometry();
  /* Les positions sont calculées dans le shader ; celles-ci ne servent qu'au
     décompte des sommets. */
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
  geometry.setAttribute("aDir", new BufferAttribute(dir, 3));
  geometry.setAttribute("aSeed", new BufferAttribute(seed, 1));
  return geometry;
}

/* ── La scène ──────────────────────────────────────────────────────────── */

export function createIntroScene(
  host: HTMLElement,
  options: IntroSceneOptions,
): IntroScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  let failed = false;
  renderer.debug.onShaderError = () => {
    failed = true;
  };

  const canvas = renderer.domElement;
  canvas.className = "rs-intro-gl";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  let width = host.clientWidth || window.innerWidth;
  let height = host.clientHeight || window.innerHeight;
  /* Deux finesses. Le verre : celle de l'écran, dans la limite de
     `SCREEN_BUDGET` — c'est elle qui fait la netteté des fissures. Le décor :
     2 pixels par pixel CSS au plus, un cran de moins chaque fois que les
     60 images/s ne sont plus tenues (voir `measure`) ; jamais plus fin que le
     verre, jamais sous 0,75 pixel par pixel CSS. Avant, toute l'image était
     calculée à 1,25 au plus sur téléphone, puis étirée : un iPhone (3 pixels
     par pixel CSS) n'en voyait qu'un tiers — d'où le flou. */
  let quality = 0;
  const dpr = () => window.devicePixelRatio || 1;
  const screenRatio = () => {
    const area = width * height;
    const budget = area > 700_000 ? SCREEN_BUDGET_LARGE : SCREEN_BUDGET;
    return Math.min(dpr(), 3, Math.sqrt(budget / area));
  };
  const worldRatio = () => {
    const sr = screenRatio();
    const base = Math.min(dpr(), 2, Math.sqrt(WORLD_BUDGET / (width * height)));
    return Math.min(sr, Math.max(Math.min(sr, 0.75), base * QUALITY[quality]));
  };
  renderer.setPixelRatio(screenRatio());
  renderer.setSize(width, height, false);
  const worldTarget = new WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    stencilBuffer: false,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    generateMipmaps: false,
  });
  const sizeWorld = () => {
    const r = worldRatio();
    worldTarget.setSize(Math.max(1, Math.round(width * r)), Math.max(1, Math.round(height * r)));
  };
  sizeWorld();

  const world = new Scene();
  let baseFov = fovFor(width / height);
  const camera = new PerspectiveCamera(baseFov, width / height, 0.05, 2000);
  camera.position.copy(CAM);
  /* Lacet, tangage, roulis : dans cet ordre, comme une tête de conducteur. */
  camera.rotation.order = "YXZ";
  camera.rotation.set(PITCH, YAW, 0);
  const camRot = new Matrix3();
  const camPos = new Vector3().copy(CAM);

  const buffer = new Vector2();
  const tanHalf = () => Math.tan((camera.fov * Math.PI) / 360);
  /** Taille d'un point à 1 m, en pixels : de l'image du décor, ou de l'écran. */
  const worldPointScale = () => worldTarget.height / (2 * tanHalf());
  const screenPointScale = () => {
    renderer.getDrawingBufferSize(buffer);
    return buffer.y / (2 * tanHalf());
  };

  /* Le ciel. */
  const skyGeometry = new BufferGeometry();
  skyGeometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  const skyUniforms = {
    uTan: { value: new Vector2(tanHalf() * camera.aspect, tanHalf()) },
    uRot: { value: camRot },
    uMoon: { value: MOON },
    uTime: { value: 0 },
    uHorizon: { value: HORIZON },
    uZenith: { value: ZENITH },
    uShoot: { value: -1 },
  };
  const skyMaterial = new ShaderMaterial({
    vertexShader: SKY_VS,
    fragmentShader: SKY_FS,
    uniforms: skyUniforms,
    depthTest: false,
    depthWrite: false,
  });
  const sky = new Mesh(skyGeometry, skyMaterial);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  world.add(sky);

  /* Le sol : chaussées, terre-plein, Promenade, galets, mer. */
  const groundGeometry = new PlaneGeometry(1600, 1600, 1, 1);
  const groundUniforms = {
    uOff: { value: 0 },
    uTime: { value: 0 },
    uCam: { value: camPos },
    uMoon: { value: MOON },
    uFog: { value: HORIZON },
    uCar: { value: new Vector3(-8.75, -500, 0) },
  };
  const groundMaterial = new ShaderMaterial({
    vertexShader: GROUND_VS,
    fragmentShader: GROUND_FS,
    uniforms: groundUniforms,
    depthTest: false,
    depthWrite: false,
  });
  const ground = new Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -790);
  ground.frustumCulled = false;
  ground.renderOrder = -5;
  world.add(ground);

  /* Les lumières : les lointaines (port, collines) avant les façades, les
     proches (lampadaires, collier de la baie) après. */
  const lightsGeometry = buildLights();
  const lightsUniforms = {
    uOff: { value: 0 },
    uScale: { value: worldPointScale() },
    uTime: { value: 0 },
  };
  const lightsMaterial = new ShaderMaterial({
    vertexShader: LIGHTS_VS,
    fragmentShader: LIGHTS_FS,
    uniforms: lightsUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const farLights = new Points(lightsGeometry.far, lightsMaterial);
  farLights.frustumCulled = false;
  farLights.renderOrder = -4.5;
  world.add(farLights);
  const lights = new Points(lightsGeometry.near, lightsMaterial);
  lights.frustumCulled = false;
  lights.renderOrder = 0;
  world.add(lights);

  /* Les façades du front de mer, et la balustrade de la plage. */
  const shared = { uOff: { value: 0 }, uFog: { value: HORIZON }, uCam: { value: camPos } };
  const facadeGeometry = new PlaneGeometry(700, 1, 280, 1);
  const facadeMaterial = new ShaderMaterial({
    vertexShader: FACADE_VS,
    fragmentShader: FACADE_FS,
    uniforms: shared,
    side: DoubleSide,
    /* Transparentes sur le dernier demi-pixel : la ligne des toits est
       anticrénelée. */
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const facades = new Mesh(facadeGeometry, facadeMaterial);
  facades.frustumCulled = false;
  facades.renderOrder = -4;
  world.add(facades);

  const railGeometry = new PlaneGeometry(600, 1, 300, 1);
  const railMaterial = new ShaderMaterial({
    vertexShader: RAIL_VS,
    fragmentShader: RAIL_FS,
    uniforms: shared,
    side: DoubleSide,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const rail = new Mesh(railGeometry, railMaterial);
  rail.frustumCulled = false;
  rail.renderOrder = -3;
  world.add(rail);

  /* Les palmiers et les chaises bleues, peints avant les lampadaires : le
     halo des lampes passe devant les palmes, comme dans la nuit réelle. */
  const palmsGeometry = buildPalms();
  const palmsUniforms = { uOff: { value: 0 }, uTime: { value: 0 }, uFog: { value: HORIZON } };
  const palmsMaterial = new ShaderMaterial({
    vertexShader: PALM_VS,
    fragmentShader: PALM_FS,
    uniforms: palmsUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const palms = new Mesh(palmsGeometry, palmsMaterial);
  palms.frustumCulled = false;
  palms.renderOrder = -0.5;
  world.add(palms);

  const chairsGeometry = buildChairs();
  const chairsMaterial = new ShaderMaterial({
    vertexShader: CHAIR_VS,
    fragmentShader: CHAIR_FS,
    uniforms: { uOff: shared.uOff, uFog: shared.uFog },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const chairs = new Mesh(chairsGeometry, chairsMaterial);
  chairs.frustumCulled = false;
  chairs.renderOrder = -0.4;
  world.add(chairs);

  /* La circulation : trois voitures qui croisent sur l'autre chaussée (deux
     phares chacune), deux qui roulent devant nous (deux feux rouges). De
     nuit, c'est tout ce qu'on en voit. */
  const ONCOMING = [-150, -310, -470];
  const AHEAD = [-70, -150];
  const trafficCount = (ONCOMING.length + AHEAD.length) * 2;
  const trafficPos = new Float32Array(trafficCount * 3);
  const trafficColor = new Float32Array(trafficCount * 3);
  const trafficSize = new Float32Array(trafficCount);
  for (let i = 0; i < trafficCount; i++) {
    const tail = i >= ONCOMING.length * 2;
    trafficColor.set(tail ? [1, 0.12, 0.08] : [0.95, 0.97, 1], i * 3);
    trafficSize[i] = tail ? 0.32 : 0.55;
  }
  const trafficGeometry = new BufferGeometry();
  const trafficAttr = new BufferAttribute(trafficPos, 3);
  trafficGeometry.setAttribute("position", trafficAttr);
  trafficGeometry.setAttribute("aColor", new BufferAttribute(trafficColor, 3));
  trafficGeometry.setAttribute("aSize", new BufferAttribute(trafficSize, 1));
  trafficGeometry.setAttribute("aLoop", new BufferAttribute(new Float32Array(trafficCount), 1));
  trafficGeometry.setAttribute("aTw", new BufferAttribute(new Float32Array(trafficCount), 1));
  const traffic = new Points(trafficGeometry, lightsMaterial);
  traffic.frustumCulled = false;
  traffic.renderOrder = 1;
  world.add(traffic);
  const oncoming = ONCOMING.slice();
  const ahead = AHEAD.slice();
  const carAt = new Vector3();

  /** Place les phares et les feux, et rend la voiture qui croise la plus proche. */
  const placeTraffic = () => {
    let nearest = -1;
    let k = 0;
    const put = (x: number, y: number, z: number) => {
      trafficPos[k++] = x + bendAt(z);
      trafficPos[k++] = y;
      trafficPos[k++] = z;
    };
    oncoming.forEach((z, i) => {
      put(-8.75 - 0.75, 0.65, z);
      put(-8.75 + 0.75, 0.65, z);
      if (z < -1 && (nearest < 0 || z > oncoming[nearest])) nearest = i;
    });
    ahead.forEach((z) => {
      put(-1.75 - 0.7, 0.8, z);
      put(-1.75 + 0.7, 0.8, z);
    });
    trafficAttr.needsUpdate = true;
    return nearest < 0 ? null : oncoming[nearest];
  };
  placeTraffic();

  /* ── Le verre, à la finesse de l'écran ── */
  const overlay = new Scene();
  const glassU = createGlassUniforms(worldTarget.texture);

  /* La composition : le décor relu en bicubique, et le voile du verre. */
  const compositeGeometry = new BufferGeometry();
  compositeGeometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  const compositeMaterial = new ShaderMaterial({
    vertexShader: COMPOSITE_VS,
    fragmentShader: COMPOSITE_FS,
    uniforms: glassU,
    depthTest: false,
    depthWrite: false,
  });
  const composite = new Mesh(compositeGeometry, compositeMaterial);
  composite.frustumCulled = false;
  composite.renderOrder = 0;
  overlay.add(composite);

  /* Ce que porte la caméra : le verre, ce qui s'en détache, le gravillon. */
  const rig = new Object3D();
  rig.matrixAutoUpdate = false;
  overlay.add(rig);
  const glassGroup = new Object3D();
  glassGroup.position.set(0, 0, -GLASS_D);
  rig.add(glassGroup);

  /* La brisure, calculée maintenant, pendant que le voile est encore là :
     au toucher, il n'y a plus qu'un point à déplacer. */
  const fracture = buildFracture(seeded(20261106), T.crack);
  glassU.uBurstLen.value = T.burstLen;
  glassU.uBack.value = T.back;
  glassU.uBackLen.value = T.backLen;
  const ribbonsMaterial = new ShaderMaterial({
    vertexShader: RIBBONS_VS,
    fragmentShader: RIBBONS_FS,
    uniforms: glassU,
    transparent: true,
    premultipliedAlpha: true,
    blending: NormalBlending,
    side: DoubleSide,
    depthTest: false,
    depthWrite: false,
  });
  const ribbons = new Mesh(fracture.ribbons, ribbonsMaterial);
  ribbons.frustumCulled = false;
  ribbons.renderOrder = 2;
  glassGroup.add(ribbons);
  const piecesMaterial = new ShaderMaterial({
    vertexShader: PIECES_VS,
    fragmentShader: PIECES_FS,
    uniforms: glassU,
    transparent: true,
    premultipliedAlpha: true,
    blending: NormalBlending,
    side: DoubleSide,
    depthTest: false,
    depthWrite: false,
  });
  const pieces = new Mesh(fracture.pieces, piecesMaterial);
  pieces.frustumCulled = false;
  pieces.renderOrder = 3;
  glassGroup.add(pieces);

  /** Dimensions du verre à sa distance : il remplit exactement le champ. */
  let glassW = 1;
  let glassH = 1;
  let restTan = tanHalf();
  const fitGlass = () => {
    restTan = Math.tan((baseFov * Math.PI) / 360);
    glassH = 2 * GLASS_D * restTan;
    glassW = glassH * camera.aspect;
    glassU.uH.value = glassH;
    glassU.uAspect.value = camera.aspect;
  };
  fitGlass();

  /* La poussière de verre. */
  const shardsGeometry = buildShards();
  const shardsUniforms = {
    uP: { value: new Vector3(0, 0, -GLASS_D) },
    uS: { value: 0 },
    uTime: { value: 0 },
    uScale: { value: screenPointScale() },
    uAlpha: { value: 0 },
    uBlue: { value: 0 },
  };
  const shardsMaterial = new ShaderMaterial({
    vertexShader: SHARDS_VS,
    fragmentShader: SHARDS_FS,
    uniforms: shardsUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const shards = new Points(shardsGeometry, shardsMaterial);
  shards.frustumCulled = false;
  shards.renderOrder = 5;
  rig.add(shards);

  /* Le gravillon. */
  const stoneGeometry = new BufferGeometry();
  stoneGeometry.setAttribute("position", new BufferAttribute(new Float32Array(3), 3));
  const stoneUniforms = { uScale: { value: screenPointScale() }, uAlpha: { value: 0 } };
  const stoneMaterial = new ShaderMaterial({
    vertexShader: STONE_VS,
    fragmentShader: STONE_FS,
    uniforms: stoneUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const stone = new Points(stoneGeometry, stoneMaterial);
  stone.frustumCulled = false;
  stone.renderOrder = 1;
  rig.add(stone);

  const refreshScales = () => {
    lightsUniforms.uScale.value = worldPointScale();
    const s = screenPointScale();
    shardsUniforms.uScale.value = s;
    stoneUniforms.uScale.value = s;
    skyUniforms.uTan.value.set(tanHalf() * camera.aspect, tanHalf());
    /* `screenPointScale` vient de lire la taille de l'image dans `buffer`. */
    glassU.uInvRes.value.set(1 / buffer.x, 1 / buffer.y);
    glassU.uPxH.value = 1 / buffer.y;
    glassU.uDpr.value = renderer.getPixelRatio();
    glassU.uWorldSize.value.set(worldTarget.width, worldTarget.height);
  };
  refreshScales();

  /* ── Le récit ── */
  let phase: IntroPhase | "boot" = "boot";
  let raf = 0;
  let last = 0;
  let clock = 0;
  let bootFrames = 0;
  let bootStart = 0;
  let bootGaps: number[] = [];
  let warmed = false;
  let readyAt = 0;
  let stoneAt = -1;
  let impactAt = -1;
  let travelled = 0;
  let speed = 1;
  let lost = false;
  let stopped = false;
  let disposed = false;
  let slowFrames = 0;
  let held = 0;
  let hurried = false;
  const samples: number[] = [];
  const impactCam = new Vector3(0, 0, -GLASS_D);
  const stoneFrom = new Vector3();

  const emit = (p: IntroPhase) => {
    if (phase === p) return;
    phase = p;
    options.onPhase(p);
  };

  /** Le choc, en coordonnées normalisées de l'écran (−1 → 1). */
  const hit = (nx: number, ny: number) => {
    impactCam.set((nx * glassW) / 2, (ny * glassH) / 2, -GLASS_D);
    glassU.uP.value.set(0.5 + nx * 0.5, 0.5 + ny * 0.5);
    glassU.uT.value = 0;
    glassGroup.position.copy(impactCam);
    pieces.visible = true;
    ribbons.visible = true;
    shardsUniforms.uP.value.copy(impactCam);
    shardsUniforms.uAlpha.value = 1;
    stoneUniforms.uAlpha.value = 0;
    impactAt = clock;
    emit("impact");
  };

  const lampNear = (d: number) => {
    const dz = ((d % 30) + 30) % 30;
    const gap = Math.min(Math.abs(dz - 22), 30 - Math.abs(dz - 22));
    return Math.exp(-(gap * gap) / 18);
  };

  const pace = () => {
    const t = impactAt >= 0 ? clock - impactAt : -1;

    /* Le temps : ralenti au choc, tant que les éclats volent ; il reprend
       quand ils reviennent, puis s'emballe pour la traversée. */
    let target = 1;
    let tau = 380;
    if (phase === "stone") target = 0.3;
    if (t >= 0) {
      if (t < T.slowUntil) {
        target = 0.035;
        tau = 60;
      } else if (t < T.dive) {
        target = 1;
      } else {
        target = 7;
        tau = 260;
      }
    }
    return { t, target, tau };
  };

  /**
   * La cadence, mesurée sur 40 images : si sa **médiane** passe sous ~51 i/s,
   * le décor perd un cran de finesse (le verre, jamais). La médiane ignore
   * les à-coups isolés du chargement de la page — baisser la finesse n'y
   * changerait rien —, et la mesure ne commence que 600 ms après l'arrivée
   * de la scène. Pendant le récit, on ne baisse que sous 40 i/s : le décor
   * qui s'adoucit se voit moins qu'une saccade, et les fissures restent
   * nettes. On ne remonte jamais.
   */
  const measure = (dt: number) => {
    if (readyAt <= 0 || clock - readyAt < 600) return;
    samples.push(dt);
    if (samples.length < STAT_FRAMES) return;
    const sorted = samples.slice().sort((a, b) => a - b);
    const median = sorted[STAT_FRAMES >> 1];
    /* 30 images/s tout rond : l'appareil est bridé (économie d'énergie), pas
       débordé — moins de finesse ne rendrait pas une image de plus. */
    const capped = samples.filter((v) => v > 31 && v < 36).length >= STAT_FRAMES * 0.85;
    const limit = impactAt < 0 ? 19.5 : 25;
    if (median > limit && !capped && quality < QUALITY.length - 1) {
      quality += 1;
      sizeWorld();
      refreshScales();
    }
    options.onStats?.(1000 / median, worldTarget.width / width, renderer.getPixelRatio());
    samples.length = 0;
  };

  const frame = (now: number) => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    if (last && now - last < MIN_FRAME) return;
    /* Le récit suit l'horloge réelle, même si les images sont rares ; un
       long trou veut dire que l'onglet était caché : il ne compte pas. */
    const gap = last ? now - last : 0;
    let dt = now - last;
    if (!last || dt > 250) dt = 16;
    last = now;
    clock += dt;
    measure(dt);

    /* Trop lent pour être beau (moins de 12 images par seconde pendant la
       première seconde) : on rend la main au site plutôt que d'imposer un
       diaporama. */
    if (phase === "ready" && !options.patient) {
      const since = clock - readyAt;
      if (since < 1000) slowFrames += 1;
      else if (slowFrames < 12) failed = true;
    }

    if (failed || lost) {
      stop();
      options.onFail();
      return;
    }

    /* Personne n'a touché : le gravillon arrive tout seul. */
    if (phase === "ready" && clock - readyAt > AUTO_AFTER) {
      stoneAt = clock;
      const tx = (AUTO_POINT.x * glassW) / 2;
      const ty = (AUTO_POINT.y * glassH) / 2;
      stoneFrom.set((tx / GLASS_D) * 18 + 1.5, (ty / GLASS_D) * 18 - 3.5, -18);
      emit("stone");
    }
    if (phase === "stone") {
      const k = clamp01((clock - stoneAt) / STONE_MS);
      if (k >= 1) {
        hit(AUTO_POINT.x, AUTO_POINT.y);
      } else {
        const e = k * k;
        const tx = (AUTO_POINT.x * glassW) / 2;
        const ty = (AUTO_POINT.y * glassH) / 2;
        stone.position.set(
          stoneFrom.x + (tx - stoneFrom.x) * e,
          stoneFrom.y + (ty - stoneFrom.y) * e,
          stoneFrom.z + (-GLASS_D - stoneFrom.z) * e,
        );
        stoneUniforms.uAlpha.value = smooth(0, 0.25, k);
      }
    }

    /* Le compte n'est pas encore là : le récit reste sur le logo (ADR-117). */
    if (impactAt >= 0 && !hurried && held < HOLD_MAX && options.holdBeforeDive) {
      const story = clock - impactAt;
      if (story > HOLD_AT && story < T.dive && options.holdBeforeDive()) {
        const back = Math.min(story - HOLD_AT, HOLD_MAX - held);
        impactAt += back;
        held += back;
      }
    }

    const { t, target, tau } = pace();
    speed += (target - speed) * (1 - Math.exp(-dt / tau));
    travelled += (speed * CRUISE * dt) / 1000;

    /* La caméra vit : elle se penche dans le virage, tangue avec la route, et
       le pas de la chaussée se sent davantage quand on va vite. */
    const sec = clock / 1000;
    camera.position.set(CAM.x, CAM.y + Math.sin(sec * 11) * 0.004 * Math.min(speed, 2), CAM.z);
    camera.rotation.set(
      PITCH + Math.sin(sec * 1.3) * 0.004,
      YAW + Math.sin(sec * 0.7) * 0.012,
      -0.018 + Math.sin(sec * 0.9) * 0.008,
    );
    camera.updateMatrixWorld();
    camRot.setFromMatrix4(camera.matrixWorld);
    camPos.copy(camera.position);

    skyUniforms.uTime.value = clock;
    groundUniforms.uTime.value = clock;
    groundUniforms.uOff.value = travelled;
    lightsUniforms.uOff.value = travelled;
    lightsUniforms.uTime.value = clock;
    shardsUniforms.uTime.value = clock;
    glassU.uTime.value = clock;
    glassU.uLamp.value = Math.max(lampNear(travelled), 0.7 * lampNear(travelled + 15));
    palmsUniforms.uOff.value = travelled;
    palmsUniforms.uTime.value = clock;
    shared.uOff.value = travelled;

    if (readyAt > 0) {
      /* L'étoile filante, une demi-seconde après l'arrivée de la scène. */
      const s = (clock - readyAt - 500) / 750;
      skyUniforms.uShoot.value = s > 0 && s < 1 ? s : -1;

      /* La circulation suit le ralenti, comme nous. Ceux d'en face croisent ;
         ceux de devant s'éloignent. Les phares de la voiture qui croise se
         reflètent sur la route et voilent le verre en approchant. */
      const step = (speed * dt) / 1000;
      for (let i = 0; i < oncoming.length; i++) {
        oncoming[i] += (CRUISE + 16) * step;
        if (oncoming[i] > 8) oncoming[i] -= 480;
      }
      for (let i = 0; i < ahead.length; i++) {
        ahead[i] -= CRUISE * 0.15 * step;
        if (ahead[i] < -260) ahead[i] += 200;
      }
      const cz = placeTraffic();
      if (cz !== null) {
        const near = smooth(-170, -25, cz);
        groundUniforms.uCar.value.set(-8.75, cz, near);
        carAt.set(-8.75 + bendAt(cz), 0.65, cz).project(camera);
        const glare =
          carAt.z < 1 ? near * smooth(-140, -12, cz) * (1 - smooth(-6, -1, cz)) : 0;
        glassU.uGlare.value.set(carAt.x * 0.5 + 0.5, carAt.y * 0.5 + 0.5, glare * 0.9);
      } else {
        groundUniforms.uCar.value.z = 0;
        glassU.uGlare.value.z = 0;
      }
    }

    if (t >= 0) {
      glassU.uT.value = t;
      /* La fissure court en un éclair ; la résine la referme depuis le bout
         des radiales jusqu'au point de choc. */
      glassU.uFront.value =
        t < T.heal
          ? easeOutCubic(clamp01(t / T.crack))
          : 1 - easeInOutCubic(clamp01((t - T.heal) / T.healLen));
      /* Les fissures bleuissent pendant que les éclats reviennent. */
      glassU.uHealing.value = smooth(T.back + 350, T.back + 800, t);
      glassU.uHit.value =
        t < T.back ? clamp01(t / 60) : 1 - smooth(T.back + 500, T.heal + 300, t);
      glassU.uFlash.value = Math.exp(-t / 90) * 1.4;
      glassU.uSweep.value =
        t > T.sweepFrom && t < T.sweepTo
          ? ((t - T.sweepFrom) / (T.sweepTo - T.sweepFrom)) * 1.6
          : -1;
      glassU.uScan.value = t > T.scanFrom ? ((t - T.scanFrom) / T.scanLen) * 1.6 : 0;

      /* La poussière part avec les éclats, puis revient. */
      shardsUniforms.uS.value =
        t < T.back
          ? 1 - Math.pow(1 - clamp01(t / T.back), 4)
          : 1 - easeInOutCubic(clamp01((t - T.back) / (T.backLen * 0.9)));
      shardsUniforms.uBlue.value = glassU.uHealing.value;
      shardsUniforms.uAlpha.value = t < T.back + T.backLen ? 1 : 0;

      /* Le verre réparé ne coûte plus rien. */
      if (t > T.heal + T.healLen + 30) {
        pieces.visible = false;
        ribbons.visible = false;
      }

      /* Le verre encaisse le choc. */
      let jx = 0;
      let jy = 0;
      if (t < 380) {
        const amp = 0.006 * Math.pow(1 - t / 380, 2);
        jx = amp * Math.sin(t * 0.09);
        jy = amp * Math.cos(t * 0.13);
      }

      /* La traversée : le verre vient à l'œil et le dépasse, le champ
         s'ouvre, la route s'emballe. */
      let dz = 0;
      if (t >= T.dive) {
        const k = clamp01((t - T.dive) / (T.diveLen * 0.8));
        const e = k * k * k;
        dz = e * 0.75;
        camera.fov = baseFov + e * 30;
        camera.updateProjectionMatrix();
        refreshScales();
      }
      const gz = -GLASS_D + dz;
      glassGroup.position.set(impactCam.x + jx, impactCam.y + jy, gz);
      glassU.uGlassOff.value.set(jx / glassW, jy / glassH);
      glassU.uGlassK.value = (GLASS_D / Math.max(-gz, 0.05)) * (restTan / tanHalf());
      glassU.uFade.value = 1 - smooth(-0.3, -0.08, gz);

      if (t >= T.back && phase === "impact") emit("heal");
      if (t >= T.logo && phase === "heal") emit("logo");
      if (t >= T.dive && phase === "logo") emit("dive");
    }

    /* La première image, encore cachée sous le voile, dessine aussi les
       éclats et les fissures, derrière la caméra : leurs données partent vers
       la carte graphique maintenant, pas au choc, où leur envoi coûtait une
       image en plein ralenti (2026-11-07). */
    if (!warmed) {
      pieces.visible = true;
      ribbons.visible = true;
      glassGroup.position.set(0, 0, 10);
    }

    /* Deux passes : le décor dans son image, puis le verre à l'écran. */
    rig.matrix.copy(camera.matrixWorld);
    rig.matrixWorldNeedsUpdate = true;
    renderer.setRenderTarget(worldTarget);
    renderer.render(world, camera);
    renderer.setRenderTarget(null);
    renderer.render(overlay, camera);

    if (!warmed) {
      warmed = true;
      if (impactAt < 0) {
        pieces.visible = false;
        ribbons.visible = false;
        glassGroup.position.set(0, 0, -GLASS_D);
      }
    }

    /* La scène ne se montre qu'une fois la cadence installée : deux images
       d'affilée à l'heure (30 i/s au moins), après les premières, qui
       paient la mise en route. Au plus tard 0,9 s après la première image.
       Avant, elle se montrait dès la deuxième image, et le fondu d'entrée
       laissait voir les à-coups du démarrage (2026-11-07). */
    if (phase === "boot" && !failed) {
      bootFrames += 1;
      if (bootFrames === 1) {
        bootStart = now;
        performance.mark?.("rs-intro:first-frame");
      }
      bootGaps.push(gap);
      const steady = bootFrames >= 4 && bootGaps.slice(-2).every((g) => g > 0 && g < 36);
      if (steady || (bootFrames >= 2 && now - bootStart > BOOT_MAX)) {
        bootGaps = [];
        readyAt = clock;
        performance.mark?.("rs-intro:ready");
        emit("ready");
      }
    }
    if (t >= T.dive + T.diveLen && phase === "dive") {
      stop();
      emit("done");
    }
  };

  const onResize = () => {
    width = host.clientWidth || window.innerWidth;
    height = host.clientHeight || window.innerHeight;
    renderer.setPixelRatio(screenRatio());
    renderer.setSize(width, height, false);
    sizeWorld();
    camera.aspect = width / height;
    baseFov = fovFor(camera.aspect);
    if (impactAt < 0 || clock - impactAt < T.dive) camera.fov = baseFov;
    camera.updateProjectionMatrix();
    fitGlass();
    refreshScales();
  };

  const onLost = (event: Event) => {
    event.preventDefault();
    lost = true;
  };

  function stop() {
    stopped = true;
    cancelAnimationFrame(raf);
  }

  window.addEventListener("resize", onResize);
  canvas.addEventListener("webglcontextlost", onLost);
  /* Tous les shaders sont compilés avant la première image, en parallèle
     quand le navigateur le permet — y compris ceux des éclats, encore
     invisibles. Le décor est compilé pour son image (la variante de shader
     dépend de la cible) : sinon, il se recompilerait à la première image. */
  const start = () => {
    performance.mark?.("rs-intro:compiled");
    if (!stopped) raf = requestAnimationFrame(frame);
  };
  performance.mark?.("rs-intro:built");
  renderer.setRenderTarget(worldTarget);
  const worldReady = renderer.compileAsync(world, camera);
  renderer.setRenderTarget(null);
  const glassReady = renderer.compileAsync(overlay, camera);
  pieces.visible = false;
  ribbons.visible = false;
  Promise.all([worldReady, glassReady]).then(start, start);

  return {
    strike(clientX, clientY) {
      if (phase !== "ready" && phase !== "stone") return false;
      const r = host.getBoundingClientRect();
      const nx = ((clientX - r.left) / r.width) * 2 - 1;
      const ny = 1 - ((clientY - r.top) / r.height) * 2;
      /* Jamais sous le tableau de bord ni dans le pavillon. */
      hit(Math.max(-0.92, Math.min(0.92, nx)), Math.max(-0.5, Math.min(0.85, ny)));
      return true;
    },

    hurry() {
      if (impactAt < 0) return;
      hurried = true;
      if (clock - impactAt < T.dive) impactAt = clock - T.dive;
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const g of [
        skyGeometry,
        groundGeometry,
        lightsGeometry.near,
        lightsGeometry.far,
        facadeGeometry,
        railGeometry,
        chairsGeometry,
        palmsGeometry,
        trafficGeometry,
        compositeGeometry,
        fracture.pieces,
        fracture.ribbons,
        shardsGeometry,
        stoneGeometry,
      ]) {
        g.dispose();
      }
      for (const m of [
        skyMaterial,
        groundMaterial,
        lightsMaterial,
        facadeMaterial,
        railMaterial,
        chairsMaterial,
        palmsMaterial,
        compositeMaterial,
        ribbonsMaterial,
        piecesMaterial,
        shardsMaterial,
        stoneMaterial,
      ]) {
        m.dispose();
      }
      worldTarget.dispose();
      renderer.dispose();
      /* Rend la mémoire graphique tout de suite, sans attendre le ramasse-
         miettes : sur iPhone, c'est elle qui fait recharger la page. */
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
