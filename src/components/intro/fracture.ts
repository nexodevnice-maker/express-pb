import { BufferAttribute, BufferGeometry } from "three";

/**
 * La brisure du pare-brise (ADR-108, complément du 2026-11-06 (2)) : non plus
 * une image de fissure étirée, mais de **vrais morceaux de verre**.
 *
 * Le motif est une toile d'araignée calculée une fois, avant la première
 * image, en hauteurs d'écran autour du point d'impact :
 *  - des **radiales** à intervalles irréguliers, qui ondulent un peu ;
 *  - des **anneaux** qui les relient en arcs bombés et ferment les éclats —
 *    pas tous : un arc manquant fusionne deux éclats, sinon la toile
 *    redevient un motif ;
 *  - au point de choc, des **micro-radiales** qui pulvérisent le verre en
 *    petits éclats ;
 *  - au-delà de la toile, les radiales continuent seules, bifurquent, et
 *    quelques arcs isolés les relient (`ribbons`).
 *
 * Chaque éclat est un polygone découpé en éventail depuis son centre : chaque
 * triangle connaît sa distance au bord, ce qui donne au shader un trait de
 * fissure net, d'une largeur exacte en pixels, à n'importe quelle finesse
 * d'écran. Chaque sommet porte aussi l'**heure d'arrivée** de la fissure
 * (0 au choc, 1 au plus loin) : propagation et réparation restent un seuil
 * qui avance et recule, sans rien redessiner.
 *
 * Les éclats du centre se détachent et volent vers l'œil ; ceux de la
 * couronne extérieure restent en place, fendus, à peine inclinés — la vue
 * se décale d'un éclat à l'autre comme à travers un vrai verre brisé.
 */

/** Rayon atteint par la fissure la plus longue, en hauteurs d'écran. */
export const FRACTURE_REACH = 0.95;

/** Les anneaux de la toile, en hauteurs d'écran. Le dernier la ferme. */
const RINGS = [0.017, 0.038, 0.066, 0.102, 0.148, 0.208, 0.285];
/** Les deux premières couronnes sont pulvérisées : deux fois plus de radiales. */
const MICRO_RINGS = 2;
/** Couronnes dont les éclats s'envolent (la suivante, à moitié). */
const FLY_RINGS = 4;
/** Une fissure en arc court moins vite qu'une radiale. */
const ARC_SLOW = 1.5;
/* 17 radiales (15 avant le 2026-11-07) : des secteurs plus étroits, donc des
   éclats plus fins. */
const RADIALS = 17;
/**
 * Un éclat qui s'envole est redécoupé tant qu'il dépasse cette aire (en
 * hauteurs d'écran au carré, ≈ 22 × 22 px sur téléphone) : un vrai verre
 * éclate en petits morceaux irréguliers, pas en tuiles de mosaïque.
 */
const FLY_PIECE_MAX = 0.0007;
/** Les éclats qui restent en place sont parfois refendus : la toile perd sa régularité. */
const STAY_SPLIT = 0.38;

type Pt = { x: number; y: number; arr: number };
type Edge = { pts: Pt[]; w: number };
type Radial = { r: number[]; a: number[]; end: number };
type Rnd = () => number;
type Cell = { edges: Edge[]; ring: number };

export type Fracture = {
  /** Les éclats : en place, puis en vol. */
  pieces: BufferGeometry;
  /** Les fissures hors de la toile, qui ne bougent jamais. */
  ribbons: BufferGeometry;
};

const TAU = Math.PI * 2;

function makeRadial(a0: number, end: number, cap: number, rnd: Rnd): Radial {
  const r = [0];
  const a = [a0];
  let rr = 0;
  let aa = a0;
  while (rr < end) {
    rr = Math.min(end, rr + (0.005 + rnd() * 0.011) * (1 + rr / 0.1));
    aa += (rnd() - 0.5) * 0.11;
    aa = a0 + Math.max(-cap, Math.min(cap, aa - a0));
    r.push(rr);
    a.push(aa);
  }
  return { r, a, end };
}

