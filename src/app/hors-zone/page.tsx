import type { Metadata } from "next";
import { CallLine } from "@/components/Actions";
import { DiagonalRule } from "@/components/Ui";
import { OutOfAreaForm } from "./OutOfAreaForm";

export const metadata: Metadata = {
  title: "Dépannage par un partenaire",
  description:
    "Votre ville n'est pas dans notre zone : un réparateur partenaire peut vous dépanner.",
  robots: { index: false, follow: false },
};

/**
 * Page d'arrivée d'une ville hors de la liste (ADR-074). Elle ne promet ni prix ni
 * délai : ce sont ceux du partenaire, qu'Express PB ne fixe pas.
 */
export default function HorsZonePage() {
  return (
    <div className="mx-auto max-w-xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16">
      <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[var(--color-muted)]">
        Hors de notre zone
      </p>
      <h1 className="mt-3 text-[2rem] font-bold leading-tight tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.5rem]">
        Nous ne venons pas encore chez vous, mais un partenaire peut le faire
      </h1>
      <DiagonalRule className="mt-4 w-20" />
      <p className="mt-5 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
        Votre ville ne fait pas partie de celles où Express PB se déplace. Laissez
        votre demande : nous la confions à un réparateur partenaire, qui vous
        recontacte. Ses conditions sont les siennes et il vous les précise lui-même.
      </p>
      <div className="rs-glass relative mt-8 rounded-[var(--radius-card)] p-6 sm:p-8">
        <OutOfAreaForm />
      </div>
      <p className="mt-8 text-[0.9375rem] leading-[1.6] text-[var(--color-muted)]">
        Vous pensez que votre ville est dans notre zone&nbsp;? Appelez-nous.
      </p>
      <CallLine className="mt-4" />
    </div>
  );
}
