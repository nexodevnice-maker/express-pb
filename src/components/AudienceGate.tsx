"use client";

import { Analytics } from "@vercel/analytics/next";
import { AUDIENCE_KEY } from "@/data/cookies";

/**
 * La mesure d'audience (Vercel Web Analytics, sans cookie), qui s'efface si le
 * visiteur l'a coupée dans le panneau des cookies (ADR-103) : chaque mesure est
 * relue au moment de partir, le choix vaut donc tout de suite.
 */
export function AudienceGate() {
  return (
    <Analytics
      beforeSend={(event) => {
        try {
          if (localStorage.getItem(AUDIENCE_KEY) === "off") return null;
        } catch {
          /* Sans mémoire du navigateur, on garde la mesure anonyme par défaut. */
        }
        return event;
      }}
    />
  );
}
