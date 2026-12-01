import { ReviewBadge } from "@/components/ReviewBadge";

/**
 * La bande bleue d'où pend le rétroviseur, en haut de chaque page mobile
 * (ADR-053).
 *
 * Sans elle, le rétroviseur — fixe et centré — masquerait le texte du
 * bandeau d'offre, centré lui aussi. La bande lui donne sa place au chargement
 * de la page ; au défilement, elle s'en va et il reste seul, posé sur le
 * contenu.
 *
 * Derrière lui, **une route qui défile** : un rétroviseur montre ce qui est
 * derrière soi, et ce qui est derrière soi, c'est la route. Le marquage
 * reprend le blanc des trois obliques du logo.
 *
 * La pastille d'avis (ADR-041) prend place à gauche du rétroviseur : elle
 * était dans l'en-tête, qui disparaît sur mobile. Elle reste donc visible
 * dès le premier écran, sur toutes les pages. Sous 375 px, il n'y a plus la
 * place à côté du rétroviseur : elle s'efface plutôt que de le chevaucher.
 */
export function MobileTopBand() {
  return (
    <div className="rs-topband relative h-[104px] overflow-hidden md:hidden">
      <span aria-hidden="true" className="rs-road" />
      <div className="absolute left-2.5 top-[38px] hidden min-[375px]:block">
        <ReviewBadge compact />
      </div>
    </div>
  );
}
