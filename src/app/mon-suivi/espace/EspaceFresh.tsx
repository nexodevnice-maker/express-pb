"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * L'espace reste à jour sans recharger (ADR-085). Une application revient au premier
 * plan sans se relancer, et le retour arrière réaffiche une page gardée en mémoire :
 * Express PB a pu avancer le dossier entre-temps. Ce qui est en cours de saisie ne bouge
 * pas : seules les données du serveur sont relues.
 */
export function EspaceFresh() {
  const router = useRouter();

  useEffect(() => {
    let last = Date.now();
    const refresh = () => {
      if (Date.now() - last < 5000) return;
      last = Date.now();
      router.refresh();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("popstate", refresh);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("popstate", refresh);
    };
  }, [router]);

  return null;
}
