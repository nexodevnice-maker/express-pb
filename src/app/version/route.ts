/**
 * La version en ligne : le commit de ce déploiement (ADR-097). Lue par
 * `FreshVersion` pour qu'un onglet resté ouvert se mette à jour après une
 * mise en ligne. Calculée à la compilation : chaque déploiement sert la
 * sienne, sans appel de fonction.
 */
export function GET() {
  return new Response(process.env.NEXT_PUBLIC_RS_BUILD ?? "local", {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
