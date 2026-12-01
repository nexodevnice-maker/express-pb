"use client";

import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  CanvasTexture,
  Color,
  DoubleSide,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  RepeatWrapping,
  Scene,
  Shape,
  ShapeGeometry,
  ShaderMaterial,
  NoColorSpace,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import {
  clampSpot,
  DAMAGE_TEXTURE,
  drawCrack,
  drawImpact,
  SCENE_FADE_MS,
  seeded,
} from "@/components/windshield-damage";

export type DamageKind = "impact" | "fissure";

/**
 * Le pare-brise du diagnostic, vu du siège conducteur (ADR-073) : verre bombé,
 * route qui défile, essuie-glaces, rétroviseur, et le dégât dessiné sur le verre.
 *
 * Pensé pour un téléphone, qui a déjà rechargé la page faute de mémoire
 * (ADR-067) :
 *  - aucune lumière ni matériau physique : uniquement des `MeshBasicMaterial`
 *    et des textures peintes une fois. Les reflets sont dessinés, pas calculés ;
 *  - 30 images par seconde au plus, densité limitée à 2, et **rien ne tourne
 *    hors de l'écran** ;
 *  - tout est peint dans l'ordre (`renderOrder`), sans tampon de profondeur.
 *
 * Ce fichier n'est chargé qu'à l'approche de la section. Si WebGL échoue ou que
 * le contexte est perdu, `onFail` rend la main au dessin SVG, resté dessous.
 */

const WIDTH_UNITS = { far: 1, near: 1.3 };

/** Un point du verre : plus étroit en haut, bombé, incliné vers le conducteur. */
function bendGlass(geometry: PlaneGeometry) {
  const position = geometry.attributes.position as BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) + 0.5;
    const v = position.getY(i) + 0.5;
    const half = WIDTH_UNITS.near + (WIDTH_UNITS.far - WIDTH_UNITS.near) * v;
    const x = (u - 0.5) * 2 * half;
    position.setXYZ(
      i,
      x,
      -0.66 + 1.3 * v - 0.05 * x * x,
      (v - 0.5) * 0.5 + 0.13 * x * x,
    );
  }
  position.needsUpdate = true;
}

function paint(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { canvas, ctx, texture };
}

export type WindshieldSceneProps = {
  kind: DamageKind;
  size: number;
  /** Position du dégât, de 0 à 1 dans le cadre de l'image. */
  spot: [number, number];
  /** Chaque incrément rejoue un passage d'essuie-glaces. */
  wipe: number;
  className?: string;
  onReady: () => void;
  onFail: () => void;
};

type Damage = { kind: DamageKind; size: number; spot: [number, number] };

