import type { Metadata } from "next";
import { ButtonLink, CallButton, WhatsAppButton } from "@/components/Actions";
import { Card, Check, DiagonalRule } from "@/components/Ui";
import { areasIn, business, isProvided } from "@/config/business";

export const metadata: Metadata = {
  title: "Contact : téléphone et WhatsApp",
  alternates: { canonical: "/contact" },
  description: `Joindre Express PB : ${business.phone.display}, par téléphone ou WhatsApp. Intervention ${areasIn}.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="text-[2rem] font-bold leading-tight text-[var(--color-fg-strong)] sm:text-[2.5rem]">
        Nous joindre
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <p className="mt-5 text-[1.125rem] leading-[1.6] text-[var(--color-fg)]">
        Un seul numéro pour l&apos;appel et WhatsApp. Une photo de votre
        pare-brise suffit pour savoir si l&apos;impact se répare.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <CallButton variant="primary" label="" showNumber />
        <WhatsAppButton label="Envoyer une photo par WhatsApp" />
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <Card>
          <h2 className="text-[1.15rem] font-bold text-[var(--color-fg-strong)]">
            Zone d&apos;intervention
          </h2>
          <ul className="mt-4 space-y-2.5">
            {business.areas.length === 0 && (
              <li className="flex gap-2.5">
                <span className="font-bold">À remplir</span>
              </li>
            )}
            {business.areas.map((a) => (
              <li key={a.code} className="flex gap-2.5">
                <Check />
                <span>
                  <span className="tnum font-bold">{a.code}</span> — {a.label}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[1rem] leading-[1.6] text-[var(--color-fg)]">
            À domicile ou sur votre lieu de travail.
          </p>
        </Card>

        <Card>
          <h2 className="text-[1.15rem] font-bold text-[var(--color-fg-strong)]">
            Par écrit
          </h2>
          <p className="mt-4 leading-[1.6] text-[var(--color-fg)]">
            {isProvided(business.publicEmail) ? (
              <>
                Par e-mail :{" "}
                <a
                  href={`mailto:${business.publicEmail}`}
                  className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
                >
                  {business.publicEmail}
                </a>
              </>
            ) : (
              <>
                Par e-mail : <span className="font-semibold">à remplir</span>. Ou par le formulaire de demande.
              </>
            )}
          </p>
          <p className="mt-4">
            <ButtonLink href="/rendez-vous" variant="secondary">
              Prendre rendez-vous
            </ButtonLink>
          </p>
        </Card>
      </div>

    </div>
  );
}
