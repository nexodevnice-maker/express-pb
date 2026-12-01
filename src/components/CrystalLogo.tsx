"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { business } from "@/config/business";
import logo from "../../public/brand/express-pb-wordmark-dark.webp";

/**
 * Le logo de verre qui tourne, en pied de page (ADR-072). Même procédé que la
 * référence : deux faces de la même image, un demi-tour d'écart, 9 s par tour en
 * CSS, sans WebGL. L'animation ne tourne que lorsqu'il est à l'écran.
 */
export function CrystalLogo({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setRun(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`rs-crystal ${className}`} data-run={run || undefined}>
      <div className="rs-crystal-turn">
        <Image src={logo} alt={business.name} sizes="300px" />
        <Image src={logo} alt="" sizes="300px" className="rs-crystal-back" />
      </div>
    </div>
  );
}
