/**
 * Données structurées schema.org (ADR-087). Rendu côté serveur, dans le HTML :
 * c'est ce que lisent les moteurs. `<` est échappé pour qu'aucun texte ne puisse
 * fermer la balise script.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
