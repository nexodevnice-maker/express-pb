import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Déjà connecté, on ne voit jamais la page de connexion (ADR-118).
 *
 * L'application installée s'ouvre sur `/mon-suivi` (`manifest.ts`), comme les
 * liens « Mon suivi » du site. Avant, la page de connexion s'affichait, puis
 * le navigateur découvrait la session et repartait vers l'espace : un temps
 * où l'on se croyait déconnecté. Ici, la requête est renvoyée vers l'espace
 * avant tout rendu, et l'écran fissuré est la première chose qu'on voit.
 *
 * Seulement les vrais chargements de page (pas les navigations internes de
 * Next, en-tête `rsc`) : celles-là passent par `OpenEspace`, qui recharge
 * l'espace pour que son intro joue.
 *
 * La vérification est celle de `readSession` (`lib/suivi-store.ts`), recopiée
 * ici pour ne pas charger le magasin dans le proxy : même clé dérivée du
 * jeton Blob, même signature, même échéance. À changer ensemble.
 */

const SESSION_COOKIE = "rs_suivi";
const OWNER_PATTERN = /^(?:[A-Za-z0-9_-]{22}|sans-email)$/;

function validSession(token: string | undefined): boolean {
  const secret = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token || !secret) return false;
  const [owner, exp, sig] = token.split(".");
  if (!owner || !exp || !sig || !OWNER_PATTERN.test(owner)) return false;
  if (!(Number(exp) >= Date.now())) return false;
  const key = createHmac("sha256", secret).update("express-pb:suivi:session:v1").digest();
  const expected = Buffer.from(createHmac("sha256", key).update(`${owner}.${exp}`).digest("base64url"));
  const given = Buffer.from(sig);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function proxy(request: NextRequest) {
  if (validSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.redirect(new URL("/mon-suivi/espace", request.url), 307);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    {
      source: "/mon-suivi",
      has: [{ type: "cookie", key: "rs_suivi" }],
      missing: [
        { type: "header", key: "rsc" },
        { type: "header", key: "next-router-prefetch" },
      ],
    },
  ],
};
