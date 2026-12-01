import Link from "next/link";
import type { ReactNode } from "react";
import { business, telHref, whatsappHref } from "@/config/business";

/* Cibles tactiles ≥ 44 px partout, transitions 150 ms (ADR-007). */
/* Pastille plutot que rectangle arrondi : c est ce qui donne le fini.
    et non seulement  — au doigt, il n y a pas de survol. */
/* `rs-press` : le bouton s'enfonce sous le doigt, et porte ses transitions
   de couleur (ADR-056). */
const base =
  "rs-press inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[var(--radius-pill)] px-6 text-[1.0625rem] font-semibold";

const variants = {
  primary:
    "bg-[var(--color-accent)] text-white shadow-[0_10px_24px_-10px_rgb(194_65_12_/_0.6)] hover:bg-[var(--color-accent-dark)] active:bg-[var(--color-accent-dark)]",
  secondary:
    "border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] text-[var(--color-fg)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] active:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)] active:text-[var(--color-accent-dark)]",
  whatsapp:
    "bg-[var(--color-whatsapp)] text-[#06281a] font-bold shadow-[0_10px_24px_-10px_rgb(37_211_102_/_0.65)] hover:brightness-95 active:brightness-90",
  onDark:
    "border-2 border-white/40 text-white hover:border-white hover:bg-white/10",
  /* Sur un aplat bleu (ADR-052) : le bouton principal bleu y disparaîtrait.
     Blanc, texte bleu foncé — 6.87:1. */
  inverse:
    "bg-white text-[var(--color-accent-dark)] font-bold shadow-[0_12px_28px_-12px_rgb(10_20_48_/_0.55)] hover:bg-[var(--color-accent-soft)] active:bg-[var(--color-accent-soft)]",
} as const;

export type ButtonVariant = keyof typeof variants;

/** Le même dessin pour un `<button>` que pour un lien. */
export const buttonClass = (variant: ButtonVariant = "primary", className = "") =>
  `${base} ${variants[variant]} ${className}`;

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
  external = false,
  ...rest
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  external?: boolean;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (external || href.startsWith("tel:") || href.startsWith("http")) {
    return (
      <a
        href={href}
        className={cls}
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}

function PhoneIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 4h4l2 5-2.5 1.5a12 12 0 0 0 6 6L15 14l5 2v4a1 1 0 0 1-1.1 1A17 17 0 0 1 3 5.1 1 1 0 0 1 4 4z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.43 1.32 4.92L2 22l5.37-1.4a9.8 9.8 0 0 0 4.67 1.19h.01c5.43 0 9.84-4.4 9.84-9.84C21.89 6.4 17.48 2 12.04 2zm0 17.98h-.01a8.2 8.2 0 0 1-4.17-1.14l-.3-.18-3.19.83.85-3.1-.2-.32a8.14 8.14 0 0 1-1.25-4.35c0-4.52 3.68-8.2 8.2-8.2 2.19 0 4.25.86 5.8 2.4a8.14 8.14 0 0 1 2.4 5.8c0 4.52-3.68 8.26-8.13 8.26zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.13-.55.12-.16.25-.63.8-.77.96-.14.17-.28.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.71-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.44.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.34-.76-1.83-.2-.48-.4-.42-.55-.42l-.47-.01c-.16 0-.43.06-.65.31-.22.25-.85.84-.85 2.04s.87 2.37.99 2.53c.12.17 1.72 2.62 4.16 3.67.58.25 1.03.4 1.39.51.58.19 1.11.16 1.53.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.06-.11-.22-.17-.47-.29z" />
    </svg>
  );
}

export function CallButton({
  variant = "secondary",
  className = "",
  label = "Appeler",
  showNumber = true,
}: {
  variant?: ButtonVariant;
  className?: string;
  label?: string;
  showNumber?: boolean;
}) {
  return (
    <ButtonLink href={telHref} variant={variant} className={className}>
      <PhoneIcon />
      <span>
        {label}
        {showNumber && (
          <span className="tnum ml-1.5 font-bold">{business.phone.display}</span>
        )}
      </span>
    </ButtonLink>
  );
}

/**
 * Le numéro en grand, sur toute la largeur — pour le hero mobile.
 * Un pare-brise fissuré, une main libre : la cible doit être évidente.
 */
export function CallLine({ className = "" }: { className?: string }) {
  return (
    <a
      href={telHref}
      className={`rs-press flex min-h-[56px] items-center justify-center gap-3 rounded-[var(--radius-pill)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-6 text-[var(--color-fg)] hover:border-[var(--color-accent)] active:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)] ${className}`}
    >
      <PhoneIcon />
      <span className="text-[0.9375rem] font-medium text-[var(--color-muted)]">
        Appeler
      </span>
      <span className="tnum text-[1.25rem] font-bold tracking-[-0.01em] text-[var(--color-fg-strong)]">
        {business.phone.display}
      </span>
    </a>
  );
}

export function WhatsAppButton({
  message = "Bonjour, j'ai un impact / une fissure sur mon pare-brise. Voici une photo :",
  className = "",
  label = "WhatsApp",
}: {
  message?: string;
  className?: string;
  label?: string;
}) {
  return (
    <ButtonLink
      href={whatsappHref(message)}
      variant="whatsapp"
      className={className}
    >
      <WhatsAppIcon />
      <span>{label}</span>
    </ButtonLink>
  );
}
