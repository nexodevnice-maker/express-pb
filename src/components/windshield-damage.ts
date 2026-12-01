/**
 * Le dessin du dégât (impact, fissure), en Canvas 2D seul : la scène 3D le
 * peint sur le verre, et l'image de repli le peint par-dessus l'affiche de la
 * scène (ADR-110). Même tracé partout : le dégât est le même, que le
 * téléphone fasse tourner la 3D ou non. Aucune dépendance à three.js.
 */

/**
 * Durée du fondu où la scène 3D prend le relais de son affiche, en ms. La
 * scène reste figée sur l'image de l'affiche tout ce temps (ADR-110).
 */
export const SCENE_FADE_MS = 500;

/** Largeur de la texture du dégât sur le verre, en pixels. */
export const DAMAGE_TEXTURE = { width: 1024, height: 640 } as const;

/**
 * Le point visé ramené dans la partie visible du verre (repère de l'écran,
 * 0 à 1) : ni sur le tableau de bord, ni dans les montants.
 */
export function clampSpot(rawX: number, rawY: number): [number, number] {
  const y = Math.min(0.68, Math.max(0.1, rawY));
  const edge = 0.03 + (0.72 - y) * 0.19;
  const x = Math.min(1 - edge, Math.max(edge, rawX));
  return [x, y];
}

/** Aléa reproductible : le dégât ne change pas de forme quand on règle sa taille. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Un cheveu de verre : très fin, il s'éteint et se rallume le long du tracé, comme
 * une vraie cassure qui n'accroche la lumière que par endroits.
 */
function hairline(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  width: number,
  strength: number,
  light: (t: number) => number,
) {
  ctx.lineCap = "round";
  for (let i = 1; i < points.length; i++) {
    const t = i / (points.length - 1);
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const alpha = strength * light(t);
    ctx.strokeStyle = `rgba(6, 18, 34, ${alpha * 0.34})`;
    ctx.lineWidth = width + 1;
    ctx.beginPath();
    ctx.moveTo(ax + 0.7, ay + 0.9);
    ctx.lineTo(bx + 0.7, by + 0.9);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
}

/** Le contour irrégulier d'une écaille de verre : jamais un cercle parfait. */
function flake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  random: () => number,
) {
  const a = random() * 6;
  const b = random() * 6;
  ctx.beginPath();
  for (let i = 0; i <= 90; i++) {
    const angle = (i / 90) * Math.PI * 2;
    const r =
      radius *
      (0.9 + Math.sin(angle * 2 + a) * 0.07 + Math.sin(angle * 3 + b) * 0.03);
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r * 0.9;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
}

/**
 * L'impact d'un gravillon, tel qu'il se voit sur un vrai pare-brise : un point de
 * choc minuscule, le cône de verre écaillé autour (une demi-lune translucide qui
 * accroche la lumière d'un seul côté), et quelques cheveux courts et inégaux.
 */
export function drawImpact(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cm: number,
  progress: number,
) {
  const radius = Math.max(1, (15 + cm * 13) * progress);
  const random = seeded(7);

  /* Le cône : un voile à peine visible, plus dense au bord qu'au centre. */
  const cone = radius * 0.6;
  const veil = ctx.createRadialGradient(x, y, cone * 0.15, x, y, cone);
  veil.addColorStop(0, "rgba(255,255,255,0.05)");
  veil.addColorStop(0.72, "rgba(232,243,255,0.17)");
  veil.addColorStop(1, "rgba(255,255,255,0.3)");
  ctx.fillStyle = veil;
  flake(ctx, x, y, cone, random);
  ctx.fill();

  /* La demi-lune : l'arête du cône ne brille que du côté de la lumière, l'autre
     côté s'assombrit. C'est ce contraste qui donne le volume. */
  ctx.save();
  flake(ctx, x, y, cone, seeded(7));
  ctx.clip();
  const shine = ctx.createLinearGradient(x - cone, y - cone, x + cone, y + cone);
  shine.addColorStop(0, "rgba(255,255,255,0.62)");
  shine.addColorStop(0.42, "rgba(255,255,255,0.06)");
  shine.addColorStop(0.62, "rgba(10,28,50,0.05)");
  shine.addColorStop(1, "rgba(10,28,50,0.3)");
  ctx.fillStyle = shine;
  ctx.fillRect(x - cone, y - cone, cone * 2, cone * 2);
  ctx.restore();
  /* Pas de contour : seule une arête de lumière, d'un côté, dessine le bord. */
  ctx.lineCap = "round";
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,255,255,0.72)";
  ctx.beginPath();
  ctx.arc(x, y, cone * 0.86, -2.9, -1.05);
  ctx.stroke();

  /* Quelques cheveux courts, sans symétrie ni ramification. */
  const legs = 4 + Math.round(random() * 2);
  let angle = random() * 6;
  for (let i = 0; i < legs; i++) {
    angle += (Math.PI * 2 * (0.55 + random() * 0.9)) / legs;
    const length = radius * (0.5 + random() * 0.55);
    let a = angle;
    const points: [number, number][] = [
      [x + Math.cos(a) * radius * 0.08, y + Math.sin(a) * radius * 0.08],
    ];
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      a += (random() - 0.5) * 0.09;
      const d = (length * s) / steps;
      points.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
    }
    hairline(ctx, points, 1.7, 0.88, (t) => 1 - t * 0.8);
  }

  /* Le point de choc : à peine plus qu'une piqûre. */
  const pit = Math.max(3.4, radius * 0.1);
  ctx.fillStyle = "rgba(8,20,38,0.78)";
  flake(ctx, x, y, pit, random);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(x - pit * 0.35, y - pit * 0.35, pit * 0.36, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * La fissure : une seule ligne, fine, qui s'incurve doucement. Elle ne se ramifie
 * pas : une fissure de contrainte file droit, et ne se voit que là où la lumière
 * l'accroche.
 */
export function drawCrack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  cm: number,
  progress: number,
) {
  const random = seeded(23);
  const total = (24 + cm * 16) * progress;
  const phase = random() * 6;
  const shimmer = (t: number) =>
    0.5 + 0.34 * Math.sin(t * 17 + phase) + 0.16 * Math.sin(t * 41 + phase * 2);

  const run = (start: number, length: number, bend: number) => {
    const points: [number, number][] = [[x, y]];
    let [px, py] = [x, y];
    let a = start;
    const step = 7;
    const count = Math.max(2, Math.round(length / step));
    for (let i = 0; i < count; i++) {
      /* La courbe est lente ; seul un tout petit accroc la casse par moments. */
      a += bend + (random() - 0.5) * 0.05;
      if (random() < 0.05) a += (random() - 0.5) * 0.3;
      px += Math.cos(a) * step;
      py += Math.sin(a) * step;
      points.push([px, py]);
    }
    hairline(ctx, points, 2.5, 1, (t) => Math.max(0.5, 0.25 + shimmer(t)) * (1 - t * t * 0.4));
  };

  run(-0.5, total * 0.64, 0.006);
  run(Math.PI - 0.42, total * 0.36, -0.009);

  /* Une fissure part presque toujours d'un petit impact. */
  drawImpact(ctx, x, y, 0.5, Math.min(1, progress * 1.6));
}
