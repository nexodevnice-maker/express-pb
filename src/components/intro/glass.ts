import { Vector2, Vector3, type Texture } from "three";

/**
 * Le verre de l'intro (ADR-108, complément du 2026-11-06 (2)), rendu à la
 * **pleine finesse de l'écran**, au-dessus du décor.
 *
 * Le décor (ciel, route, mer, façades…) est calculé à part, dans une image
 * dont la finesse s'adapte à l'appareil. Tout ce que l'œil lit comme net — le
 * trait des fissures, l'arête des éclats, leurs reflets — est calculé ici, à
 * la densité de l'écran :
 *  - **la composition** : un triangle plein écran qui relit le décor avec un
 *    filtre bicubique (plus piqué que l'étirement du navigateur) et y pose le
 *    voile du pare-brise (bord teinté, reflets du logo, poussière, phares) ;
 *  - **les éclats** : chaque morceau relit le décor derrière lui, décalé
 *    selon son inclinaison — en place, la vue se décale d'un éclat à l'autre ;
 *    en vol, il déforme la nuit et accroche la lumière ;
 *  - **les rubans** : les fissures hors de la toile.
 *
 * Toutes ces matières partagent les mêmes uniformes (`createGlassUniforms`) :
 * un éclat en place est rigoureusement identique au verre qui l'entoure,
 * fissure exceptée.
 */

export function createGlassUniforms(world: Texture) {
  return {
    uWorld: { value: world },
    uWorldSize: { value: new Vector2(1, 1) },
    uInvRes: { value: new Vector2(1, 1) },
    /** Pixels de l'image par pixel CSS : la largeur des traits suit l'écran. */
    uDpr: { value: 1 },
    /** Un pixel de l'image, en hauteurs d'écran. */
    uPxH: { value: 0.001 },
    /** Hauteur du verre en mètres, à sa distance de l'œil. */
    uH: { value: 1 },
    uAspect: { value: 1 },
    uP: { value: new Vector2(0.5, 0.5) },
    uGlassOff: { value: new Vector2(0, 0) },
    uGlassK: { value: 1 },
    uFront: { value: 0 },
    uHealing: { value: 0 },
    uHit: { value: 0 },
    uFlash: { value: 0 },
    uSweep: { value: -1 },
    uLamp: { value: 0 },
    uScan: { value: 0 },
    uFade: { value: 1 },
    uGlare: { value: new Vector3(0.5, 0.5, 0) },
    uTime: { value: 0 },
    /* Le récit des éclats, en millisecondes après l'impact. */
    uT: { value: -1 },
    uBurstLen: { value: 1 },
    uBack: { value: 1 },
    uBackLen: { value: 1 },
  };
}

export type GlassUniforms = ReturnType<typeof createGlassUniforms>;

/** Largeur d'une fissure en pixels de l'image : franche au choc, fine au loin. */
const GLSL_LINE = /* glsl */ `
float lineWidth(float r) { return mix(2.1, 0.75, smoothstep(0.0, 0.75, r)) * uDpr; }
`;

