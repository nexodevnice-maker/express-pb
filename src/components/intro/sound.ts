/**
 * Le son de l'intro (ADR-108) : entièrement synthétisé, aucun fichier audio.
 *
 * Les navigateurs n'autorisent le son qu'après un geste du visiteur. Le
 * contexte est créé à l'avance, à l'arrêt (création coûteuse : jamais au
 * moment du choc), et seul le toucher qui provoque l'impact le réveille :
 * sans toucher (impact automatique), l'intro reste muette.
 *
 * Sur un écran tactile, l'appui (`pointerdown`) ne compte pas encore comme un
 * geste : c'est le relâcher qui débloque le son. `whenRunning` attend donc le
 * déblocage, mais abandonne si celui-ci arrive trop tard — un bruit de verre
 * décalé d'une demi-seconde sur l'image ferait plus faux que le silence.
 */

export type IntroSound = {
  /** Le choc, la fissure qui court, les éclats qui tintent. */
  impact(): void;
  /** La résine : un souffle qui monte, puis un tintement clair. */
  heal(): void;
  /** La traversée du pare-brise. */
  dive(): void;
  /** À appeler au relâcher du doigt : c'est lui qui débloque le son. */
  unlock(): void;
  close(): void;
};

type AudioCtor = typeof AudioContext;

export function createIntroSound(): IntroSound | null {
  const Ctor: AudioCtor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
  if (!Ctor) return null;

  let ctx: AudioContext;
  try {
    ctx = new Ctor();
  } catch {
    return null;
  }

  /* Un compresseur en bout de chaîne : quarante craquements superposés ne
     doivent jamais saturer un haut-parleur de téléphone. */
  const master = ctx.createGain();
  master.gain.value = 0.55;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp);
  comp.connect(ctx.destination);

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  /** Une bouffée de bruit filtré : craquement, éclat, souffle. */
  function burst(
    at: number,
    dur: number,
    freq: number,
    q: number,
    gain: number,
    type: BiquadFilterType = "bandpass",
  ) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(gain, 0.0002), at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(at, Math.random() * 0.5, dur + 0.03);
  }

  /** Un tintement : sinus pur, attaque franche, longue extinction. */
  function ping(at: number, freq: number, dur: number, gain: number) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(master);
    o.start(at);
    o.stop(at + dur + 0.05);
  }

  function whenRunning(play: () => void) {
    if (ctx.state === "running") {
      play();
      return;
    }
    const asked = performance.now();
    ctx
      .resume()
      .then(() => {
        if (performance.now() - asked < 450) play();
      })
      .catch(() => {});
  }

  /** Après l'impact : le son ne joue que s'il a déjà été débloqué. */
  function ifRunning(play: () => void) {
    if (ctx.state === "running") play();
  }

  return {
    impact() {
      whenRunning(() => {
        const t = ctx.currentTime + 0.005;
        /* Le claquement sec du gravillon. */
        burst(t, 0.06, 2600, 0.7, 1, "highpass");
        /* Le coup sourd dans le verre feuilleté. */
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(160, t);
        o.frequency.exponentialRampToValueAtTime(52, t + 0.16);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.7, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + 0.25);
        /* La fissure qui court : des craquements serrés au début, qui
           s'espacent et faiblissent à mesure qu'elle s'éloigne. */
        for (let i = 0; i < 46; i++) {
          const dt = Math.pow(Math.random(), 2.2) * 0.75;
          const fade = 1 - dt / 0.8;
          burst(
            t + 0.015 + dt,
            0.004 + Math.random() * 0.012,
            2400 + Math.random() * 6500,
            2 + Math.random() * 6,
            (0.06 + Math.random() * 0.32) * fade,
          );
        }
        /* Les éclats qui retombent en tintant, au ralenti. */
        for (let i = 0; i < 12; i++) {
          ping(
            t + 0.14 + Math.random() * 1.0,
            3200 + Math.random() * 5200,
            0.12 + Math.random() * 0.3,
            0.02 + Math.random() * 0.04,
          );
        }
      });
    },

    heal() {
      ifRunning(() => {
        const t = ctx.currentTime + 0.01;
        const src = ctx.createBufferSource();
        src.buffer = noise;
        src.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.Q.value = 3;
        f.frequency.setValueAtTime(700, t);
        f.frequency.exponentialRampToValueAtTime(7000, t + 1.05);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.8);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
        src.connect(f);
        f.connect(g);
        g.connect(master);
        src.start(t);
        src.stop(t + 1.2);
        /* Le verre est net : un accord clair, mi – si – mi. */
        ping(t + 1.0, 1318.5, 1.4, 0.07);
        ping(t + 1.03, 1975.5, 1.6, 0.045);
        ping(t + 1.06, 2637, 1.2, 0.03);
      });
    },

    dive() {
      ifRunning(() => {
        const t = ctx.currentTime + 0.01;
        const src = ctx.createBufferSource();
        src.buffer = noise;
        src.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.Q.value = 1.2;
        f.frequency.setValueAtTime(260, t);
        f.frequency.exponentialRampToValueAtTime(4200, t + 0.9);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.32, t + 0.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
        src.connect(f);
        f.connect(g);
        g.connect(master);
        src.start(t);
        src.stop(t + 1.1);
      });
    },

    unlock() {
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    },

    close() {
      /* Laisse s'éteindre les derniers tintements avant de fermer. */
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 2500);
    },
  };
}