function angleAt(rad: Radial, r: number) {
  const { r: rs, a: as } = rad;
  for (let i = 1; i < rs.length; i++) {
    if (rs[i] >= r) {
      const k = (r - rs[i - 1]) / (rs[i] - rs[i - 1] || 1);
      return as[i - 1] + (as[i] - as[i - 1]) * k;
    }
  }
  return as[as.length - 1];
}

const polar = (r: number, a: number, arr: number): Pt => ({
  x: r * Math.cos(a),
  y: r * Math.sin(a),
  arr,
});

/** La radiale entre deux rayons, du centre vers l'extérieur. */
function radialPts(rad: Radial, r0: number, r1: number, shift = 0): Pt[] {
  const pts = [polar(r0, angleAt(rad, r0) + shift, r0 / FRACTURE_REACH)];
  for (let i = 0; i < rad.r.length; i++) {
    const r = rad.r[i];
    if (r > r0 + 1e-5 && r < r1 - 1e-5) pts.push(polar(r, rad.a[i] + shift, r / FRACTURE_REACH));
  }
  pts.push(polar(r1, angleAt(rad, r1) + shift, r1 / FRACTURE_REACH));
  return pts;
}

/**
 * Un arc d'anneau entre deux radiales, bombé (un peu vers l'extérieur, parfois
 * vers l'intérieur). La fissure y part de ses deux bouts et se rejoint.
 */
function arcPts(rA: number, aA: number, rB: number, aB: number, rnd: Rnd): Pt[] {
  const gap = aB - aA;
  const mid = (aA + aB) / 2;
  const rm = (rA + rB) / 2;
  /* 1 : un arc de cercle ; ≈ 0,96 : une corde droite ; en dessous, l'arc se
     creuse vers le choc, comme une toile qui pend. */
  const bulge = (rm / Math.cos(Math.min(gap, 1.2) / 2)) * (0.93 + rnd() * 0.09);
  const p0x = rA * Math.cos(aA);
  const p0y = rA * Math.sin(aA);
  const cx = bulge * Math.cos(mid);
  const cy = bulge * Math.sin(mid);
  const p1x = rB * Math.cos(aB);
  const p1y = rB * Math.sin(aB);
  const n = Math.max(2, Math.min(10, Math.ceil((gap * rm) / 0.009)));
  const xs: number[] = [];
  const ys: number[] = [];
  const lens: number[] = [];
  let len = 0;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = (1 - u) * (1 - u) * p0x + 2 * u * (1 - u) * cx + u * u * p1x;
    const y = (1 - u) * (1 - u) * p0y + 2 * u * (1 - u) * cy + u * u * p1y;
    if (i > 0) len += Math.hypot(x - xs[i - 1], y - ys[i - 1]);
    xs.push(x);
    ys.push(y);
    lens.push(len);
  }
  const k = ARC_SLOW / FRACTURE_REACH;
  return xs.map((x, i) => ({
    x,
    y: ys[i],
    arr: Math.min(rA / FRACTURE_REACH + lens[i] * k, rB / FRACTURE_REACH + (len - lens[i]) * k),
  }));
}

const reversed = (e: Edge): Edge => ({ pts: e.pts.slice().reverse(), w: e.w });

/** Le centre de gravité d'un polygone (celui des sommets ne suffit pas pour un éclat effilé). */
function centroid(poly: Pt[]) {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const c = p.x * q.y - q.x * p.y;
    a += c;
    cx += (p.x + q.x) * c;
    cy += (p.y + q.y) * c;
  }
  if (Math.abs(a) < 1e-12) {
    const n = poly.length;
    return { x: poly.reduce((s, p) => s + p.x, 0) / n, y: poly.reduce((s, p) => s + p.y, 0) / n };
  }
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