const GLASS_COMMON = /* glsl */ `
uniform sampler2D uWorld;
uniform vec2 uWorldSize;
uniform vec2 uInvRes;
uniform float uDpr;
uniform float uAspect;
uniform vec2 uP;
uniform vec2 uGlassOff;
uniform float uGlassK;
uniform float uFront;
uniform float uHealing;
uniform float uHit;
uniform float uFlash;
uniform float uSweep;
uniform float uLamp;
uniform float uScan;
uniform float uFade;
uniform vec3 uGlare;
uniform float uTime;
/* Aléa sans sinus : le même grain sur tous les GPU (voir hash dans scene.ts). */
float ghash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float gfall(float a, float b, float x) { return 1.0 - smoothstep(a, b, x); }
/* Un bruit doux, pour que deux fissures ne se ressemblent jamais. */
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(ghash(i), ghash(i + vec2(1.0, 0.0)), f.x),
             mix(ghash(i + vec2(0.0, 1.0)), ghash(i + vec2(1.0, 1.0)), f.x), f.y);
}
${GLSL_LINE}

/* Catmull-Rom en cinq lectures bilinéaires : le décor, calculé moins fin que
   l'écran, revient piqué au lieu d'être simplement étiré. */
vec3 sampleWorld(vec2 uv) {
  vec2 sp = uv * uWorldSize;
  vec2 t1 = floor(sp - 0.5) + 0.5;
  vec2 f = sp - t1;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (t1 - 1.0) / uWorldSize;
  vec2 t3 = (t1 + 2.0) / uWorldSize;
  vec2 t12 = (t1 + w2 / w12) / uWorldSize;
  vec3 c = texture2D(uWorld, vec2(t12.x, t0.y)).rgb * (w12.x * w0.y)
         + texture2D(uWorld, vec2(t0.x, t12.y)).rgb * (w0.x * w12.y)
         + texture2D(uWorld, t12).rgb * (w12.x * w12.y)
         + texture2D(uWorld, vec2(t3.x, t12.y)).rgb * (w3.x * w12.y)
         + texture2D(uWorld, vec2(t12.x, t3.y)).rgb * (w12.x * w3.y);
  float ws = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y;
  return max(c / ws, 0.0);
}

/* Le verre bouge (le choc, la traversée) : ses coordonnées propres. */
vec2 glassUv(vec2 suv) { return (suv - 0.5 - uGlassOff) / uGlassK + 0.5; }

float sweepBandAt(vec2 g) {
  float bandPos = (g.x * uAspect * 0.55 + g.y) - uSweep * (uAspect * 0.55 + 1.0);
  return exp(-bandPos * bandPos * 5.0) * step(0.0, uSweep) * (1.0 - step(1.6, uSweep));
}

/* Un phare croisé balaie le verre : chaque trait s'allume quand la lumière
   arrive sous son angle. */
float crackShine(float ang, vec2 g) {
  float lightAng = 0.4 + uSweep * 1.6;
  float spec = pow(abs(cos(ang - lightAng)), 12.0);
  float band = sweepBandAt(g);
  float shine = spec * (0.4 * uLamp + 1.2 * band) + 0.15 * band;
  float gd = length((g - uGlare.xy) * vec2(uAspect, 1.0));
  return shine + uGlare.z * exp(-gd * 3.2) * (0.5 + 1.6 * spec);
}

/* Le trait d'une fissure (couleur prémultipliée) : blanc quand il court,
   bleu quand la résine le referme. Une vraie fissure n'est pas un trait
   égal : la cassure tourne, et elle ne renvoie la lumière que par endroits.
   Son éclat varie donc le long du verre (selon sa place au repos), sans
   jamais s'éteindre (2026-11-07). */
vec4 crackLine(float cov, float arr, float ang, vec2 g, vec2 rest) {
  float vis = gfall(uFront - 0.02, uFront + 0.001, arr);
  float live = step(0.002, uFront) * (1.0 - step(0.998, uFront));
  float tip = exp(-abs(arr - uFront) * 38.0) * live;
  float shine = crackShine(ang, g);
  vec3 resin = vec3(0.01, 0.55, 0.99);
  float vary = gnoise(rest * 22.0) * 0.65 + gnoise(rest * 61.0 + 7.3) * 0.35;
  vec3 cc = mix(mix(vec3(0.6, 0.7, 0.84), vec3(0.8, 0.88, 0.98), vary), vec3(1.0), clamp(shine, 0.0, 1.0));
  cc = mix(cc, resin, uHealing * 0.55);
  float k = cov * vis;
  float ca = k * clamp(0.3 + 0.45 * vary + 0.5 * shine, 0.0, 1.0);
  vec3 tipCol = mix(vec3(1.0, 0.98, 0.92), resin, uHealing);
  float ta = clamp(k * tip * (1.0 + uHealing * 0.6), 0.0, 1.0);
  vec3 pc = cc * ca;
  float pa = ca;
  pc = tipCol * ta + pc * (1.0 - ta);
  pa = ta + pa * (1.0 - ta);
  pc += resin * k * uHealing * 0.35;
  return vec4(pc, pa);
}

/* Le voile du pare-brise (couleur prémultipliée), le même partout. */
vec4 glassSheen(vec2 suv) {
  vec2 g = glassUv(suv);
  float d = length((g - uP) * vec2(uAspect, 1.0));
  float band = sweepBandAt(g);
  vec3 pc = vec3(0.0);
  float pa = 0.0;

  /* Les phares de la voiture qui croise voilent le verre de lait. */
  float gd = length((g - uGlare.xy) * vec2(uAspect, 1.0));
  float haze = uGlare.z * (exp(-gd * 7.0) * 0.22 + exp(-gd * 22.0) * 0.35);
  pc += vec3(0.92, 0.95, 1.0) * haze;
  pa = max(pa, haze);

  /* L'éclair du choc. */
  float fl = clamp(uFlash * exp(-d * 5.0), 0.0, 1.0);
  pc += vec3(fl);
  pa = max(pa, fl);

  /* L'onde de propreté, une fois le verre remis à neuf. */
  float ring = 0.0;
  if (uScan > 0.0) ring = exp(-pow((d - uScan) * 18.0, 2.0)) * gfall(0.6, 1.6, uScan);
  pc += vec3(0.55, 0.8, 1.0) * ring * 0.6;
  pa = max(pa, ring * 0.35);

  /* La poussière du verre, qui ne se voit que sous une lumière : un grain de
     la même taille à l'œil, quelle que soit la densité de l'écran. */
  float dust = step(0.9972, ghash(floor(gl_FragCoord.xy / (1.3 * uDpr)))) * (uLamp * 0.35 + band * 0.5);
  pc += vec3(1.0, 0.95, 0.85) * dust;
  pa = max(pa, dust);

  /* Les trois obliques du logo, en reflets à peine visibles. */
  float o1 = g.x * uAspect - g.y * 0.9;
  float refl = exp(-pow((o1 - 0.2 * uAspect) * 3.0, 2.0)) * 0.03
             + exp(-pow((o1 - 0.32 * uAspect) * 9.0, 2.0)) * 0.02;
  pc += vec3(0.6, 0.7, 0.9) * refl;
  pa = max(pa, refl);

  /* Le bord teinté du vitrage. */
  vec2 e = abs(g - 0.5) * 2.0;
  float vig = clamp(smoothstep(0.6, 1.2, max(e.x, e.y)) * 0.5 + smoothstep(0.78, 1.0, g.y) * 0.35, 0.0, 0.8);
  pc += vec3(0.0, 0.01, 0.03) * vig * (1.0 - pa);
  pa += vig * (1.0 - pa);

  return vec4(pc, pa) * uFade;
}
`;