export default function WindshieldScene({
  kind,
  size,
  spot,
  wipe,
  className = "",
  onReady,
  onFail,
}: WindshieldSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setDamageRef = useRef<((d: Damage, animate: boolean) => void) | null>(null);
  const wipeRef = useRef<(() => void) | null>(null);
  /* Les rappels et le premier dégât sont lus sans relancer la scène. */
  const latest = useRef({ kind, size, spot, onReady, onFail });
  useEffect(() => {
    latest.current = { kind, size, spot, onReady, onFail };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: false,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      latest.current.onFail();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.sortObjects = true;

    const scene = new Scene();
    scene.background = new Color("#f2a986");
    /* La brume de l'heure dorée, la même que celle des shaders du paysage. */
    scene.fog = new Fog("#f2a986", 24, 150);

    const camera = new PerspectiveCamera(36, 340 / 214, 0.1, 200);

    const disposers: (() => void)[] = [];
    const material = (options: ConstructorParameters<typeof MeshBasicMaterial>[0]) => {
      const m = new MeshBasicMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: DoubleSide,
        fog: false,
        ...options,
      });
      disposers.push(() => m.dispose());
      return m;
    };
    const add = (
      geometry: Mesh["geometry"],
      mat: MeshBasicMaterial | ShaderMaterial,
      order: number,
      parent: Scene | Group = scene,
    ) => {
      const mesh = new Mesh(geometry, mat);
      mesh.renderOrder = order;
      parent.add(mesh);
      disposers.push(() => geometry.dispose());
      return mesh;
    };
    const texture = (...args: Parameters<typeof paint>) => {
      const painted = paint(...args);
      disposers.push(() => painted.texture.dispose());
      return painted;
    };

    /* ── Le paysage (ADR-101) : la Côte au coucher du soleil, mer agitée. ───
       Tout est calculé sur place, rien n'est téléchargé : une texture de bruit
       peinte une fois (256 × 256), que de petits shaders lisent pour la mer,
       la route, la garrigue et les nuages — quelques lectures de texture par
       point, rien de plus. Le reste reste peint une fois, comme avant (ADR-073). */
    const SPEED = 5.5;
    const time = { value: 0 };

    /* Le bruit : quatre octaves de bruit de valeur, raccordables bord à bord.
       R et G : deux champs indépendants ; B : un grain fin. */
    const noise = texture(256, 256, (ctx) => {
      const N = 256;
      const field = (seed: number, cells: number) => {
        const r = seeded(seed);
        const grid = Array.from({ length: cells * cells }, () => r());
        const at = (x: number, y: number) => grid[((y % cells) + cells) % cells * cells + ((x % cells) + cells) % cells];
        return (u: number, v: number) => {
          const x = u * cells;
          const y = v * cells;
          const x0 = Math.floor(x);
          const y0 = Math.floor(y);
          const fx = x - x0;
          const fy = y - y0;
          const sx = fx * fx * (3 - 2 * fx);
          const sy = fy * fy * (3 - 2 * fy);
          const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
          const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
          return a + (b - a) * sy;
        };
      };
      const fbm = (seed: number, base: number) => {
        const octaves = [0, 1, 2, 3].map((o) => field(seed + o * 17, base << o));
        return (u: number, v: number) =>
          octaves.reduce((sum, f, o) => sum + f(u, v) / (1 << o), 0) / 1.875;
      };
      const r1 = fbm(71, 4);
      const r2 = fbm(97, 6);
      const grain = field(131, 64);
      const img = ctx.createImageData(N, N);
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const i = (y * N + x) * 4;
          img.data[i] = r1(x / N, y / N) * 255;
          img.data[i + 1] = r2(x / N, y / N) * 255;
          img.data[i + 2] = grain(x / N, y / N) * 255;
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    });
    noise.texture.colorSpace = NoColorSpace;
    noise.texture.wrapS = RepeatWrapping;
    noise.texture.wrapT = RepeatWrapping;

    /* Le soleil se couche sur la mer, à gauche : la brume dorée et les reflets
       s'y accordent, et une lumière chaude teinte tout ce qu'il éclaire. */
    const SUN_ANGLE = -0.21;
    const HAZE = "vec3(0.96, 0.66, 0.50)";
    const shader = (fragment: string, extra: Record<string, { value: unknown }> = {}) => {
      const m = new ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: DoubleSide,
        uniforms: { uTime: time, uNoise: { value: noise.texture }, ...extra },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform float uTime;
          uniform sampler2D uNoise;
          varying vec3 vWorld;
          varying vec2 vUv;
          const float SPEED = ${SPEED.toFixed(2)};
          const vec3 HAZE = ${HAZE};
          vec4 nz(vec2 p) { return texture2D(uNoise, p); }
          /* La lumière du soir : orangée, rasante. */
          vec3 dusk(vec3 c) { return c * vec3(1.02, 0.78, 0.62); }
          /* La brume monte avec la distance : la profondeur sans tampon de profondeur. */
          vec3 haze(vec3 c, float strength) {
            float d = clamp((-vWorld.z - 12.0) / 130.0, 0.0, 1.0);
            return mix(c, HAZE, pow(d, 1.5) * strength * 0.75);
          }
          ${fragment}`,
      });
      disposers.push(() => m.dispose());
      return m;
    };

    /* Le ciel, peint une fois : le dégradé de l'heure dorée, le soleil, puis
       les crêtes de l'arrière-pays, de plus en plus pâles avec la distance. */
    const sky = texture(1024, 512, (ctx) => {
      /* Du bleu nuit au zénith à l'or de l'horizon, en passant par le mauve. */
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#14234f");
      g.addColorStop(0.3, "#3b3f82");
      g.addColorStop(0.55, "#8b4f8a");
      g.addColorStop(0.75, "#e0705a");
      g.addColorStop(0.9, "#f7a356");
      g.addColorStop(1, "#ffd27a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 512);
      /* Le feu du couchant, large sur l'horizon côté mer. */
      const warm = ctx.createRadialGradient(380, 492, 0, 380, 492, 560);
      warm.addColorStop(0, "rgba(255,170,90,0.75)");
      warm.addColorStop(0.45, "rgba(240,110,80,0.25)");
      warm.addColorStop(1, "rgba(240,110,80,0)");
      ctx.fillStyle = warm;
      ctx.fillRect(0, 0, 1024, 512);
      /* Le soleil, posé sur la mer, un disque à peine écrasé. */
      const sun = ctx.createRadialGradient(380, 494, 0, 380, 494, 150);
      sun.addColorStop(0, "rgba(255,250,225,1)");
      sun.addColorStop(0.1, "rgba(255,226,150,1)");
      sun.addColorStop(0.2, "rgba(255,170,90,0.75)");
      sun.addColorStop(0.5, "rgba(250,120,70,0.25)");
      sun.addColorStop(1, "rgba(250,120,70,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, 1024, 512);
      /* Les crêtes : un bruit à plusieurs échelles, seulement à droite de la route. */
      const ridge = (from: number, base: number, height: number, top: string, bottom: string, seed: number, snow = false) => {
        const r = seeded(seed);
        const phase = [r() * 9, r() * 9, r() * 9];
        const y = (x: number) => {
          const rise = Math.min(1, (x - from) / 170);
          const wave =
            Math.sin(x * 0.009 + phase[0]) * 0.5 +
            Math.sin(x * 0.023 + phase[1]) * 0.3 +
            Math.sin(x * 0.061 + phase[2]) * 0.12 +
            0.85;
          return base - wave * height * rise * (0.92 + r() * 0.08);
        };
        const pts: [number, number][] = [];
        for (let x = from; x <= 1024; x += 4) pts.push([x, y(x)]);
        const grad = ctx.createLinearGradient(0, base - height * 1.7, 0, base);
        grad.addColorStop(0, top);
        grad.addColorStop(1, bottom);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(from, 512);
        for (const [x, yy] of pts) ctx.lineTo(x, yy);
        ctx.lineTo(1024, 512);
        ctx.fill();
        if (snow) {
          ctx.fillStyle = "rgba(255,200,205,0.8)";
          ctx.beginPath();
          for (let i = 1; i < pts.length - 1; i++) {
            const [x, yy] = pts[i];
            if (yy < pts[i - 1][1] && yy <= pts[i + 1][1] && base - yy > height * 0.9) {
              ctx.moveTo(x - 14, yy + 11);
              ctx.lineTo(x, yy);
              ctx.lineTo(x + 15, yy + 12);
              ctx.lineTo(x + 6, yy + 8);
              ctx.lineTo(x - 2, yy + 10);
              ctx.closePath();
            }
          }
          ctx.fill();
        }
      };
      /* Au couchant, les crêtes deviennent des silhouettes mauves, de plus en
         plus sombres en approchant ; la neige des Alpes prend le rose. */
      ridge(460, 482, 70, "#9a7aa6", "#c08a98", 3, true);
      ridge(490, 492, 44, "#6e5a86", "#8a6582", 9);
      ridge(540, 503, 28, "#4a3f66", "#5d4766", 14);
      ridge(600, 510, 14, "#3a2f4d", "#45344f", 21);
      /* Un village perché, au bord de la crête, qui prend le soleil. */
      const r = seeded(5);
      /* Les premières fenêtres allumées. */
      const walls = ["#f2b98a", "#e9a27a", "#ffd9a0", "#d98f6c"];
      for (let i = 0; i < 30; i++) {
        const x = 690 + r() * 96;
        const yy = 462 + Math.abs(x - 738) * 0.22 + r() * 9;
        ctx.fillStyle = walls[i % 4];
        ctx.fillRect(x, yy, 6, 6);
        ctx.fillStyle = "#b85c38";
        ctx.fillRect(x - 0.5, yy - 1.6, 7, 2);
      }
    });
    const skyMesh = add(new PlaneGeometry(170, 42), material({ map: sky.texture }), 0);
    skyMesh.position.set(0, 18.4, -100);

    /* Le halo du soleil, qui respire à peine. */
    const flare = texture(256, 256, (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, "rgba(255,240,200,0.95)");
      g.addColorStop(0.18, "rgba(255,180,110,0.45)");
      g.addColorStop(1, "rgba(255,150,90,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    const flareMesh = add(
      new PlaneGeometry(40, 40),
      material({ map: flare.texture, blending: AdditiveBlending, opacity: 0.6 }),
      0.3,
    );
    flareMesh.position.set(-21.9, -2.4, -99);

    /* Les nuages : deux couches de bruit qui glissent l'une sur l'autre, le
       bord tourné vers le soleil plus clair. */
    const cloudMesh = add(
      new PlaneGeometry(170, 26),
      shader(/* glsl */ `
        void main() {
          vec2 p = vUv * vec2(3.2, 1.0);
          float a = nz(p * 0.55 + vec2(uTime * 0.0035, 0.0)).r;
          float b = nz(p * 1.3 + vec2(uTime * 0.007, 0.31)).g;
          float shape = smoothstep(0.52, 0.78, a * 0.7 + b * 0.45);
          shape *= smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
          /* Le dessous des nuages prend le feu du couchant, le dessus reste mauve. */
          float under = smoothstep(0.75, 0.2, vUv.y) + smoothstep(0.5, 0.0, vUv.x) * 0.5;
          vec3 c = mix(vec3(0.55, 0.42, 0.62), vec3(1.0, 0.62, 0.42), clamp(under, 0.0, 1.0));
          gl_FragColor = vec4(c, shape * 0.85);
        }`),
      0.5,
    );
    cloudMesh.position.set(0, 24, -99);

    /* Trois mouettes qui passent, très loin, en battant des ailes. */
    const gull = texture(128, 64, (ctx) => {
      ctx.clearRect(0, 0, 128, 64);
      ctx.strokeStyle = "#2a1f33";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(8, 30);
      ctx.quadraticCurveTo(34, 8, 64, 34);
      ctx.quadraticCurveTo(94, 8, 120, 30);
      ctx.stroke();
    });
    const gullMaterial = material({ map: gull.texture, opacity: 0.8 });
    const gulls = [
      { x: -20, y: 13, z: -70, s: 1.2, speed: 0.9, phase: 0 },
      { x: -14, y: 15, z: -72, s: 0.9, speed: 0.9, phase: 1.7 },
      { x: 8, y: 17, z: -80, s: 0.8, speed: 0.6, phase: 3.1 },
    ].map((g) => ({ ...g, mesh: add(new PlaneGeometry(g.s * 2, g.s), gullMaterial, 0.6) }));

    const ground = (width: number, x: number, order: number, mat: ShaderMaterial | MeshBasicMaterial) => {
      const mesh = add(new PlaneGeometry(width, 120), mat, order);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, -1.15, -58);
      return mesh;
    };

    /* La mer : la houle en deux couches de bruit, le chemin de lumière du
       soleil qui scintille jusqu'à nous, l'écume qui va et vient sur le sable. */
    ground(
      150,
      -81.6,
      1,
      shader(/* glsl */ `
        void main() {
          vec2 p = vWorld.xz;
          float dist = -vWorld.z;
          /* Mer agitée : trois houles qui se croisent, poussées par le vent. */
          vec2 flow = vec2(0.0, uTime * SPEED * 0.022);
          vec2 wind = vec2(uTime * 0.018, uTime * 0.012);
          float w1 = nz(p * vec2(0.02, 0.055) + flow + wind).r;
          float w2 = nz(p * vec2(0.055, 0.14) + flow * 1.7 - wind * 1.6).g;
          float w3 = nz(p * vec2(0.12, 0.3) + flow * 2.4 + wind * 2.3).r;
          float waves = w1 * 0.5 + w2 * 0.32 + w3 * 0.18;
          vec3 deep = vec3(0.06, 0.12, 0.30);
          vec3 open = vec3(0.34, 0.26, 0.42);
          vec3 c = mix(deep, open, smoothstep(0.0, 70.0, dist));
          c += (waves - 0.5) * 0.28;
          /* Les moutons : l'écume sur les crêtes, plus nette de près. */
          float crest = smoothstep(0.66, 0.78, waves + w3 * 0.08) * smoothstep(80.0, 6.0, dist);
          c = mix(c, vec3(0.98, 0.86, 0.78), crest * 0.7);
          /* Le chemin de lumière : là où le reflet renvoie au soleil. */
          float ang = atan(vWorld.x / max(dist, 0.5)) - ${SUN_ANGLE.toFixed(2)};
          float path = exp(-ang * ang / (0.01 + 0.05 / (1.0 + dist * 0.06)));
          float sparkle = smoothstep(0.64, 0.9, w2 * 0.55 + nz(p * 0.31 + vec2(uTime * 0.05, flow.y * 3.0)).b * 0.55);
          c += vec3(1.0, 0.68, 0.36) * (path * 0.8 + sparkle * path * 2.6);
          /* L'écume : une frange qui respire contre la plage. */
          float shore = -6.6 - vWorld.x;
          float wash = 0.55 + 0.4 * sin(uTime * 1.3 + vWorld.z * 0.08);
          float foam = smoothstep(wash, 0.0, shore) * smoothstep(0.35, 0.75, nz(p * 0.4 + flow * 2.0).g + 0.25);
          c = mix(c, vec3(1.0, 0.9, 0.84), foam * 0.85);
          gl_FragColor = vec4(haze(c, 0.5), 1.0);
        }`),
    );

    /* La plage : du sable chaud, plus sombre là où la vague vient de passer. */
    ground(
      3.6,
      -4.85,
      1.2,
      shader(/* glsl */ `
        void main() {
          vec2 p = vWorld.xz + vec2(0.0, uTime * SPEED);
          vec3 sand = vec3(0.91, 0.82, 0.64);
          float g = nz(p * 0.9).b;
          vec3 c = sand * (0.92 + g * 0.14);
          float wet = smoothstep(-5.9, -6.6, vWorld.x);
          c = mix(c, vec3(0.70, 0.62, 0.48), wet * 0.6);
          gl_FragColor = vec4(haze(dusk(c), 0.9), 1.0);
        }`),
    );

    /* La garrigue : olivier, herbe sèche, ocre, maquis sombre, qui défile. */
    ground(
      160,
      84,
      1,
      shader(/* glsl */ `
        void main() {
          vec2 p = vWorld.xz + vec2(0.0, uTime * SPEED);
          float a = nz(p * 0.035).r;
          float b = nz(p * 0.11).g;
          float g = nz(p * 0.9).b;
          vec3 olive = vec3(0.42, 0.52, 0.29);
          vec3 dry = vec3(0.76, 0.66, 0.40);
          vec3 scrub = vec3(0.28, 0.40, 0.26);
          vec3 ochre = vec3(0.66, 0.46, 0.30);
          vec3 c = mix(olive, dry, smoothstep(0.35, 0.7, a));
          c = mix(c, scrub, smoothstep(0.55, 0.8, b) * 0.85);
          c = mix(c, ochre, smoothstep(0.72, 0.9, a * 0.5 + b * 0.6) * 0.6);
          c *= 0.9 + g * 0.18;
          gl_FragColor = vec4(haze(dusk(c), 1.0), 1.0);
        }`),
    );

    /* La route : l'enrobé et son grain, l'usure sous les roues, quelques
       reprises, les lignes de rive, la ligne axiale en tirets et les plots
       réfléchissants qui accrochent le soleil. Tout défile avec la vitesse. */
    ground(
      7.4,
      0.6,
      2,
      shader(/* glsl */ `
        float band(float x, float c, float w) {
          float d = abs(x - c) - w;
          float aa = fwidth(x) * 1.2;
          return 1.0 - smoothstep(-aa, aa, d);
        }
        void main() {
          float x = vWorld.x - 0.6;
          float z = vWorld.z - uTime * SPEED;
          vec2 p = vec2(x, z);
          float g1 = nz(p * 0.9).b;
          float g2 = nz(p * 3.1).b;
          vec3 asphalt = vec3(0.23, 0.25, 0.28) * (0.86 + g1 * 0.16 + g2 * 0.1);
          /* Les traces des roues, plus claires et plus lisses. */
          float tracks = band(abs(x), 1.65, 0.45) * 0.06;
          asphalt += tracks;
          /* Des reprises d'enrobé, plus sombres. */
          float patchy = smoothstep(0.72, 0.78, nz(p * vec2(0.08, 0.03)).r);
          asphalt = mix(asphalt, vec3(0.16, 0.17, 0.19), patchy * 0.7);
          float wear = 0.82 + nz(p * vec2(0.5, 0.12)).g * 0.25;
          vec3 paint = vec3(0.95, 0.96, 0.94) * wear;
          float edge = band(abs(x), 3.3, 0.065);
          float dash = band(x, 0.0, 0.06) * step(fract(z / 10.0), 0.3);
          vec3 c = mix(asphalt, paint, max(edge, dash));
          /* Les plots, tous les 10 m sur les rives : ils brillent en approchant. */
          float stud = band(abs(x), 3.5, 0.05) * band(fract(z / 10.0 + 0.5), 0.5, 0.012);
          c += vec3(1.0, 0.86, 0.55) * stud * (0.6 + 0.6 * smoothstep(40.0, 4.0, -vWorld.z));
          /* L'enrobé renvoie l'or du couchant vers l'horizon. */
          c = dusk(c) + vec3(0.30, 0.16, 0.06) * smoothstep(20.0, 90.0, -vWorld.z) * 0.6;
          gl_FragColor = vec4(haze(c, 0.85), 1.0);
        }`),
    );

    /* La glissière côté mer : ses supports défilent, on roule. */
    const dashes = new Group();
    scene.add(dashes);
    const railGeometry = new PlaneGeometry(0.1, 5);
    disposers.push(() => railGeometry.dispose());
    const railMaterial = material({ color: "#aab4bf", fog: true });
    for (let i = 0; i < 18; i++) {
      const rail = new Mesh(railGeometry, railMaterial);
      rail.renderOrder = 3.2;
      rail.rotation.x = -Math.PI / 2;
      rail.rotation.y = -0.5;
      rail.position.set(-3.75, -0.86, -i * 5);
      dashes.add(rail);
    }

    /* Le bord de route : des silhouettes peintes, qui viennent à notre rencontre.
       Les arbres ondulent au vent : un léger balancement du haut, propre à
       chacun, ajouté au moment de la compilation. */
    const sway = (m: MeshBasicMaterial) => {
      m.onBeforeCompile = (s) => {
        s.uniforms.uTime = time;
        s.vertexShader = s.vertexShader
          .replace("#include <common>", "#include <common>\nuniform float uTime;")
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            float top = clamp(uv.y, 0.0, 1.0);
            float phase = modelMatrix[3][0] * 0.9 + modelMatrix[3][2] * 0.15;
            transformed.x += (sin(uTime * 1.6 + phase) * 0.14 + sin(uTime * 3.7 + phase * 2.0) * 0.03) * top * top;`,
          );
      };
      return m;
    };
    const drawn = (
      w: number,
      h: number,
      draw: (ctx: CanvasRenderingContext2D) => void,
      windy = false,
    ) => {
      const t = texture(w, h, (ctx) => {
        ctx.clearRect(0, 0, w, h);
        draw(ctx);
      });
      /* Le couchant teinte les silhouettes. */
      const m = material({ map: t.texture, fog: true, color: "#f0b796" });
      return windy ? sway(m) : m;
    };
    const blob = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      rx: number,
      ry: number,
      color: string,
    ) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    const looks = {
      /* Le pin parasol : le tronc fin, le plateau de feuillage. */
      pin: drawn(256, 256, (ctx) => {
        ctx.fillStyle = "#6b4a33";
        ctx.fillRect(120, 90, 15, 166);
        const r = seeded(51);
        blob(ctx, 128, 74, 118, 50, "#2f5a38");
        for (let i = 0; i < 30; i++) {
          blob(ctx, 28 + r() * 200, 40 + r() * 52, 16, 9, i % 2 ? "#3f7446" : "#27503a");
        }
        /* Le soleil accroche le haut du plateau. */
        for (let i = 0; i < 14; i++) blob(ctx, 40 + r() * 170, 34 + r() * 16, 12, 5, "rgba(170,200,110,0.55)");
      }, true),
      /* Le cyprès : une flamme sombre. */
      cypres: drawn(96, 256, (ctx) => {
        const g = ctx.createLinearGradient(14, 0, 82, 0);
        g.addColorStop(0, "#2f5d42");
        g.addColorStop(1, "#173a2b");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(48, 0);
        ctx.quadraticCurveTo(96, 150, 58, 256);
        ctx.lineTo(38, 256);
        ctx.quadraticCurveTo(0, 150, 48, 0);
        ctx.fill();
      }, true),
      /* Le palmier de la promenade. */
      palmier: drawn(256, 256, (ctx) => {
        ctx.strokeStyle = "#8a6a48";
        ctx.lineWidth = 11;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(116, 256);
        ctx.quadraticCurveTo(138, 150, 128, 66);
        ctx.stroke();
        for (let i = 0; i < 11; i++) {
          const a = -Math.PI + (i / 10) * Math.PI;
          const ex = 128 + Math.cos(a) * 108;
          const ey = 66 + Math.sin(a) * 30 + 34;
          ctx.strokeStyle = i % 2 ? "#2f7a4b" : "#3f9159";
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(128, 64);
          ctx.quadraticCurveTo((128 + ex) / 2, 64 + Math.sin(a) * 58, ex, ey);
          ctx.stroke();
        }
      }, true),
      /* La maison provençale : un mur clair, la tuile, les volets bleus. */
      maison: drawn(256, 192, (ctx) => {
        ctx.fillStyle = "#f3dfbd";
        ctx.fillRect(20, 62, 216, 130);
        ctx.fillStyle = "#b8603a";
        ctx.beginPath();
        ctx.moveTo(6, 66);
        ctx.lineTo(128, 12);
        ctx.lineTo(250, 66);
        ctx.fill();
        for (const x of [50, 150]) {
          ctx.fillStyle = "#3a7fb5";
          ctx.fillRect(x, 92, 15, 46);
          ctx.fillRect(x + 41, 92, 15, 46);
          ctx.fillStyle = "#4a5a66";
          ctx.fillRect(x + 15, 92, 26, 46);
        }
      }),
      /* La villa rose, un peu plus haute. */
      villa: drawn(192, 256, (ctx) => {
        ctx.fillStyle = "#eab89b";
        ctx.fillRect(14, 54, 164, 202);
        ctx.fillStyle = "#a9543a";
        ctx.fillRect(4, 40, 184, 18);
        ctx.fillStyle = "#f7f2e8";
        for (const y of [78, 134, 190]) {
          for (const x of [38, 118]) ctx.fillRect(x, y, 36, 40);
        }
      }),
      /* Le laurier-rose : une note de couleur au ras du sol. */
      laurier: drawn(256, 128, (ctx) => {
        const r = seeded(61);
        blob(ctx, 128, 82, 122, 46, "#3f7a4c");
        for (let i = 0; i < 46; i++) {
          blob(ctx, 16 + r() * 224, 44 + r() * 72, 5, 5, i % 3 ? "#ee6f9e" : "#fbd2e0");
        }
      }, true),
    };
    const props: { mesh: Mesh; start: number }[] = [];
    const LOOP = 96;
    /* [silhouette, largeur, hauteur, x, z de départ] */
    const roadside: [keyof typeof looks, number, number, number, number][] = [
      ["palmier", 5, 6.4, -5.2, 0],
      ["pin", 8, 7.6, 7.2, 5],
      ["laurier", 4.4, 1.5, 5.6, 12],
      ["palmier", 5, 6.4, -5.2, 20],
      ["cypres", 2.2, 7.4, 6.6, 26],
      ["cypres", 2.2, 7.4, 8.4, 29],
      ["maison", 8, 6, 12, 36],
      ["palmier", 5, 6.4, -5.2, 40],
      ["laurier", 4.4, 1.5, 5.8, 46],
      ["pin", 8, 7.6, 9.5, 52],
      ["palmier", 5, 6.4, -5.2, 60],
      ["villa", 6, 8, 11, 64],
      ["cypres", 2.2, 7.4, 6.4, 72],
      ["laurier", 4.4, 1.5, -4.6, 75],
      ["palmier", 5, 6.4, -5.2, 80],
      ["pin", 8, 7.6, 7.6, 86],
      ["maison", 8, 6, 14, 90],
    ];
    for (const [look, w, h, x, start] of roadside) {
      const geometry = new PlaneGeometry(w, h);
      geometry.translate(0, h / 2, 0);
      const mesh = add(geometry, looks[look], 4);
      mesh.position.set(x, -1.15, 0);
      props.push({ mesh, start });
    }

    /* Trois voiliers au large, qui tanguent doucement sur la houle. */
    const sail = drawn(128, 128, (ctx) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(60, 8);
      ctx.lineTo(60, 96);
      ctx.lineTo(16, 96);
      ctx.fill();
      ctx.fillStyle = "#eaf2fb";
      ctx.beginPath();
      ctx.moveTo(68, 22);
      ctx.lineTo(68, 96);
      ctx.lineTo(110, 96);
      ctx.fill();
      ctx.fillStyle = "#1c3c5c";
      ctx.fillRect(16, 102, 96, 12);
    });
    const boats: Mesh[] = [];
    for (const [x, z, size] of [[-30, -60, 3.4], [-48, -74, 4], [-17, -82, 3]]) {
      const geometry = new PlaneGeometry(size, size);
      geometry.translate(0, size / 2, 0);
      const boat = add(geometry, sail, 3.5);
      boat.position.set(x, -1.15, z);
      boats.push(boat);
    }

    /* ── Les essuie-glaces, entre la route et le verre. ─────────────────── */
    const wiperMaterial = material({ color: "#0b1016" });
    const makeWiper = (x: number) => {
      const pivot = new Group();
      pivot.position.set(x, -0.39, -0.22);
      scene.add(pivot);
      const arm = add(new PlaneGeometry(0.5, 0.007), wiperMaterial, 21, pivot);
      arm.position.x = -0.26;
      const blade = add(new PlaneGeometry(0.64, 0.011), wiperMaterial, 21, pivot);
      blade.position.set(-0.3, 0.005, 0);
      return pivot;
    };
    const wipers = [makeWiper(-0.08), makeWiper(0.62)];

    /* ── Le verre, en plusieurs couches peintes. ────────────────────────── */
    const glassGeometry = new PlaneGeometry(1, 1, 40, 20);
    bendGlass(glassGeometry);
    disposers.push(() => glassGeometry.dispose());
    const layer = (mat: MeshBasicMaterial, order: number) => {
      const mesh = new Mesh(glassGeometry, mat);
      mesh.renderOrder = order;
      scene.add(mesh);
      return mesh;
    };
    /* Une teinte à peine bleutée, plus dense vers le haut : le bandeau pare-soleil. */
    const tint = texture(16, 256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "rgba(6,70,150,0.62)");
      g.addColorStop(0.16, "rgba(20,100,190,0.2)");
      g.addColorStop(0.4, "rgba(120,190,240,0.07)");
      g.addColorStop(1, "rgba(120,190,240,0.05)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 16, 256);
    });
    const glass = layer(material({ map: tint.texture }), 10);
    /* Les reflets fixes : le tableau de bord qui se mire au bas du verre. */
    const reflections = texture(512, 320, (ctx) => {
      ctx.clearRect(0, 0, 512, 320);
      const g = ctx.createLinearGradient(0, 200, 0, 320);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(1, "rgba(190,215,240,0.2)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 200, 512, 120);
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      ctx.beginPath();
      ctx.moveTo(95, 320);
      ctx.lineTo(205, 0);
      ctx.lineTo(258, 0);
      ctx.lineTo(148, 320);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.045)";
      ctx.beginPath();
      ctx.moveTo(170, 320);
      ctx.lineTo(280, 0);
      ctx.lineTo(296, 0);
      ctx.lineTo(186, 320);
      ctx.fill();
    });
    layer(material({ map: reflections.texture, blending: AdditiveBlending }), 11);
    /* Le reflet qui traverse le verre de temps en temps. */
    const sheen = texture(512, 64, (ctx) => {
      ctx.clearRect(0, 0, 512, 64);
      const g = ctx.createLinearGradient(190, 0, 322, 0);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.5, "rgba(255,255,255,0.34)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(190, 0, 132, 64);
    });
    sheen.texture.wrapS = RepeatWrapping;
    layer(material({ map: sheen.texture, blending: AdditiveBlending }), 12);
    /* Le dégât, seule couche repeinte. */
    const damageLayer = texture(DAMAGE_TEXTURE.width, DAMAGE_TEXTURE.height, (ctx) => ctx.clearRect(0, 0, DAMAGE_TEXTURE.width, DAMAGE_TEXTURE.height));
    layer(material({ map: damageLayer.texture }), 14);

    /* ── L'habitacle : une seule image peinte, percée de la forme du pare-brise. ──
       C'est cette ouverture qui fait lire un pare-brise et non un écran : le haut
       bombé, les montants très inclinés, le capot au premier plan, le plafond clair
       et les vitres latérales. L'image reste collée à la caméra. */
    const W = 1430;
    const H = 892;
    const opening = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ctx.moveTo(W * 0.215, H * 0.082);
      ctx.quadraticCurveTo(W * 0.5, H * 0.012, W * 0.785, H * 0.082);
      ctx.quadraticCurveTo(W * 0.822, H * 0.09, W * 0.838, H * 0.135);
      ctx.quadraticCurveTo(W * 0.915, H * 0.42, W * 0.982, H * 0.735);
      ctx.quadraticCurveTo(W * 0.992, H * 0.8, W * 0.94, H * 0.808);
      ctx.quadraticCurveTo(W * 0.5, H * 0.868, W * 0.06, H * 0.808);
      ctx.quadraticCurveTo(W * 0.008, H * 0.8, W * 0.018, H * 0.735);
      ctx.quadraticCurveTo(W * 0.085, H * 0.42, W * 0.162, H * 0.135);
      ctx.quadraticCurveTo(W * 0.178, H * 0.09, W * 0.215, H * 0.082);
      ctx.closePath();
    };
    const cabin = texture(W, H, (ctx) => {
      /* Le plafond clair en haut, les montants gainés, la planche sombre en bas. */
      const body = ctx.createLinearGradient(0, 0, 0, H);
      body.addColorStop(0, "#c9ced6");
      body.addColorStop(0.09, "#aab1bb");
      body.addColorStop(0.42, "#6d7682");
      body.addColorStop(0.8, "#2a323c");
      body.addColorStop(0.86, "#1a212a");
      body.addColorStop(1, "#0a0e13");
      ctx.fillStyle = body;
      ctx.fillRect(0, 0, W, H);

      /* Les vitres latérales, de part et d'autre des montants. */
      const side = ctx.createLinearGradient(0, H * 0.12, 0, H * 0.58);
      /* Le même couchant que par le pare-brise (ADR-101). */
      side.addColorStop(0, "#5a4a8a");
      side.addColorStop(0.45, "#d9775f");
      side.addColorStop(0.72, "#f6b071");
      side.addColorStop(0.74, "#6b5a45");
      side.addColorStop(1, "#4f4535");
      ctx.fillStyle = side;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.12);
      ctx.lineTo(W * 0.075, H * 0.1);
      ctx.lineTo(W * 0.0, H * 0.58);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(W, H * 0.12);
      ctx.lineTo(W * 0.925, H * 0.1);
      ctx.lineTo(W, H * 0.58);
      ctx.fill();

      /* Les pare-soleil repliés contre le plafond : rembourrés, arrondis, avec leur
         couture et l'ombre qu'ils portent sur le plafond. Plus de rectangles plats. */
      const rounded = (x: number, y: number, w: number, h: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };
      const visor = (x: number, w: number) => {
        const y = -H * 0.02;
        const h = H * 0.07;
        const r = H * 0.024;
        ctx.save();
        ctx.shadowColor = "rgba(24,30,40,0.38)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;
        const pad = ctx.createLinearGradient(0, y, 0, y + h);
        pad.addColorStop(0, "#9ea6b1");
        pad.addColorStop(0.5, "#c3c9d1");
        pad.addColorStop(0.82, "#b4bbc4");
        pad.addColorStop(1, "#949ca8");
        ctx.fillStyle = pad;
        rounded(x, y, w, h, r);
        ctx.fill();
        ctx.restore();
        /* La couture, à quelques millimètres du bord. */
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "rgba(78,86,98,0.42)";
        rounded(x + 9, y + 9, w - 18, h - 18, r * 0.6);
        ctx.stroke();
        ctx.restore();
        /* L'arête basse qui accroche la lumière. */
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + r, y + h - 1.5);
        ctx.lineTo(x + w - r, y + h - 1.5);
        ctx.stroke();
      };
      visor(W * 0.2, W * 0.25);
      visor(W * 0.62, W * 0.2);

      /* Le pare-brise : on perce l'ouverture. */
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      opening(ctx);
      ctx.fill();
      ctx.restore();

      /* Dans l'ouverture : le capot, puis la sérigraphie du pourtour. */
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      opening(ctx);
      ctx.clip();
      const hood = ctx.createLinearGradient(0, H * 0.68, 0, H * 0.87);
      hood.addColorStop(0, "#2d6db0");
      hood.addColorStop(0.3, "#134a85");
      hood.addColorStop(1, "#0a2c52");
      ctx.fillStyle = hood;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.77);
      ctx.quadraticCurveTo(W * 0.5, H * 0.63, W, H * 0.77);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.fill();
      /* Le ciel qui se reflète sur la tôle, et ses deux nervures. */
      ctx.strokeStyle = "rgba(190,225,255,0.5)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(W * 0.1, H * 0.755);
      ctx.quadraticCurveTo(W * 0.5, H * 0.645, W * 0.9, H * 0.755);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 2;
      for (const x of [0.3, 0.74]) {
        ctx.beginPath();
        ctx.moveTo(W * x, H * 0.7);
        ctx.lineTo(W * (x + (x < 0.5 ? -0.09 : 0.09)), H * 0.84);
        ctx.stroke();
      }
      /* Le bord noir, puis la trame qui s'efface vers le centre du verre. */
      ctx.strokeStyle = "#05080c";
      ctx.lineWidth = 34;
      opening(ctx);
      ctx.stroke();
      ctx.fillStyle = "#05080c";
      for (let row = 0; row < 4; row++) {
        ctx.save();
        const k = 1 - 0.024 - row * 0.0165;
        ctx.translate(W / 2, H * 0.44);
        ctx.scale(k, k - 0.012 - row * 0.008);
        ctx.translate(-W / 2, -H * 0.44);
        ctx.setLineDash([0, 13]);
        ctx.lineCap = "round";
        ctx.lineWidth = 7.5 - row * 1.7;
        ctx.strokeStyle = "#05080c";
        opening(ctx);
        ctx.stroke();
        ctx.restore();
      }
      /* Le pied du rétroviseur, collé au verre. */
      ctx.beginPath();
      ctx.moveTo(W * 0.545, H * 0.03);
      ctx.lineTo(W * 0.655, H * 0.03);
      ctx.lineTo(W * 0.635, H * 0.135);
      ctx.lineTo(W * 0.565, H * 0.135);
      ctx.fill();
      ctx.restore();

      /* Le joint clair qui fait le tour et décolle le verre du montant. */
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 2.5;
      opening(ctx);
      ctx.stroke();

      /* La planche de bord : l'arête éclairée, les aérateurs, le bloc des compteurs. */
      ctx.strokeStyle = "rgba(170,190,210,0.5)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.875);
      ctx.quadraticCurveTo(W * 0.5, H * 0.93, W, H * 0.875);
      ctx.stroke();
      ctx.fillStyle = "#05080c";
      ctx.beginPath();
      ctx.moveTo(W * 0.115, H);
      ctx.quadraticCurveTo(W * 0.15, H * 0.835, W * 0.32, H * 0.84);
      ctx.quadraticCurveTo(W * 0.49, H * 0.835, W * 0.53, H);
      ctx.fill();
      for (const x of [0.68, 0.8]) {
        ctx.fillStyle = "#07090d";
        ctx.fillRect(W * x, H * 0.925, W * 0.095, H * 0.04);
        ctx.strokeStyle = "#39434f";
        ctx.lineWidth = 2;
        ctx.strokeRect(W * x, H * 0.925, W * 0.095, H * 0.04);
      }
    });
    const cabinMesh = new Mesh(
      new PlaneGeometry(1, 1),
      material({ map: cabin.texture }),
    );
    disposers.push(() => cabinMesh.geometry.dispose());
    cabinMesh.renderOrder = 20;
    cabinMesh.position.z = -1;
    scene.add(camera);
    camera.add(cabinMesh);
    const fitCabin = () => {
      const height = 2 * Math.tan((camera.fov * Math.PI) / 360);
      cabinMesh.scale.set(height * camera.aspect, height, 1);
    };
    fitCabin();

    const dark = (color: string) => material({ color });
    const wheelOuter = add(new TorusGeometry(0.235, 0.024, 8, 48), dark("#0a0e13"), 22);
    wheelOuter.position.set(-0.3, -0.5, 0.72);
    const wheelEdge = add(new TorusGeometry(0.247, 0.004, 6, 48), dark("#3a4552"), 22);
    wheelEdge.position.copy(wheelOuter.position);

    /* Le rétroviseur. */
    const mirror = new Group();
    mirror.position.set(0.03, 0.2, 0.72);
    scene.add(mirror);
    const rounded = (w: number, h: number, r: number) => {
      const s = new Shape();
      s.moveTo(-w / 2 + r, -h / 2);
      s.lineTo(w / 2 - r, -h / 2);
      s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
      s.lineTo(w / 2, h / 2 - r);
      s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
      s.lineTo(-w / 2 + r, h / 2);
      s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
      s.lineTo(-w / 2, -h / 2 + r);
      s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      return s;
    };
    const stem = add(new PlaneGeometry(0.02, 0.1), dark("#10161d"), 23, mirror);
    stem.position.y = 0.075;
    add(new ShapeGeometry(rounded(0.25, 0.08, 0.028), 8), dark("#0c1116"), 24, mirror);
    const mirrorGlass = texture(128, 48, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 128, 48);
      /* Derrière nous, l'est : le ciel bascule déjà vers la nuit. */
      g.addColorStop(0, "#e6b9b6");
      g.addColorStop(0.5, "#8a6f9e");
      g.addColorStop(0.8, "#3e3a6a");
      g.addColorStop(1, "#262650");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 48);
    });
    const mirrorGeo = new ShapeGeometry(rounded(0.232, 0.064, 0.022), 8);
    const mirrorPos = mirrorGeo.attributes.position as BufferAttribute;
    const mirrorUv = mirrorGeo.attributes.uv as BufferAttribute;
    for (let i = 0; i < mirrorPos.count; i++) {
      mirrorUv.setXY(i, (mirrorPos.getX(i) + 0.116) / 0.232, (mirrorPos.getY(i) + 0.032) / 0.064);
    }
    add(mirrorGeo, material({ map: mirrorGlass.texture }), 25, mirror);

    /* ── Le dégât, posé sur le verre à l'endroit touché. ────────────────── */
    const raycaster = new Raycaster();
    const toGlass = (rawX: number, rawY: number): [number, number] => {
      /* Le capot et les montants sont peints devant le verre : le dégât reste
         dans la partie visible. */
      const [x, y] = clampSpot(rawX, rawY);
      /* Un point hors du verre (tableau de bord, montant) revient jusqu'au verre. */
      for (let attempt = 0; attempt < 12; attempt++) {
        const pull = attempt / 12;
        const tx = x + (0.5 - x) * pull;
        const ty = y + (0.5 - y) * pull;
        raycaster.setFromCamera(new Vector2(tx * 2 - 1, 1 - ty * 2), camera);
        const uv = raycaster.intersectObject(glass, false)[0]?.uv;
        if (uv) return [uv.x, uv.y];
      }
      return [x, 1 - y];
    };
    let current: Damage = {
      kind: latest.current.kind,
      size: latest.current.size,
      spot: latest.current.spot,
    };
    const redraw = (progress: number) => {
      const ctx = damageLayer.ctx;
      ctx.clearRect(0, 0, DAMAGE_TEXTURE.width, DAMAGE_TEXTURE.height);
      const [u, v] = toGlass(current.spot[0], current.spot[1]);
      const px = u * DAMAGE_TEXTURE.width;
      const py = (1 - v) * DAMAGE_TEXTURE.height;
      if (current.kind === "impact") drawImpact(ctx, px, py, current.size, progress);
      else drawCrack(ctx, px, py, current.size, progress);
      damageLayer.texture.needsUpdate = true;
    };

    /* ── La boucle. ─────────────────────────────────────────────────────── */
    let growFrom = -1;
    let wipeFrom = -1;
    let needsRender = true;
    /* Le temps de la scène (ADR-110). Il reste à zéro — l'image exacte de
       l'affiche — tant que dure le fondu et que le pare-brise n'est pas à
       l'écran ; puis la route démarre en douceur, la vitesse montant en
       `RAMP` secondes. Lancée dès sa construction, la scène roulait déjà
       pendant le fondu : maisons et palmiers se dédoublaient avec l'affiche
       fixe. */
    const RAMP = 1.4;
    const holdUntil = performance.now() + SCENE_FADE_MS + 40;
    let epoch = -1;
    const sceneSeconds = (now: number) => {
      if (epoch < 0) return 0;
      const t = (now - epoch) / 1000;
      if (t <= 0) return 0;
      return t < RAMP ? (t * t) / (2 * RAMP) : t - RAMP / 2;
    };
    const look = { x: -0.05, y: -0.02 };
    const place = (seconds: number) => {
      camera.position.set(
        -0.13 + Math.sin(seconds * 0.35) * 0.012,
        0.015 + Math.sin(seconds * 0.5) * 0.005,
        1.78,
      );
      camera.lookAt(look.x, look.y, 0);
    };
    place(0);
    camera.updateMatrixWorld();

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      fitCabin();
      needsRender = true;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
    const render = (now: number) => {
      const seconds = sceneSeconds(now);
      place(seconds);
      time.value = seconds;
      dashes.position.z = (seconds * SPEED) % 5;
      (flareMesh.material as MeshBasicMaterial).opacity = 0.5 + Math.sin(seconds * 0.6) * 0.08;
      /* Les mouettes glissent et battent des ailes ; elles repartent de la gauche. */
      for (const g of gulls) {
        const x = ((g.x + seconds * g.speed + 90) % 180) - 90;
        g.mesh.position.set(x, g.y + Math.sin(seconds * 0.7 + g.phase) * 0.4, g.z);
        g.mesh.scale.y = 0.55 + Math.abs(Math.sin(seconds * 3.2 + g.phase)) * 0.6;
      }
      boats.forEach((boat, i) => {
        boat.position.y = -1.15 + Math.sin(seconds * 1.6 + i * 2) * 0.16;
        boat.rotation.z = Math.sin(seconds * 1.2 + i) * 0.09;
      });
      /* Le bord de route défile et repart au loin. Peint du plus loin au plus près. */
      for (const { mesh, start } of props) {
        const z = 1.2 - ((start + LOOP - seconds * SPEED % LOOP) % LOOP);
        mesh.position.z = z;
        mesh.visible = z < 0.4;
        mesh.renderOrder = 4 + (z + LOOP) / LOOP;
      }
      /* Un passage de reflet toutes les 7 s, le reste du temps le verre est calme. */
      const cycle = (seconds % 7) / 1.6;
      sheen.texture.offset.x = cycle < 1 ? 0.62 - cycle * 1.3 : 0.5;
      if (growFrom >= 0) {
        /* L'heure de l'image peut précéder le changement de quelques ms. */
        const t = Math.max(0, Math.min(1, (now - growFrom) / 520));
        redraw(easeOut(t));
        if (t === 1) growFrom = -1;
      }
      wipers.forEach((pivot, i) => {
        let angle = 0;
        if (wipeFrom >= 0) {
          const t = (now - wipeFrom - i * 90) / 1400;
          if (t > 0 && t < 1) angle = Math.sin(Math.PI * t) * 1.2;
        }
        pivot.rotation.z = -0.045 - angle;
      });
      if (wipeFrom >= 0 && now - wipeFrom > 1600) wipeFrom = -1;
      renderer.render(scene, camera);
    };

    let frame = 0;
    let visible = false;
    let flip = false;
    /* Toutes les images (60 par seconde) pour que le paysage glisse ; si
       l'appareil peine (moyenne au-delà de 22 ms sur une seconde), une image
       sur deux, comme avant (ADR-101). */
    let halve = false;
    let last = 0;
    let slow = 0;
    let frames = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      /* Première image à l'écran : l'horloge part, une fois le fondu fini. */
      if (epoch < 0) epoch = Math.max(now, holdUntil);
      if (last) {
        slow += now - last;
        frames++;
        if (frames === 60) {
          halve = slow / frames > 22;
          slow = 0;
          frames = 0;
        }
      }
      last = now;
      if (halve) {
        flip = !flip;
        if (flip) return;
      }
      render(now);
      if (needsRender) needsRender = false;
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        cancelAnimationFrame(frame);
        /* Le temps passé hors de l'écran ne compte pas comme une image lente. */
        last = 0;
        slow = 0;
        frames = 0;
        if (visible) frame = requestAnimationFrame(loop);
      },
      { rootMargin: "60px" },
    );
    io.observe(canvas);

    setDamageRef.current = (d, animate) => {
      current = d;
      if (animate) growFrom = performance.now();
      else redraw(1);
      if (!visible) render(performance.now());
    };
    /* Le balai attend la fin du fondu : sur l'affiche, il est au repos. */
    wipeRef.current = () => {
      wipeFrom = Math.max(performance.now(), epoch < 0 ? holdUntil : epoch);
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      latest.current.onFail();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    place(0);
    camera.updateMatrixWorld();
    redraw(1);
    render(performance.now());
    latest.current.onReady();

    return () => {
      setDamageRef.current = null;
      wipeRef.current = null;
      cancelAnimationFrame(frame);
      io.disconnect();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      disposers.forEach((dispose) => dispose());
      renderer.dispose();
    };
  }, []);

  /* Un changement de nature ou d'endroit : le dégât se redessine en grandissant.
     Un changement de taille suit le curseur, sans rejouer l'animation. */
  const key = `${kind}:${spot[0]}:${spot[1]}`;
  const previousKey = useRef(key);
  useEffect(() => {
    const animate = previousKey.current !== key;
    previousKey.current = key;
    setDamageRef.current?.({ kind, size, spot }, animate);
    // `spot` est couvert par `key` : un nouveau tableau seul ne redessine rien.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, kind, size]);

  useEffect(() => {
    if (wipe > 0) wipeRef.current?.();
  }, [wipe]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full cursor-crosshair ${className}`}
    />
  );
}
