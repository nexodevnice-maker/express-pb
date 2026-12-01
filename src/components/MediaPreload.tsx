import { getImageProps, type StaticImageData } from "next/image";

/**
 * Précharge une image seulement sur les écrans où elle s'affiche (ADR-110).
 *
 * React précharge d'office, sur tous les écrans, toute image qui n'est pas en
 * chargement différé. Le logo du rétroviseur (téléphone) et celui de l'en-tête
 * (ordinateur) étaient donc préchargés partout, l'un des deux pour rien, avec
 * un avertissement dans la console. L'image reste ici en `loading="lazy"` :
 * plus de préchargement automatique. Ce lien la demande en priorité, mais
 * seulement si la requête média est vraie : elle est déjà là quand la page
 * s'affiche, et l'écran qui ne la montre pas ne la télécharge jamais.
 *
 * `sizes` doit être celui de l'`<Image>` : le navigateur choisit alors le même
 * fichier pour les deux.
 */
export function MediaPreload({
  src,
  sizes,
  media,
}: {
  src: StaticImageData;
  sizes: string;
  media: string;
}) {
  const { props } = getImageProps({ src, alt: "", sizes });
  return (
    <link
      rel="preload"
      as="image"
      imageSrcSet={props.srcSet}
      imageSizes={sizes}
      fetchPriority="high"
      media={media}
    />
  );
}
