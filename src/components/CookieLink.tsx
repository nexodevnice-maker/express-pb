"use client";

import { OPEN_COOKIES_EVENT } from "@/components/CookieCorner";

/** « Gérer les cookies », dans le pied de page : ouvre le même panneau que le petit cookie. */
export function CookieLink({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_COOKIES_EVENT))} className={className}>
      Gérer les cookies
    </button>
  );
}
