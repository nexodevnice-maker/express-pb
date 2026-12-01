/**
 * Le raccourci de l'administration (ADR-102) : posée sur l'écran d'accueil,
 * elle s'ouvre sur le panel, sous son propre nom. Sans lui, l'iPhone reprenait
 * le manifeste du site (`app/manifest.ts`), qui ouvre « Mon suivi ».
 */
export function GET() {
  const manifest = {
    id: "/administration/sso",
    name: "Express PB — Gestion",
    short_name: "Express Gestion",
    description: "Le panel de gestion d'Express PB.",
    lang: "fr",
    start_url: "/administration/sso",
    scope: "/administration/",
    display: "standalone",
    /* Le cockpit est de nuit (ADR-104) : l'ouverture de l'appli aussi. */
    background_color: "#040a14",
    theme_color: "#040a14",
    icons: [
      { src: "/brand/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "content-type": "application/manifest+json; charset=utf-8" },
  });
}
