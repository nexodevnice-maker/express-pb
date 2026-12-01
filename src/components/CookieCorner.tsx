"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Sheet } from "@/app/mon-suivi/espace/Sheet";
import { AUDIENCE_KEY, browserMemories, necessaryCookies, type Trace } from "@/data/cookies";

/** Ouvre le panneau des cookies depuis n'importe où (le lien du pied de page). */
export const OPEN_COOKIES_EVENT = "rs:cookies";

/** Le cookie dessiné : croqué en haut à droite, quatre pépites, deux miettes. */
export function CookieIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="rs-cookie-g" cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#f2c27f" />
          <stop offset="0.65" stopColor="#d99a55" />
          <stop offset="1" stopColor="#b8763a" />
        </radialGradient>
      </defs>
      <path
        d="M16 3a13 13 0 1 0 13 13.2 4.2 4.2 0 0 1-4.6-3.6 4.2 4.2 0 0 1-4.9-4.9A4.2 4.2 0 0 1 16 3Z"
        fill="url(#rs-cookie-g)"
        stroke="#9a5f2c"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <g fill="#5b3820">
        <ellipse cx="11" cy="12" rx="1.9" ry="1.5" transform="rotate(-20 11 12)" />
        <ellipse cx="9.6" cy="19.4" rx="1.6" ry="1.3" />
        <ellipse cx="16.2" cy="22.6" rx="2" ry="1.5" transform="rotate(15 16.2 22.6)" />
        <ellipse cx="21.6" cy="18.4" rx="1.5" ry="1.2" />
        <circle cx="15.4" cy="15.8" r="1.05" />
      </g>
      <g fill="#d99a55">
        <circle cx="27.4" cy="9.4" r="1.1" />
        <circle cx="25" cy="5.6" r="0.8" />
      </g>
    </svg>
  );
}

function List({ items }: { items: Trace[] }) {
  return (
    <ul className="divide-y divide-[var(--color-border)]">
      {items.map((t) => (
        <li key={t.name} className="py-2.5">
          <p className="flex flex-wrap items-baseline justify-between gap-x-3">
            <code className="text-[0.8125rem] font-semibold text-[var(--color-fg-strong)]">{t.name}</code>
            <span className="text-[0.8125rem] text-[var(--color-muted)]">{t.duration}</span>
          </p>
          <p className="mt-0.5 text-[0.9375rem] leading-snug text-[var(--color-fg)]">{t.purpose}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * Le petit cookie en bas à gauche, et sa gestion (ADR-103).
 *
 * Le site ne dépose que l'indispensable et mesure son audience sans cookie
 * (ADR-010) : aucune bannière n'est due, et on n'en impose pas. Le cookie reste
 * discret, dans un coin ; il ouvre le panneau qui dit tout ce que le site
 * dépose, et permet de couper la mesure d'audience. Rendu hors de <main> : il
 * disparaît de lui-même dans l'espace client et l'administration.
 */
export function CookieCorner() {
  const [open, setOpen] = useState(false);
  const [audience, setAudience] = useState(true);

  /* Le choix est relu à chaque ouverture : il peut avoir changé dans un autre onglet. */
  const show = () => {
    let on = true;
    try {
      on = localStorage.getItem(AUDIENCE_KEY) !== "off";
    } catch {
      /* Pas de mémoire du navigateur : la mesure reste anonyme et active. */
    }
    setAudience(on);
    setOpen(true);
  };

  useEffect(() => {
    const onOpen = () => show();
    window.addEventListener(OPEN_COOKIES_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_COOKIES_EVENT, onOpen);
  }, []);

  const toggle = () => {
    const next = !audience;
    setAudience(next);
    try {
      if (next) localStorage.removeItem(AUDIENCE_KEY);
      else localStorage.setItem(AUDIENCE_KEY, "off");
    } catch {
      /* Le choix vaut pour cette page seulement. */
    }
  };

  return (
    <>
      <button type="button" onClick={show} aria-label="Gérer les cookies" className="rs-cookie-btn">
        <CookieIcon className="rs-cookie-icon" />
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Cookies"
        lead="Aucun cookie publicitaire, aucun suivi d'un site à l'autre : seulement ce qui fait marcher le site."
      >
        <section aria-labelledby="rs-cookies-audience" className="rounded-[0.9rem] bg-[var(--color-surface)] p-4 ring-1 ring-[var(--color-border)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 id="rs-cookies-audience" className="font-bold text-[var(--color-fg-strong)]">
                Mesure d&apos;audience
              </h3>
              <p className="mt-1 text-[0.9375rem] leading-snug text-[var(--color-fg)]">
                Vercel Web Analytics compte les pages vues, sans cookie et sans vous identifier.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={audience}
              aria-labelledby="rs-cookies-audience"
              onClick={toggle}
              className="rs-switch"
            >
              <span className="rs-switch-knob" />
            </button>
          </div>
          <p aria-live="polite" className="mt-2 text-[0.8125rem] font-semibold text-[var(--color-muted)]">
            {audience ? "Activée sur cet appareil" : "Coupée sur cet appareil"}
          </p>
        </section>

        <h3 className="mt-5 text-[0.75rem] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
          Indispensables · toujours actifs
        </h3>
        <List items={necessaryCookies} />

        <h3 className="mt-5 text-[0.75rem] font-bold uppercase tracking-[0.12em] text-[var(--color-muted)]">
          Mémoires du navigateur · pas des cookies
        </h3>
        <List items={browserMemories} />

        <div className="mt-5 flex items-center justify-between gap-3">
          <Link href="/mentions-legales" className="text-[0.9375rem] font-semibold text-[var(--color-accent)] underline underline-offset-4" onClick={() => setOpen(false)}>
            Mentions légales
          </Link>
          <button type="button" onClick={() => setOpen(false)} className="rs-press min-h-[48px] rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-6 font-bold text-white">
            C&apos;est noté
          </button>
        </div>
      </Sheet>
    </>
  );
}
