import Image from "next/image";
import { MediaPreload } from "@/components/MediaPreload";
import { business } from "@/config/business";
import logo from "../../public/brand/express-pb-wordmark.webp";

const SIZES = "(min-width: 640px) 200px, 160px";

/**
 * Logo Express PB.
 *
 * Version retenue : « EXPRESS PB / PARE-BRISE », le « RS » prolongé par le
 * pare-brise (ADR-012). Le fichier servi est le logo officiel du client,
 * rogné de ses marges blanches et converti en WebP (ADR-019) : son fond est
 * blanc opaque, il ne s'utilise donc que sur fond clair.
 *
 * Sur fond sombre (pied de page), on retombe sur la version typographique.
 *
 * TODO(logo): remplacer le WebP par le SVG officiel dès réception — mêmes
 * emplacements, rien d'autre à changer.
 */
export function Logo({
  className = "",
  onDark = false,
  preloadOn,
}: {
  className?: string;
  onDark?: boolean;
  /**
   * Requête média des écrans où ce logo est visible en haut de page : il n'y
   * est préchargé que là (`MediaPreload`, ADR-110). Celui de l'en-tête :
   * `(min-width: 48rem)`.
   */
  preloadOn?: string;
}) {
  if (onDark) return <LogoType className={className} onDark />;

  return (
    <>
      {preloadOn ? <MediaPreload src={logo} sizes={SIZES} media={preloadOn} /> : null}
      <Image
        src={logo}
        alt={`${business.name} — ${business.activity}`}
        sizes={SIZES}
        className={`h-auto w-[160px] sm:w-[200px] ${className}`}
      />
    </>
  );
}

/**
 * Logo en typographie pure — utilisé sur fond sombre, où le WebP à fond
 * blanc ne peut pas aller.
 */
export function LogoType({
  className = "",
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  const wordColor = onDark ? "text-white" : "text-[var(--color-fg-strong)]";
  const rsColor = onDark
    ? "text-[var(--color-accent-bright)]"
    : "text-[var(--color-accent)]";
  const subColor = onDark ? "text-white/70" : "text-[var(--color-muted)]";

  return (
    <span
      className={`inline-flex flex-col leading-none ${className}`}
      aria-label={business.name}
    >
      <span className="flex items-baseline gap-[0.3em]">
        <span
          className={`text-[1.4em] font-extrabold tracking-[-0.03em] ${rsColor}`}
        >
          RS
        </span>
        <span
          className={`text-[1.25em] font-bold tracking-[-0.01em] ${wordColor}`}
        >
          IMPACT
        </span>
      </span>
      <span
        className={`mt-[0.35em] text-[0.52em] font-semibold uppercase tracking-[0.42em] ${subColor}`}
      >
        Pare-brise
      </span>
    </span>
  );
}