/** Une fissure hors de la toile : elle dévie, bifurque, s'arrête. */
function branch(
  out: { pts: Pt[]; w: number }[],
  x0: number,
  y0: number,
  a0: number,
  arr0: number,
  w: number,
  depth: number,
  rnd: Rnd,
) {
  const pts: Pt[] = [{ x: x0, y: y0, arr: arr0 }];
  let a = a0;
  let x = x0;
  let y = y0;
  let arr = arr0;
  for (let i = 0; i < 26; i++) {
    const r = Math.hypot(x, y);
    if (r > FRACTURE_REACH) break;
    const step = (0.008 + rnd() * 0.016) * (1 + r / 0.25);
    a += (rnd() - 0.5) * 0.2;
    const nx = x + Math.cos(a) * step;
    const ny = y + Math.sin(a) * step;
    arr += step / FRACTURE_REACH;
    pts.push({ x: nx, y: ny, arr });
    x = nx;
    y = ny;
    if (depth < 2 && rnd() < 0.07) {
      branch(out, x, y, a + (rnd() < 0.5 ? -1 : 1) * (0.25 + rnd() * 0.4), arr, w * 0.7, depth + 1, rnd);
    }
    if (i > 2 && rnd() < 0.11) break;
  }
  if (pts.length > 1) out.push({ pts, w });
}

/**
 * Construit la brisure. `rnd` est le hasard reproductible de la scène :
 * le même verre se brise toujours de la même façon, seul le point change.
 */
