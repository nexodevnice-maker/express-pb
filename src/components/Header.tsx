import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ButtonLink } from "@/components/Actions";
import { ReviewBadge } from "@/components/ReviewBadge";
import { business } from "@/config/business";

const nav = [
  { href: "/assurance", label: "Assurance et prix" },
  { href: "/rendez-vous", label: "Rendez-vous" },
  { href: "/contact", label: "Contact" },
  { href: "/mon-suivi", label: "Mon suivi" },
];

/**
 * En-tête. Pas de menu déroulant, pas de JavaScript : 5 pages tiennent
 * en trois liens.
 *
 * Collant seulement à partir du desktop : sur mobile, la barre d'action basse
 * donne déjà accès à l'appel, à WhatsApp et au rendez-vous — un en-tête fixe
 * y mangerait l'écran et masquerait les titres de section au défilement.
 *
 * La signature « Plus proches de vous » est placée sous le logo, à sa place
 * de signature, et non au-dessus du H1 où elle se lisait comme une étiquette.
 */
export function Header() {
  return (
    /* Masqué sur mobile depuis ADR-053 : le rétroviseur y porte le logo, la
       barre du bas porte les pages. Il reste l en-tête du grand écran. */
    <header className="z-40 hidden border-b border-[var(--color-border)] bg-[var(--color-bg)] md:sticky md:top-0 md:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex flex-col gap-1 rounded-sm"
          aria-label={`${business.name} — accueil`}
        >
          {/* La cible où l'intro range son logo (ADR-108). */}
          <span data-intro-target className="flex w-fit">
            {/* Préchargé seulement là où l'en-tête existe (`md`, 48rem) : le
                téléphone le téléchargeait pour rien (ADR-110). */}
            <Logo preloadOn="(min-width: 48rem)" />
          </span>
          <span className="text-[0.625rem] font-semibold uppercase tracking-[0.3em] text-[var(--color-muted)] sm:text-[0.6875rem]">
            {business.tagline}
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-5">
          {/* Pastille d'avis, à la place qu'elle occupe chez la référence :
              à côté du logo, visible dès le premier écran à toutes les
              tailles, et elle mène aux avis et à leur formulaire (ADR-041).

              Pas de `<Suspense>` ici : sa lecture passe par `"use cache"`,
              donc elle se prérend avec le reste de la page. Enveloppée dans
              une frontière `Suspense fallback={null}`, elle partait figée sur
              son état vide dans le HTML statique, et ne se remplissait
              jamais — défaut constaté en production le 2026-10-26. */}
          <ReviewBadge />
          <nav aria-label="Navigation principale" className="hidden md:block">
            <ul className="flex items-center gap-5">
              {nav.map((item) => {
                const cls =
                  "text-[1rem] font-medium text-[var(--color-fg)] underline-offset-4 hover:text-[var(--color-accent)] hover:underline";
                return (
                  <li key={item.href}>
                    {/* « Mon suivi » : un vrai chargement, pour que le proxy
                        ouvre directement l'espace d'un client connecté (ADR-118). */}
                    {item.href === "/mon-suivi" ? (
                      <a href={item.href} className={cls}>
                        {item.label}
                      </a>
                    ) : (
                      <Link href={item.href} className={cls}>
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
          {/* Sur mobile, le bouton de la barre basse fait déjà ce travail.
              Le masquage passe par ce conteneur : mettre `hidden` sur le
              bouton lui-même entrerait en conflit avec son `inline-flex`
              (deux utilitaires de display — c'est l'ordre dans la feuille de
              styles qui tranche, pas l'ordre des classes). */}
          <div className="hidden md:block">
            <ButtonLink
              href="/rendez-vous"
              variant="primary"
              className="px-4 text-base"
            >
              Prendre rendez-vous
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* Mobile : les mêmes liens, sur une seconde ligne, sans menu caché */}
      <nav
        aria-label="Navigation principale (mobile)"
        className="border-t border-[var(--color-border)] md:hidden"
      >
        <ul className="mx-auto flex max-w-6xl items-center gap-4 overflow-x-auto px-4 py-2 text-[0.95rem]">
          {nav.map((item) => (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                className="font-medium text-[var(--color-fg)] underline-offset-4 hover:text-[var(--color-accent)] hover:underline"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
