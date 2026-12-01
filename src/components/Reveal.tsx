"use client";

import { useEffect } from "react";

/**
 * Le moteur unique des apparitions (ADR-096, ADR-097) : site, espace client,
 * application installée, administration — le même comportement partout.
 *
 * Le CSS (`globals.css`, « Les apparitions : un seul système, partout »)
 * désigne les textes (`--rv: 1`), porte toutes les chorégraphies et l'entrée
 * de chargement. Ce composant décide **quand** chaque élément arrive :
 *
 *  1. **On ouvre une page** : le premier écran fait son entrée de chargement,
 *     en CSS, dès la première image — sans attendre ce script. Ce qui est sous
 *     l'écran est mis en attente (`data-rv="wait"`).
 *  2. **On descend** : un élément en attente qui entre dans l'écran est
 *     relâché (`data-rv="in"`) ; ceux qui entrent ensemble arrivent l'un après
 *     l'autre, dans l'ordre de lecture.
 *  3. **On change d'écran** (onglet de l'espace, lien) : les textes du nouvel
 *     écran font leur entrée complète.
 *  4. **Un contenu change sans changer d'écran** (recherche, filtre) : il est
 *     posé tout de suite (`data-rv="still"`), il répond à un geste.
 *
 * Deux sortes d'éléments :
 *  - **les textes** : visibles par défaut (le CSS les fait seulement glisser
 *    au chargement) ; on ne les cache que s'ils sont sous l'écran ;
 *  - **les pièces des sections** (en-tête de section, carte en rideau, carte
 *    d'une rangée en cascade) : cachées par défaut, elles arrivent toujours —
 *    tout de suite si elles sont déjà dans l'écran.
 *
 * Tout ce qui est ajouté après coup est traité à l'image suivante, avant
 * qu'elle ne soit peinte : rien ne clignote. Les marques sont posées après
 * l'hydratation : React signale tout attribut posé avant (vérifié, 2026-11-04).
 *
 * Rien ne peut rester caché : seul ce composant pose l'attente, il est aussi
 * le seul à la lever, et le bas de page relâche tout ce qui reste.
 */

/** Écart entre deux éléments qui arrivent ensemble. */
const STEP = 110;
/** Au-delà de six rangs, on n'attend plus : le dixième arrive avec le sixième. */
const MAX_RANK = 6;
/** Ce qui arrive dans ce délai après un changement d'adresse fait son entrée complète. */
const NAV_WINDOW = 2500;
/** Ce qui arrive dans ce délai après l'ouverture, avant tout changement d'écran, garde l'entrée de chargement. */
const LOAD_WINDOW = 4000;

const TEXTS =
  ":is(main, .rs-footer) :is(h1, h2, h3, h4, h5, h6, p, li, blockquote, figcaption, dt, dd, summary, caption, table, .rs-rv, .diagonal-rule)";
/** Cachées par défaut par le CSS des sections. */
const PIECES = ".rs-in .rs-head, .rs-in .rs-curtain, .rs-in [data-stagger] > *";
const CANDIDATES = `${TEXTS}, ${PIECES}`;

type Kind = "text" | "piece";
type Mode = "load" | "nav" | "same";

function kindOf(el: Element): Kind | null {
  if (el.matches(PIECES)) return "piece";
  const cs = getComputedStyle(el);
  if (cs.getPropertyValue("--rv").trim() !== "1") return null;
  /* Une animation propre au composant passe avant : on n'y touche pas. */
  const own = cs.animationName.split(",").some((n) => {
    const name = n.trim();
    return name !== "none" && !name.startsWith("rs-rv-");
  });
  return own ? null : "text";
}

/** La rangée qui défile à l'horizontale et contient l'élément, sinon l'élément lui-même. */
function scrollerOf(el: Element): Element {
  for (let a = el.parentElement, i = 0; a && a !== document.body && i < 8; a = a.parentElement, i++) {
    if (a.scrollWidth <= a.clientWidth + 1) continue;
    const x = getComputedStyle(a).overflowX;
    if (x === "auto" || x === "scroll") return a;
  }
  return el;
}