export function buildFracture(rnd: Rnd, crackMs: number): Fracture {
  const slice = TAU / RADIALS;
  const base = rnd() * TAU;
  const angles = Array.from({ length: RADIALS }, (_, i) => base + slice * (i + (rnd() - 0.5) * 0.7));
  const last = RINGS.length - 1;

  const mains = angles.map((a, i) => {
    const prev = angles[(i + RADIALS - 1) % RADIALS] - (i === 0 ? TAU : 0);
    const next = angles[(i + 1) % RADIALS] + (i === RADIALS - 1 ? TAU : 0);
    const cap = Math.min(0.06, 0.3 * Math.min(a - prev, next - a));
    return makeRadial(a, 0.5 + rnd() * 0.45, cap, rnd);
  });
  const jitter = () => 1 + (rnd() - 0.5) * 0.22;
  /* Chaque radiale croise les anneaux à sa façon, d'autant plus librement
     qu'on s'éloigne du choc : sans cela, la toile dessinait des cercles —
     une cible, pas un verre brisé. L'ordre des anneaux est toujours tenu. */
  const cross = mains.map(() => {
    const out: number[] = [];
    RINGS.forEach((r, k) => {
      const free = 0.18 + (k / (RINGS.length - 1)) * 0.42;
      const v = r * (1 + (rnd() - 0.5) * free);
      out.push(k > 0 ? Math.max(v, out[k - 1] * 1.14) : v);
    });
    return out;
  });

  /* Les micro-radiales, au milieu de chaque secteur, jusqu'au deuxième anneau. */
  const micros = angles.map((a, i) => {
    const next = angles[(i + 1) % RADIALS] + (i === RADIALS - 1 ? TAU : 0);
    const mid = a + (next - a) * (0.5 + (rnd() - 0.5) * 0.35);
    return makeRadial(mid, RINGS[MICRO_RINGS - 1] * 1.2, 0.02, rnd);
  });
  const crossM = micros.map(() => RINGS.slice(0, MICRO_RINGS).map((r) => r * jitter()));

  const cells: Cell[] = [];
  const ribbonLines: { pts: Pt[]; w: number }[] = [];

  for (let i = 0; i < RADIALS; i++) {
    const j = (i + 1) % RADIALS;
    const shiftB = i === RADIALS - 1 ? TAU : 0;
    const A = mains[i];
    const B = mains[j];
    const M = micros[i];
    const aA = (k: number) => angleAt(A, cross[i][k]);
    const aB = (k: number) => angleAt(B, cross[j][k]) + shiftB;
    const aM = (k: number) => angleAt(M, crossM[i][k]);

    const radA = (k0: number, k1: number): Edge => ({
      pts: radialPts(A, k0 < 0 ? 0 : cross[i][k0], cross[i][k1]),
      w: 1,
    });
    const radB = (k0: number, k1: number): Edge => ({
      pts: radialPts(B, k0 < 0 ? 0 : cross[j][k0], cross[j][k1], shiftB),
      w: 1,
    });
    const radM = (k0: number, k1: number): Edge => ({
      pts: radialPts(M, k0 < 0 ? 0 : crossM[i][k0], crossM[i][k1]),
      w: 1,
    });

    /* Les couronnes pulvérisées : deux demi-secteurs. */
    const arcAM: Edge[] = [];
    const arcMB: Edge[] = [];
    for (let k = 0; k < MICRO_RINGS; k++) {
      arcAM.push({ pts: arcPts(cross[i][k], aA(k), crossM[i][k], aM(k), rnd), w: 1 });
      arcMB.push({ pts: arcPts(crossM[i][k], aM(k), cross[j][k], aB(k), rnd), w: 1 });
    }
    for (let k = 0; k < MICRO_RINGS; k++) {
      const lo = k - 1;
      const left: Edge[] = [radA(lo, k), arcAM[k], reversed(radM(lo, k))];
      const right: Edge[] = [radM(lo, k), arcMB[k], reversed(radB(lo, k))];
      if (k > 0) {
        left.push(reversed(arcAM[k - 1]));
        right.push(reversed(arcMB[k - 1]));
      }
      cells.push({ edges: left, ring: k }, { edges: right, ring: k });
    }

    /* Les couronnes suivantes : un arc sur quatre manque, deux éclats n'en
       font qu'un. Le dernier anneau est toujours là : il ferme la toile, et
       son trait est entier (personne de l'autre côté pour en tracer la
       moitié). */
    let lo = MICRO_RINGS - 1;
    let inner: Edge[] = [arcAM[lo], arcMB[lo]];
    for (let k = MICRO_RINGS; k <= last; k++) {
      if (k < last && rnd() < 0.34) continue;
      const arc: Edge = { pts: arcPts(cross[i][k], aA(k), cross[j][k], aB(k), rnd), w: k === last ? 2 : 1 };
      const edges: Edge[] = [radA(lo, k), arc, reversed(radB(lo, k))];
      for (let e = inner.length - 1; e >= 0; e--) edges.push(reversed(inner[e]));
      cells.push({ edges, ring: k });
      inner = [arc];
      lo = k;
    }

    /* Au-delà de la toile : la radiale continue seule, et bifurque. */
    const out = radialPts(A, cross[i][last], A.end);
    ribbonLines.push({ pts: out, w: 1 });
    for (let p = 1; p < out.length - 1; p++) {
      if (rnd() < 0.16) {
        const q = out[p];
        const dir = Math.atan2(out[p + 1].y - q.y, out[p + 1].x - q.x);
        branch(ribbonLines, q.x, q.y, dir + (rnd() < 0.5 ? -1 : 1) * (0.2 + rnd() * 0.35), q.arr, 0.7, 1, rnd);
      }
    }
    /* … et quelques arcs isolés, plus loin. */
    for (const ring of [0.42, 0.6]) {
      const r1 = ring * (1 + (rnd() - 0.5) * 0.5);
      const r2 = ring * (1 + (rnd() - 0.5) * 0.5);
      if (A.end > r1 * 1.05 && B.end > r2 * 1.05 && rnd() < 0.24) {
        ribbonLines.push({ pts: arcPts(r1, angleAt(A, r1), r2, angleAt(B, r2) + shiftB, rnd), w: 0.8 });
      }
    }
  }

  /* Les éclats refendus par des fissures secondaires (2026-11-07). */
  const split: Cell[] = [];
  for (const cell of cells) {
    const flies = cell.ring <= FLY_RINGS;
    if (flies) {
      for (const piece of splitPiece(cell.edges, FLY_PIECE_MAX, 2, rnd)) split.push({ edges: piece, ring: cell.ring });
    } else if (rnd() < STAY_SPLIT) {
      for (const piece of splitPiece(cell.edges, 0, 0, rnd)) split.push({ edges: piece, ring: cell.ring });
    } else {
      split.push(cell);
    }
  }

  return { pieces: piecesGeometry(split, crackMs, rnd), ribbons: ribbonsGeometry(ribbonLines) };
}