/* ── La composition : le décor, puis le voile du verre ─────────────────── */

export const COMPOSITE_VS = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const COMPOSITE_FS = /* glsl */ `
${GLASS_COMMON}
void main() {
  vec2 suv = gl_FragCoord.xy * uInvRes;
  vec4 sh = glassSheen(suv);
  gl_FragColor = vec4(sampleWorld(suv) * (1.0 - sh.a) + sh.rgb, 1.0);
}
`;

/* ── Les éclats ────────────────────────────────────────────────────────── */

export const PIECES_VS = /* glsl */ `
uniform float uT;
uniform float uH;
uniform float uBurstLen;
uniform float uBack;
uniform float uBackLen;
uniform float uFront;
attribute vec4 aGeo;
attribute vec2 aEdge;
attribute vec4 aCell;
attribute vec4 aSpin;
attribute vec4 aFly;
attribute vec2 aMisc;
varying float vDist;
varying float vArr;
varying vec2 vEdge;
varying vec3 vN;
varying float vS;
varying float vR;
varying vec2 vLocal;
varying vec3 vEn;
varying vec2 vRest;
vec3 turn(vec3 v, vec3 k, float a) {
  float c = cos(a);
  float s = sin(a);
  return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
}
void main() {
  /* Il part (vite, puis il flotte : le ralenti), puis le temps se rembobine
     et il revient se poser à sa place. */
  float go = clamp((uT - aFly.w) / uBurstLen, 0.0, 1.0);
  go = 1.0 - pow(1.0 - go, 3.0);
  float b = clamp((uT - uBack - aMisc.x) / uBackLen, 0.0, 1.0);
  b = b < 0.5 ? 4.0 * b * b * b : 1.0 - pow(-2.0 * b + 2.0, 3.0) * 0.5;
  float s = aFly.w >= 0.0 ? go * (1.0 - b) : 0.0;
  /* Fendu, chaque éclat s'incline à peine ; la résine le remet à plat. */
  float cracked = clamp((uFront - aCell.z) * 30.0, 0.0, 1.0);
  float ang = aMisc.y * cracked + aSpin.w * s;
  vec3 local = turn(vec3(aGeo.xy * uH, 0.0), aSpin.xyz, ang);
  vec3 p = vec3(aCell.xy * uH, 0.0) + local
         + vec3(aFly.xy * uH, aFly.z) * s + vec3(0.0, -0.05, 0.0) * s * s;
  vN = turn(vec3(0.0, 0.0, 1.0), aSpin.xyz, ang);
  /* La normale de la tranche, tournée avec l'éclat : c'est elle qui
     accroche la lumière, un éclair à chaque passage (2026-11-07). */
  vEn = turn(vec3(-sin(aEdge.y), cos(aEdge.y), 0.0), aSpin.xyz, ang);
  vS = s;
  vDist = aGeo.z;
  vArr = aGeo.w;
  vEdge = aEdge;
  vR = length(aCell.xy + aGeo.xy);
  vLocal = aGeo.xy;
  vRest = aCell.xy + aGeo.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

export const PIECES_FS = /* glsl */ `
${GLASS_COMMON}
varying float vDist;
varying float vArr;
varying vec2 vEdge;
varying vec3 vN;
varying float vS;
varying float vR;
varying vec2 vLocal;
varying vec3 vEn;
varying vec2 vRest;
void main() {
  /* La distance au bord, en pixels de l'image, quelle que soit l'inclinaison. */
  float px = vDist / max(fwidth(vDist), 1e-7);
  vec2 suv = gl_FragCoord.xy * uInvRes;
  vec2 g = glassUv(suv);
  float fly = vS;
  vec3 n = normalize(vN);
  n *= sign(n.z + 1e-4);

  /* La nuit derrière l'éclat, décalée par son inclinaison. En vol, le
     verre disperse un peu la lumière : le rouge et le bleu ne sont pas
     déviés tout à fait autant (2026-11-07). */
  vec2 off = n.xy * mix(0.1, 0.07, fly) * vec2(1.0 / uAspect, 1.0);
  vec3 body;
  if (fly > 0.02) {
    body = vec3(sampleWorld(suv + off * 1.04).r, sampleWorld(suv + off).g, sampleWorld(suv + off * 0.96).b);
  } else {
    body = sampleWorld(suv + off);
  }
  /* Le verre pilé du point de choc, blanchi. */
  float frost = uHit * (exp(-vR * 26.0) * 0.5 + gfall(0.0, 0.022, vR) * 0.25);
  body = mix(body, vec3(0.84, 0.9, 0.97), clamp(frost, 0.0, 0.8));
  /* En vol, une lame de verre : un peu sombre, un peu verte. */
  body = body * mix(1.0, 0.82, fly) + vec3(0.015, 0.03, 0.035) * fly;
  /* En place, le voile du pare-brise, comme tout autour. */
  vec4 sh = glassSheen(suv);
  body = body * (1.0 - sh.a * (1.0 - fly)) + sh.rgb * (1.0 - fly);

  /* La lumière qu'il accroche en tournant : lampadaires, phares, ciel. */
  float fres = pow(1.0 - abs(n.z), 3.0);
  vec3 hL = normalize(vec3(0.35 + 0.3 * sin(uTime * 0.0006), 0.5, 1.0));
  vec3 hS = normalize(vec3(-0.7 + uSweep * 0.9, -0.15, 1.0));
  vec3 hG = normalize(vec3((uGlare.x - 0.5) * 1.4, (uGlare.y - 0.5) * 1.4, 1.0));
  float sweepOn = step(0.0, uSweep) * (1.0 - step(1.6, uSweep));
  /* Un éclat n'est jamais parfaitement plan : le reflet court sur lui en
     bande au lieu de l'allumer d'un bloc (il devenait un papier blanc). */
  vec3 nb = normalize(n + vec3(vLocal * 7.0, 0.0));
  float sp = pow(max(dot(nb, hL), 0.0), 120.0) * (0.3 + 0.9 * uLamp)
           + pow(max(dot(nb, hS), 0.0), 60.0) * 1.4 * sweepOn
           + pow(max(dot(nb, hG), 0.0), 50.0) * uGlare.z * 1.6;
  sp = sp / (1.0 + sp);
  vec3 glint = (vec3(1.0, 0.93, 0.82) * sp + vec3(0.25, 0.32, 0.45) * fres * 0.7) * fly;
  /* La tranche de l'éclat : vert sombre, comme le chant d'un vrai verre, et
     d'autant plus large que l'éclat est vu de biais (son épaisseur). Elle ne
     s'allume que lorsqu'elle accroche un lampadaire, le phare qui balaie ou
     celui d'en face — avant, un liseré cyan permanent dessinait l'éclat comme
     un croquis (2026-11-07). */
  float bevel = (1.0 - smoothstep(0.0, (1.0 + 2.0 * fly + 3.5 * fres * fly) * uDpr, px)) * fly;
  vec3 en = normalize(vEn);
  float spark = pow(max(dot(en, hL), 0.0), 16.0) * (0.6 + 1.4 * uLamp)
              + pow(max(dot(en, hS), 0.0), 12.0) * 2.4 * sweepOn
              + pow(max(dot(en, hG), 0.0), 12.0) * uGlare.z * 2.4;
  vec3 edgeCol = vec3(0.1, 0.24, 0.21) * (0.6 + fres) + vec3(0.5, 0.9, 0.82) * sp * 1.2 + vec3(1.0, 0.97, 0.9) * spark;

  /* La moitié du trait de fissure qui borde cet éclat (l'autre moitié est
     peinte par son voisin) ; un bord de toile le porte en entier. */
  float lw = 0.5 * lineWidth(vR) * vEdge.x;
  float cov = clamp(lw + 0.5 - px, 0.0, 1.0) * min(1.0, lw * 2.0 + 0.2);
  vec4 line = crackLine(cov, vArr, vEdge.y, g, vRest);

  float bodyA = mix(1.0, 0.62, fly);
  /* En vol, le contour est anticrénelé ; en place, l'éclat recouvre tout. */
  float cover = fly > 0.0 ? clamp(px + 0.5, 0.0, 1.0) : 1.0;
  vec3 pc = body * bodyA + glint + edgeCol * bevel;
  float pa = bodyA;
  pc = line.rgb + pc * (1.0 - line.a);
  pa = line.a + pa * (1.0 - line.a);
  gl_FragColor = vec4(pc * cover, pa * cover);
}
`;

/* ── Les fissures hors de la toile ─────────────────────────────────────── */

export const RIBBONS_VS = /* glsl */ `
uniform float uH;
uniform float uPxH;
uniform float uDpr;
attribute vec4 aSeg;
attribute vec3 aMeta;
varying float vAcross;
varying float vHw;
varying float vArr;
varying float vAng;
varying vec2 vRest;
${GLSL_LINE}
void main() {
  vec2 p = aSeg.xy;
  vec2 t = aSeg.zw;
  float hw = 0.5 * lineWidth(length(p)) * aMeta.z;
  float ext = hw + 1.0;
  vec2 q = p + vec2(-t.y, t.x) * aMeta.x * ext * uPxH;
  vAcross = aMeta.x * ext;
  vHw = hw;
  vArr = aMeta.y;
  vAng = atan(t.y, t.x);
  vRest = p;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(q * uH, 0.0, 1.0);
}
`;

export const RIBBONS_FS = /* glsl */ `
${GLASS_COMMON}
varying float vAcross;
varying float vHw;
varying float vArr;
varying float vAng;
varying vec2 vRest;
void main() {
  float cov = clamp(vHw + 0.5 - abs(vAcross), 0.0, 1.0) * min(1.0, vHw * 2.0 + 0.2);
  vec2 g = glassUv(gl_FragCoord.xy * uInvRes);
  vec4 line = crackLine(cov, vArr, vAng, g, vRest);
  if (line.a < 0.003) discard;
  gl_FragColor = line;
}
`;
