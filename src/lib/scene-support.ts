/**
 * Ce téléphone peut-il porter une scène 3D (ADR-073, ADR-110) ? Une seule
 * règle, lue par le diagnostic (la scène, ou son affiche fixe) et par la page
 * de contrôle `/diagnostic`, qui l'affiche telle quelle.
 *
 * Navigateur seulement : à appeler dans un effet, jamais au rendu serveur.
 */
export type SceneSupport = { ok: true } | { ok: false; reason: string };

/** Libère tout de suite un contexte d'essai : le navigateur en limite le nombre. */
function release(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  gl.getExtension("WEBGL_lose_context")?.loseContext();
}

/**
 * Le contexte d'essai n'est créé qu'une fois par page : le libérer attend que
 * la carte graphique ait fini son travail en cours. Créé pendant que l'intro
 * compile ses shaders, il bloquait la page près de 2 s (2026-11-07).
 */
let webgl2: boolean | undefined;

function hasWebgl2(): boolean {
  if (webgl2 === undefined) {
    webgl2 = false;
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (gl) {
        release(gl);
        webgl2 = true;
      }
    } catch {
      /* WebGL refusé par le navigateur : même réponse que s'il manquait. */
    }
  }
  return webgl2;
}

export function sceneSupport(): SceneSupport {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return { ok: false, reason: "« réduire les animations » est actif" };
  }
  const { deviceMemory } = navigator as Navigator & { deviceMemory?: number };
  if (deviceMemory !== undefined && deviceMemory <= 2) {
    return { ok: false, reason: `mémoire annoncée : ${deviceMemory} Go` };
  }
  return hasWebgl2() ? { ok: true } : { ok: false, reason: "WebGL 2 absent" };
}

/**
 * Le nom du processeur graphique, quand le navigateur le donne (Chrome sur
 * Android : « Adreno (TM) 640 », « Mali-G78 »… ; Safari : « Apple GPU »).
 * Chaîne vide sinon.
 */
export function gpuName(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return "";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    release(gl);
    return name;
  } catch {
    return "";
  }
}