/* ── Les fissures secondaires ──────────────────────────────────────────── */

/** Le contour d'un éclat, un segment par arête, chacun avec la largeur de son trait. */
function segmentsOf(edges: Edge[]): Edge[] {
  const out: Edge[] = [];
  for (const e of edges) for (let k = 0; k < e.pts.length - 1; k++) out.push({ pts: [e.pts[k], e.pts[k + 1]], w: e.w });
  return out;
}

function polyArea(segs: Edge[]) {
  let a = 0;
  for (const s of segs) a += s.pts[0].x * s.pts[1].y - s.pts[1].x * s.pts[0].y;
  return Math.abs(a) / 2;
}

const lerpPt = (p: Pt, q: Pt, t: number): Pt => ({
  x: p.x + (q.x - p.x) * t,
  y: p.y + (q.y - p.y) * t,
  arr: p.arr + (q.arr - p.arr) * t,
});

/**
 * Coupe un éclat en deux par une fissure secondaire : une corde un peu
 * brisée, d'un côté à l'autre, qui part de son bout le plus tôt fendu et
 * court moins vite qu'une radiale. Recommence sur chaque moitié tant qu'elle
 * dépasse `maxArea` (au plus `depth` fois de plus). `maxArea` à 0 : une
 * seule coupe.
 */
function splitPiece(edges: Edge[], maxArea: number, depth: number, rnd: Rnd): Edge[][] {
  const segs = segmentsOf(edges);
  const n = segs.length;
  if (n < 4) return [edges];
  const area = polyArea(segs);
  if (maxArea > 0 && area <= maxArea) return [edges];

  /* Deux arêtes à peu près opposées, coupées loin de leurs bouts. */
  const i = Math.floor(rnd() * n);
  const span = Math.max(1, Math.floor(n / 5));
  const j = (i + Math.floor(n / 2) + Math.floor((rnd() * 2 - 1) * span) + n) % n;
  if (j === i || (j + 1) % n === i || (i + 1) % n === j) return [edges];
  const A = lerpPt(segs[i].pts[0], segs[i].pts[1], 0.3 + rnd() * 0.4);
  const B = lerpPt(segs[j].pts[0], segs[j].pts[1], 0.3 + rnd() * 0.4);

  /* La corde, en trois pas légèrement déviés ; la fissure y arrive par ses deux bouts. */
  const len = Math.hypot(B.x - A.x, B.y - A.y);
  if (len < 1e-4) return [edges];
  const nx = -(B.y - A.y) / len;
  const ny = (B.x - A.x) / len;
  const k = ARC_SLOW / FRACTURE_REACH;
  const chord: Pt[] = [A];
  for (const u of [1 / 3, 2 / 3]) {
    const dev = (rnd() - 0.5) * 0.12 * len;
    chord.push({
      x: A.x + (B.x - A.x) * u + nx * dev,
      y: A.y + (B.y - A.y) * u + ny * dev,
      arr: Math.min(1, Math.min(A.arr + u * len * k, B.arr + (1 - u) * len * k)),
    });
  }
  chord.push(B);
  const cw = 0.75;
  const chordEdges = (pts: Pt[]): Edge[] => pts.slice(0, -1).map((p, m) => ({ pts: [p, pts[m + 1]], w: cw }));

  /* Moitié 1 : de A, le long du contour, jusqu'à B, puis la corde de B à A. */
  const half = (from: number, to: number, start: Pt, end: Pt, back: Pt[]): Edge[] => {
    const out: Edge[] = [{ pts: [start, segs[from].pts[1]], w: segs[from].w }];
    for (let m = (from + 1) % n; m !== to; m = (m + 1) % n) out.push(segs[m]);
    out.push({ pts: [segs[to].pts[0], end], w: segs[to].w });
    return out.concat(chordEdges(back));
  };
  const one = half(i, j, A, B, chord.slice().reverse());
  const two = half(j, i, B, A, chord);
  if (depth <= 0) return [one, two];
  return [...splitPiece(one, maxArea, depth - 1, rnd), ...splitPiece(two, maxArea, depth - 1, rnd)];
}

