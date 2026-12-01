import Link from "next/link";
import { CrystalLogo } from "@/components/CrystalLogo";
import { prestationPath, prestations } from "@/data/prestations";
import { villePath, villes } from "@/data/villes";
import { CookieLink } from "@/components/CookieLink";
import {
  areasSentence,
  business,
  isProvided,
  telHref,
  whatsappHref,
} from "@/config/business";

/**
 * Pied de page, sur marine (ADR-014).
 * Contient le NAP et dit franchement ce qui manque encore.
 */
export function Footer() {
  const { legal } = business;
  const addressKnown =
    isProvided(legal.addressStreet) && isProvided(legal.addressCity);

  return (
    /* Ni marge au-dessus, ni vide dessous (ADR-053). La marge haute laissait
       une bande vide entre la dernière section et le pied de page — criante
       derrière un aplat bleu. Et la réserve pour la barre du bas est ici,
       en bas du pied de page : le marine se prolonge sous la barre au lieu
       de laisser une bande pâle avant lui. */
    /* Le logo de verre qui tourne (ADR-072). Il reprend le biais et la ligne de points
       des sections (`rs-footer`). Les grands boutons sont partis (ADR-082) : l'appel à
       l'action est juste au-dessus. */
    <footer className="rs-footer bg-[var(--color-navy)] pb-20 text-white md:pb-0">
      <span aria-hidden="true" className="rs-dots rs-dots-white" />
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <CrystalLogo className="mx-auto sm:mx-0" />
        <p className="font-display mt-4 text-[1.5rem] font-bold leading-tight sm:text-[1.875rem]">
          {business.tagline}.
        </p>
        <p className="mt-2 max-w-md text-[1rem] leading-relaxed text-white/80">
          {business.activity}.
        </p>

        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          <div>
            <h2 className="text-[0.8125rem] font-bold uppercase tracking-[0.18em] text-white/60">
              Nous joindre
            </h2>
            <ul className="mt-4 space-y-2 text-[1rem]">
              <li>
                <a
                  href={telHref}
                  className="tnum font-semibold underline-offset-4 hover:underline"
                >
                  {business.phone.display}
                </a>
                <a
                  href={whatsappHref("Bonjour, j'ai un impact ou une fissure sur mon pare-brise.")}
                  className="ml-2 text-white/80 underline underline-offset-4"
                >
                  ou WhatsApp
                </a>
              </li>
              <li className="text-white/80">
                Zone d&apos;intervention : {areasSentence}
              </li>
              <li className="text-white/80">
                Disponibles {business.hours.long}
              </li>
              <li className="text-white/80">E-mail : {business.publicEmail}</li>
              {business.googleBusinessUrl && (
                <li>
                  <a
                    href={business.googleBusinessUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/80 underline underline-offset-4"
                  >
                    Notre fiche Google
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="text-[0.8125rem] font-bold uppercase tracking-[0.18em] text-white/60">
              Le site
            </h2>
            <ul className="mt-4 space-y-2 text-[1rem]">
              <li>
                <Link href="/" className="underline-offset-4 hover:underline">
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href="/assurance"
                  className="underline-offset-4 hover:underline"
                >
                  Assurance et prix
                </Link>
              </li>
              <li>
                <Link href="/prestations" className="underline-offset-4 hover:underline">
                  Prestations
                </Link>
              </li>
              <li>
                <Link href="/pare-brise" className="underline-offset-4 hover:underline">
                  Zone d&apos;intervention
                </Link>
              </li>
              <li>
                <Link href="/conseils" className="underline-offset-4 hover:underline">
                  Conseils pare-brise
                </Link>
              </li>
              <li>
                <Link href="/questions-frequentes" className="underline-offset-4 hover:underline">
                  Questions fréquentes
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="underline-offset-4 hover:underline">
                  À propos
                </Link>
              </li>
              <li>
                <Link
                  href="/rendez-vous"
                  className="underline-offset-4 hover:underline"
                >
                  Prendre rendez-vous
                </Link>
              </li>
              <li>
                <Link
                  href="/#avis"
                  className="underline-offset-4 hover:underline"
                >
                  Laisser un avis
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="underline-offset-4 hover:underline"
                >
                  Contact
                </Link>
              </li>
              <li>
                {/* Un vrai chargement : le proxy ouvre l'espace d'un client connecté (ADR-118). */}
                <a href="/mon-suivi" className="underline-offset-4 hover:underline">
                  Mon suivi
                </a>
              </li>
              <li>
                <Link
                  href="/mentions-legales"
                  className="underline-offset-4 hover:underline"
                >
                  Mentions légales
                </Link>
              </li>
              <li>
                <CookieLink className="underline-offset-4 hover:underline" />
              </li>
            </ul>
          </div>
        </div>

        {/* Les prestations (ADR-088), puis les pages villes (ADR-087), liées depuis toutes les pages. */}
        <nav aria-label="Prestations" className="mt-10 border-t border-white/15 pt-6">
          <h2 className="text-[0.8125rem] font-bold uppercase tracking-[0.18em] text-white/60">Nos prestations</h2>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.9375rem] text-white/80">
            {prestations.map((p) => (
              <li key={p.slug}>
                <Link href={prestationPath(p)} className="underline-offset-4 hover:underline">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {villes.length > 0 && (
        <nav aria-label="Pare-brise par ville" className="mt-8 border-t border-white/15 pt-6">
          <h2 className="text-[0.8125rem] font-bold uppercase tracking-[0.18em] text-white/60">Pare-brise à domicile</h2>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.9375rem] text-white/80">
            {villes.map((v) => (
              <li key={v.slug}>
                <Link href={villePath(v)} className="underline-offset-4 hover:underline">
                  {v.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        )}

        <div className="mt-8 border-t border-white/15 pt-6 text-[0.9rem] text-white/70">
          <p>
            {isProvided(legal.legalName) ? legal.legalName : business.name}
            {addressKnown ? (
              <>
                {" — "}
                {legal.addressStreet}, {legal.addressPostalCode}{" "}
                {legal.addressCity}
              </>
            ) : (
              <> — Adresse : à remplir</>
            )}
            {isProvided(legal.siret) ? <> — SIRET {legal.siret}</> : isProvided(legal.rcs) ? <> — {legal.rcs}</> : <> — SIRET : à remplir</>}
          </p>
          {/* 70 % au lieu de 45 % : contraste AA sur le marine (Lighthouse, ADR-089). */}
          <p className="mt-4 text-white/70">
            Site réalisé par nexoDeveloppement.
          </p>
        </div>
      </div>
    </footer>
  );
}
