"use client";

import { use, useEffect, useState } from "react";
import type { Badges } from "@/lib/admin-data";

type Nav = Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };

const standalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/**
 * La pastille rouge sur l'icône « Express Gestion » de l'écran d'accueil (ADR-106) :
 * le nombre d'actions à faire, mis à jour à chaque ouverture d'une page. Sur
 * iPhone, le téléphone l'affiche seulement si l'on a autorisé les
 * notifications de l'appli : un bouton le propose, une fois, dans l'appli.
 */
export function AppBadge({ badges, sync = false }: { badges: Promise<Badges>; sync?: boolean }) {
  const total = use(badges).total ?? 0;
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    const nav = navigator as Nav;
    if (!nav.setAppBadge) return;
    if (sync) {
      (total > 0 ? nav.setAppBadge(total) : (nav.clearAppBadge?.() ?? nav.setAppBadge(0))).catch(() => {});
    }
    /* Afficher le bouton après le rendu : l'état du navigateur n'existe pas côté serveur. */
    const show = standalone() && typeof Notification !== "undefined" && Notification.permission === "default";
    const t = window.setTimeout(() => setAsk(show), 0);
    return () => window.clearTimeout(t);
  }, [total, sync]);

  if (!ask) return null;
  return (
    <button
      type="button"
      className="rs-a-everywhere"
      onClick={async () => {
        const answer = await Notification.requestPermission().catch(() => "denied");
        setAsk(false);
        if (answer === "granted" && total > 0) await (navigator as Nav).setAppBadge?.(total).catch(() => {});
      }}
    >
      Pastille rouge sur l&apos;icône de l&apos;appli
    </button>
  );
}
