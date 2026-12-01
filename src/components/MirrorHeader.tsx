import Image from "next/image";
import Link from "next/link";
import { business, telHref } from "@/config/business";
import { MediaPreload } from "@/components/MediaPreload";
import { MirrorRetract } from "@/components/MirrorRetract";
import logo from "../../public/brand/express-pb-wordmark.webp";

/**
 * Le rétroviseur — en-tête mobile, présent sur toutes les pages (ADR-053).
 *
 * Pourquoi un rétroviseur : c'est l'objet qu'on voit en haut d'un pare-brise,
 * à l'endroit exact où un en-tête se trouve sur un écran. Le site prend la
 * place du vitrage, l'en-tête celle du rétroviseur. On n'a pas besoin de
 * l'expliquer : on le reconnaît.
 *
 * Construit comme l'objet réel, de haut en bas :
 *  1. **le pied**, la platine collée au pare-brise, en haut de l'écran ;
 *  2. **la tige** qui le relie au boîtier ;
 *  3. **le boîtier** marine. Ses arrondis sont **asymétriques** — plus
 *     ronds en bas qu'en haut, et plus serrés en hauteur qu'en largeur.
 *     C'est ce détail, plus que la couleur, qui le fait lire comme un
 *     rétroviseur plutôt que comme une pastille ;
 *  4. **la glace**, qui porte le logo, avec son reflet qui la balaie et un
 *     éclat qui scintille au passage ;
 *  5. sous la glace, sur le boîtier, **le numéro** — appel et WhatsApp.
 *
 * Le logo est un WebP à fond blanc opaque : posé en `mix-blend-multiply`, son
 * blanc prend la teinte de la glace et seul le dessin reste. Sans cela, on
 * verrait un rectangle blanc collé sur un miroir bleuté.
 *
 * L'en-tête est **transparent aux clics** sauf sur le rétroviseur lui-même :
 * les côtés laissent passer le doigt vers la page en dessous.
 *
 * Mobile seulement : c'est là que se joue ce site, et sur grand écran
 * l'en-tête classique, avec ses liens, reste plus utile.
 */
export function MirrorHeader() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center md:hidden">
      {/* Replié en descendant, entier en remontant (ADR-056). */}
      <MirrorRetract />
      <div className="rs-mirror pointer-events-auto">
        <span aria-hidden="true" className="rs-mirror-mount" />
        <span aria-hidden="true" className="rs-mirror-stem" />

        <div className="rs-mirror-body">
          <Link
            href="/"
            className="rs-mirror-glass"
            aria-label={`${business.name} — accueil`}
          >
            {/* Préchargé seulement là où le rétroviseur existe (sous `md`,
                48rem) : l'ordinateur le téléchargeait pour rien (ADR-110). */}
            <MediaPreload src={logo} sizes="128px" media="(max-width: 47.999rem)" />
            <Image
              src={logo}
              alt=""
              sizes="128px"
              className="rs-mirror-logo"
              data-intro-target=""
            />
            {/* Le reflet qui balaie la glace, et l'éclat qui scintille
                quand il passe : deux couches, synchronisées en CSS. */}
            <span aria-hidden="true" className="rs-mirror-sheen" />
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="rs-mirror-glint"
            >
              <path
                d="M12 0 L13.6 10.4 L24 12 L13.6 13.6 L12 24 L10.4 13.6 L0 12 L10.4 10.4 Z"
                fill="#ffffff"
              />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="rs-mirror-glint rs-mirror-glint-2"
            >
              <path
                d="M12 0 L13.6 10.4 L24 12 L13.6 13.6 L12 24 L10.4 13.6 L0 12 L10.4 10.4 Z"
                fill="#ffffff"
              />
            </svg>
          </Link>

          <a href={telHref} className="rs-mirror-line">
            <span aria-hidden="true" className="rs-mirror-dot" />
            <span className="tnum">{business.phone.display}</span>
            <span aria-hidden="true" className="opacity-60">
              ·
            </span>
            <span>Appel &amp; WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}