/* ── Les éclats ────────────────────────────────────────────────────────── */

function piecesGeometry(cells: { edges: Edge[]; ring: number }[], crackMs: number, rnd: Rnd) {
  type Piece = {
    tris: number[];
    cell: number[];
    spin: number[];
    fly: number[];
    misc: number[];
    dz: number;
  };
  const pieces: Piece[] = [];

  for (const cell of cells) {
    const loop: Pt[] = [];
    for (const e of cell.edges) for (let k = 0; k < e.pts.length - 1; k++) loop.push(e.pts[k]);
    if (loop.length < 3) continue;
    const c = centroid(loop);
    let cellArr = 0;
    for (const p of loop) cellArr = Math.max(cellArr, p.arr);

    /* Son vol : plus il est près du choc, plus il part tôt, loin et vite. */
    const flies = cell.ring < FLY_RINGS || (cell.ring === FLY_RINGS && rnd() < 0.55);
    const ux = Math.hypot(c.x, c.y) > 1e-6 ? c.x / Math.hypot(c.x, c.y) : 1;
    const uy = Math.hypot(c.x, c.y) > 1e-6 ? c.y / Math.hypot(c.x, c.y) : 0;
    const near = 1 - cell.ring / (FLY_RINGS + 1);
    const out = (0.025 + rnd() * 0.1) * (0.6 + near);
    const side = (rnd() - 0.5) * 0.05;
    const dz = flies ? (0.1 + rnd() * 0.26) * (0.7 + near * 0.6) : 0;
    /* Il ne part qu'une fois entouré par la fissure : le front court en
       « ease-out » cubique sur `crackMs`, il atteint `a` à t = 1 − ∛(1 − a). */
    const reached = 1 - Math.cbrt(1 - Math.min(cellArr, 0.999));
    const delay = flies ? reached * crackMs + 40 + rnd() * 70 : -1;
    let ax = rnd() - 0.5;
    let ay = rnd() - 0.5;
    let az = (rnd() - 0.5) * 0.6;
    const al = Math.hypot(ax, ay, az) || 1;
    ax /= al;
    ay /= al;
    az /= al;
    /* Un petit éclat tourne plus vite qu'un grand. */
    let size = 0;
    for (const p of loop) size = Math.max(size, Math.hypot(p.x - c.x, p.y - c.y));
    const small = Math.max(0, Math.min(1, 1 - size / 0.04));
    const spin = flies ? (0.9 + rnd() * 2.2) * (1 + small * 1.1) * (rnd() < 0.5 ? -1 : 1) : 0;
    const tilt = (0.018 + rnd() * 0.02) * (rnd() < 0.5 ? -1 : 1);
    const dock = flies ? near * 110 + rnd() * 50 : 0;
    const seed = rnd();

    const tris: number[] = [];
    for (const e of cell.edges) {
      for (let k = 0; k < e.pts.length - 1; k++) {
        const p = e.pts[k];
        const q = e.pts[k + 1];
        const ex = q.x - p.x;
        const ey = q.y - p.y;
        const el = Math.hypot(ex, ey);
        if (el < 1e-6) continue;
        const dist = Math.abs(ex * (c.y - p.y) - ey * (c.x - p.x)) / el;
        const ang = Math.atan2(ey, ex);
        /* local.x, local.y, distance au bord, arrivée · largeur du trait, orientation */
        tris.push(
          0, 0, dist, (p.arr + q.arr) / 2, e.w, ang,
          p.x - c.x, p.y - c.y, 0, p.arr, e.w, ang,
          q.x - c.x, q.y - c.y, 0, q.arr, e.w, ang,
        );
      }
    }
    pieces.push({
      tris,
      cell: [c.x, c.y, cellArr, seed],
      spin: [ax, ay, az, spin],
      fly: [ux * out - uy * side, uy * out + ux * side, dz, delay],
      misc: [dock, tilt],
      dz,
    });
  }

  /* Pas de tampon de profondeur : les éclats sont peints du plus loin au plus
     près de l'œil. Ceux qui restent en place d'abord. */
  pieces.sort((a, b) => a.dz - b.dz);

  const count = pieces.reduce((n, p) => n + p.tris.length / 6, 0);
  const geo = new Float32Array(count * 4);
  const edge = new Float32Array(count * 2);
  const cell = new Float32Array(count * 4);
  const spin = new Float32Array(count * 4);
  const fly = new Float32Array(count * 4);
  const misc = new Float32Array(count * 2);
  let v = 0;
  for (const p of pieces) {
    for (let k = 0; k < p.tris.length; k += 6, v++) {
      geo.set([p.tris[k], p.tris[k + 1], p.tris[k + 2], p.tris[k + 3]], v * 4);
      edge.set([p.tris[k + 4], p.tris[k + 5]], v * 2);
      cell.set(p.cell, v * 4);
      spin.set(p.spin, v * 4);
      fly.set(p.fly, v * 4);
      misc.set(p.misc, v * 2);
    }
  }
  const geometry = new BufferGeometry();
  /* Les positions sont calculées dans le shader ; celles-ci ne servent qu'au
     décompte des sommets. */
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("aGeo", new BufferAttribute(geo, 4));
  geometry.setAttribute("aEdge", new BufferAttribute(edge, 2));
  geometry.setAttribute("aCell", new BufferAttribute(cell, 4));
  geometry.setAttribute("aSpin", new BufferAttribute(spin, 4));
  geometry.setAttribute("aFly", new BufferAttribute(fly, 4));
  geometry.setAttribute("aMisc", new BufferAttribute(misc, 2));
  return geometry;
}

