"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Un nombre qui monte jusqu'à sa valeur, une fois, quand il entre dans le
 * champ de vision (ADR-048).
 *
 * Le montant est le seul argument que la référence met en scène, et elle a
 * raison : un chiffre qui défile se regarde, un chiffre posé se survole.
 *
 * Trois précautions :
 *  - **une seule fois** — `disconnect` au premier passage, pas de boucle ;
 *  - **la vraie valeur est dans le HTML** dès le départ, et le compteur ne
 *    fait que la remplacer : un lecteur d'écran, un moteur de recherche ou
 *    un navigateur sans JavaScript lisent « 400 », pas « 0 » ;
 *  - `prefers-reduced-motion` : le nombre s'affiche directement.
 */
export function CountUp({
  to,
  duration = 1400,
  className = "",
  suffix = "",
}: {
  to: number;
  duration?: number;
  className?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let start = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const tick = (t: number) => {
          if (!start) start = t;
          const p = Math.min(1, (t - start) / duration);
          /* Décélération : le nombre file, puis se pose sur sa valeur. */
          setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={`tnum ${className}`}>
      {(value ?? to).toLocaleString("fr-FR")}
      {suffix}
    </span>
  );
}