export function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("rs-js")) return;
    if (typeof IntersectionObserver === "undefined" || typeof MutationObserver === "undefined") return;
    if (!window.matchMedia("screen and (prefers-reduced-motion: no-preference)").matches) return;

    /** Chaque élément observé → ce qu'il relâche en entrant. */
    const groups = new Map<Element, Set<HTMLElement>>();
    const seen = new WeakSet<Element>();
    const startAt = performance.now();
    let lastUrl = location.href;
    let navAt = -Infinity;

    const release = (batch: HTMLElement[]) => {
      batch
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
        .forEach((el, i) => {
          const delay = `${Math.min(i, MAX_RANK) * STEP}ms`;
          el.style.setProperty("--rv-d", delay);
          /* L'en-tête de section transmet son retard à ses pièces. */
          if (el.classList.contains("rs-head")) el.style.setProperty("--rv-hd", delay);
          el.dataset.rv = "in";
        });
    };

    const io = new IntersectionObserver(
      (entries) => {
        const batch: HTMLElement[] = [];
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const set = groups.get(entry.target);
          if (!set) continue;
          groups.delete(entry.target);
          io.unobserve(entry.target);
          set.forEach((el) => batch.push(el));
        }
        if (batch.length) release(batch);
      },
      /* Entré d'un dixième dans l'écran : on le voit arriver, au lieu de le
         trouver déjà en place. */
      { threshold: 0, rootMargin: "0px 0px -10% 0px" },
    );

    const hold = (el: HTMLElement, key: Element) => {
      el.dataset.rv = "wait";
      let set = groups.get(key);
      if (!set) {
        set = new Set();
        groups.set(key, set);
        io.observe(key);
      }
      set.add(el);
    };

    const scan = (roots: Iterable<Element>, mode: Mode) => {
      const found = new Set<HTMLElement>();
      for (const node of roots) {
        if (!node.isConnected) continue;
        if (node.matches(CANDIDATES)) found.add(node as HTMLElement);
        node.querySelectorAll<HTMLElement>(CANDIDATES).forEach((el) => found.add(el));
      }
      /* Toutes les lectures d'abord, puis toutes les écritures : une seule
         mise en page, quelle que soit la longueur de la page. */
      const items: { el: HTMLElement; kind: Kind }[] = [];
      found.forEach((el) => {
        if (seen.has(el) || el.dataset.rv === "in" || el.dataset.rv === "still") return;
        const kind = el.dataset.rv === "wait" ? (el.matches(PIECES) ? "piece" : "text") : kindOf(el);
        if (kind) items.push({ el, kind });
      });
      const height = window.innerHeight;
      const rects = items.map(({ el }) => el.getBoundingClientRect());
      /* Une rangée qui défile à l'horizontale (carrousel, tableau large)
         arrive d'un bloc dès qu'elle paraît : ses cartes cachées à droite
         n'entreraient jamais dans l'écran sans qu'on glisse. */
      const keys = items.map(({ el }) => scrollerOf(el));

      const entering: HTMLElement[] = [];
      items.forEach(({ el, kind }, i) => {
        seen.add(el);
        const r = rects[i];
        const shown = r.width > 0 || r.height > 0;
        if (shown && r.top >= height) {
          hold(el, keys[i]);
          return;
        }
        /* Une pièce est cachée par défaut : elle arrive toujours, même
           au-dessus de l'écran ou pas encore affichée. */
        if (kind === "piece") {
          entering.push(el);
          return;
        }
        /* Un texte au-dessus de l'écran ou pas affiché reste tel quel. */
        if (!shown || r.bottom <= 0) {
          if (el.dataset.rv === "wait") delete el.dataset.rv;
          return;
        }
        if (mode === "nav") entering.push(el);
        else if (mode === "same") el.dataset.rv = "still";
        else if (el.dataset.rv === "wait") delete el.dataset.rv;
      });
      if (entering.length) release(entering);
    };

    /* Le bas de page : un texte posé tout en bas peut ne jamais franchir la
       ligne des 10 %, faute de page à faire défiler. On relâche tout ce qui
       reste visible. */
    let tick = 0;
    const onScroll = () => {
      if (tick || !groups.size) return;
      tick = requestAnimationFrame(() => {
        tick = 0;
        const end = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
        if (!end) return;
        const batch: HTMLElement[] = [];
        groups.forEach((set, key) => {
          if (key.getBoundingClientRect().top >= window.innerHeight) return;
          groups.delete(key);
          io.unobserve(key);
          set.forEach((el) => batch.push(el));
        });
        if (batch.length) release(batch);
      });
    };

    /* Ce qui arrive après coup est traité à l'image suivante, avant qu'elle
       ne soit peinte : la position de défilement est alors celle du nouvel
       écran (Next remonte en haut pendant la validation). */
    const added = new Set<Element>();
    let frame = 0;
    const flush = () => {
      frame = 0;
      groups.forEach((set, key) => {
        set.forEach((el) => {
          if (!el.isConnected) set.delete(el);
        });
        if (!key.isConnected || !set.size) {
          groups.delete(key);
          io.unobserve(key);
        }
      });
      const now = performance.now();
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        navAt = now;
      }
      const mode: Mode =
        now - navAt < NAV_WINDOW
          ? "nav"
          : navAt === -Infinity && now - startAt < LOAD_WINDOW
            ? "load"
            : "same";
      const roots = [...added];
      added.clear();
      scan(roots, mode);
    };
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((n) => {
          if (n.nodeType === Node.ELEMENT_NODE) added.add(n as Element);
        });
      }
      if (!frame) frame = requestAnimationFrame(flush);
    });

    const start = requestAnimationFrame(() => {
      /* Signal lu par la page de contrôle (/diagnostic, ADR-098). */
      root.dataset.reveal = "on";
      scan([document.body], "load");
      mo.observe(document.body, { childList: true, subtree: true });
      window.addEventListener("scroll", onScroll, { passive: true });
    });

    return () => {
      cancelAnimationFrame(start);
      if (frame) cancelAnimationFrame(frame);
      if (tick) cancelAnimationFrame(tick);
      mo.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      /* Rien ne reste en attente derrière nous (rechargement à chaud) : une
         pièce repasse cachée par défaut et sera relâchée au prochain passage. */
      groups.forEach((set) => set.forEach((el) => delete el.dataset.rv));
      groups.clear();
    };
  }, []);

  return null;
}
