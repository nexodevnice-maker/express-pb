"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { buttonClass } from "@/components/Actions";

/**
 * Mettre Express PB sur l'écran d'accueil (ADR-085), le temps d'une vraie application.
 *
 * Android et Chrome ordinateur proposent leur propre fenêtre d'installation. iPhone
 * n'autorise aucun site à l'ouvrir : le bouton y montre les trois gestes, au lieu de
 * faire semblant.
 */

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const DISMISS_KEY = "rs-install-plus-tard";

let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/* Le navigateur ne le propose qu'une fois par page : on le garde dès le chargement. */
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIphone = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function ShareGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="inline-block align-[-4px]">
      <path d="M12 3v12" />
      <path d="m8 7 4-4 4 4" />
      <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  );
}

function Guide({ iphone }: { iphone: boolean }) {
  if (iphone) {
    return (
      <ol className="rs-e-steps-install">
        <li>
          Ouvrez cette page dans Safari, puis touchez <strong>Partager</strong> <ShareGlyph />. Il peut être
          rangé sous <strong>•••</strong>.
        </li>
        <li>
          Choisissez <strong>Sur l&apos;écran d&apos;accueil</strong>. Il est parfois plus bas dans la liste.
        </li>
        <li>
          Touchez <strong>Ajouter</strong>. Express PB s&apos;ouvre ensuite comme une application.
        </li>
      </ol>
    );
  }
  return (
    <ol className="rs-e-steps-install">
      <li>
        Ouvrez le menu de votre navigateur, souvent <strong>⋮</strong>.
      </li>
      <li>
        Choisissez <strong>Installer l&apos;application</strong> ou{" "}
        <strong>Ajouter à l&apos;écran d&apos;accueil</strong>.
      </li>
      <li>Confirmez. Express PB s&apos;ouvre ensuite comme une application.</li>
    </ol>
  );
}

/** `banner` : à l'accueil de l'espace, et il se ferme. `row` : toujours là, dans Compte. */
export function InstallApp({ variant }: { variant: "banner" | "row" }) {
  /* Côté serveur, rien n'est montré : l'état n'est connu qu'au navigateur. */
  const installed = useSyncExternalStore(subscribe, isInstalled, () => true);
  const stored = useSyncExternalStore(subscribe, wasDismissed, () => true);
  const iphone = useSyncExternalStore(subscribe, isIphone, () => false);
  const [hidden, setHidden] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);

  if (installed) {
    return variant === "row" ? (
      <p className="text-[1rem] text-[var(--color-fg)]">Express PB est déjà sur votre écran d&apos;accueil.</p>
    ) : null;
  }
  if (variant === "banner" && (stored || hidden)) return null;

  const start = async () => {
    if (!deferred) {
      sheet.current?.showModal();
      return;
    }
    const event = deferred;
    deferred = null;
    await event.prompt();
    await event.userChoice.catch(() => undefined);
    notify();
  };

  const later = () => {
    setHidden(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* Stockage indisponible : le rappel reviendra, sans gêner. */
    }
  };

  return (
    <div className={variant === "banner" ? "rs-e-install" : ""}>
      {variant === "banner" && (
        <span aria-hidden="true" className="rs-e-install-icon">RS</span>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-bold leading-snug text-[var(--color-fg-strong)]">Votre dossier à un toucher</p>
        <p className="mt-0.5 text-[0.9375rem] leading-snug text-[var(--color-muted)]">
          Ajoutez Express PB à votre écran d&apos;accueil, comme une application.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <button type="button" onClick={start} className={buttonClass("primary", "min-h-[46px] !px-5 !text-[1rem]")}>
            Ajouter à mon écran d&apos;accueil
          </button>
          {variant === "banner" && (
            <button type="button" onClick={later} className="rs-press min-h-[44px] text-[0.9375rem] font-semibold text-[var(--color-muted)]">
              Plus tard
            </button>
          )}
        </div>
      </div>

      <dialog ref={sheet} className="rs-e-sheet" aria-labelledby="installer-titre">
        <h2 id="installer-titre" className="font-display text-[1.375rem] font-bold leading-tight text-[var(--color-fg-strong)]">
          Ajouter à l&apos;écran d&apos;accueil
        </h2>
        <Guide iphone={iphone} />
        <form method="dialog">
          <button type="submit" className={buttonClass("secondary", "mt-5 w-full")}>
            Fermer
          </button>
        </form>
      </dialog>
    </div>
  );
}