/* ── Les fissures hors de la toile ─────────────────────────────────────── */

/**
 * Chaque segment devient un ruban de deux triangles, élargi dans le shader à
 * la largeur exacte du trait en pixels (plus un pixel d'anticrénelage).
 */
function ribbonsGeometry(lines: { pts: Pt[]; w: number }[]) {
  const seg: number[] = [];
  const meta: number[] = [];
  for (const { pts, w } of lines) {
    for (let k = 0; k < pts.length - 1; k++) {
      const p = pts[k];
      const q = pts[k + 1];
      const l = Math.hypot(q.x - p.x, q.y - p.y);
      if (l < 1e-6) continue;
      const tx = (q.x - p.x) / l;
      const ty = (q.y - p.y) / l;
      const corners: [Pt, number][] = [
        [p, -1],
        [q, -1],
        [q, 1],
        [p, -1],
        [q, 1],
        [p, 1],
      ];
      for (const [pt, s] of corners) {
        seg.push(pt.x, pt.y, tx, ty);
        meta.push(s, pt.arr, w);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array((seg.length / 4) * 3), 3));
  geometry.setAttribute("aSeg", new BufferAttribute(new Float32Array(seg), 4));
  geometry.setAttribute("aMeta", new BufferAttribute(new Float32Array(meta), 3));
  return geometry;
}
