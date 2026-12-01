import Link from "next/link";
import { buttonClass } from "@/components/Actions";
import { QrCode } from "@/components/QrCode";
import { Check, DrawnCheck } from "@/components/Ui";
import { loyalty, loyaltyEuros } from "@/data/offers";
import {
  loyaltyState,
  type LoyaltyCredit,
  type LoyaltyReward,
} from "@/lib/suivi-store";
import { requestLoyaltyReward } from "../actions";

function day(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    timeZone: "Europe/Paris",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const modeLabel = (id: string) => loyalty.rewardModes.find((m) => m.id === id)?.label ?? id;

/**
 * La carte de fidélité (ADR-077, ADR-078) : dix cases, une par parrainage validé,
 * et le QR qu'Express PB scanne. Rien ici ne donne de points : ils arrivent quand
 * Express PB confirme l'intervention.
 */
export function LoyaltyCard({
  holder,
  cardUrl,
  credits,
  rewards,
  pending,
  flash,
  receptionLabel,
}: {
  holder?: string;
  cardUrl: string;
  credits: LoyaltyCredit[];
  rewards: LoyaltyReward[];
  /** Les prénoms des clients ramenés qu'Express PB n'a pas encore validés. */
  pending: string[];
  flash?: string;
  /** Comment il recevra ses euros, s'il l'a renseigné (ADR-085). */
  receptionLabel: string | null;
}) {
  const { balance, expiresAt, expired } = loyaltyState(credits, rewards);
  const slots = loyalty.goalPoints / loyalty.pointsPerClient;
  const filled = Math.min(balance / loyalty.pointsPerClient, slots);
  const missing = slots - filled;
  const ready = balance >= loyalty.pointsPerClient;

  return (
    <section id="fidelite" aria-labelledby="ma-carte" className="mt-3 scroll-mt-20">
      <h2
        id="ma-carte"
        className="font-display text-[1.375rem] font-bold leading-tight tracking-[-0.01em] text-[var(--color-fg-strong)] sm:text-[1.5rem]"
      >
        Ma carte de fidélité
      </h2>

      <div className="rs-card mt-3">
        <div className="flex items-start justify-between gap-4">
          <p className="font-display text-[1.125rem] font-bold leading-tight text-white">
            RS&nbsp;Impact
            {holder && (
              <span className="mt-1 block font-sans text-[0.9375rem] font-medium text-white/85">
                {holder}
              </span>
            )}
          </p>
          <p className="font-display tnum text-right leading-none text-white">
            <span className="text-[2.75rem] font-bold">{balance}</span>
            <span className="mt-1 block font-sans text-[0.875rem] font-semibold text-white/85">
              points, soit {loyaltyEuros(balance)}
            </span>
          </p>
        </div>

        <ol aria-hidden="true" className="mt-5 grid max-w-[23rem] grid-cols-5 gap-2.5">
          {Array.from({ length: slots }, (_, i) => (
            <li key={i} className={`rs-card-slot${i < filled ? " is-on" : ""}`}>
              {i < filled ? <Check className="h-[18px] w-[18px]" /> : <span className="tnum">{i + 1}</span>}
            </li>
          ))}
        </ol>

        <p className="mt-4 text-[1rem] font-semibold leading-snug text-white">
          {missing > 0
            ? `1 parrainage = ${loyalty.pointsPerClient} points = ${loyaltyEuros(loyalty.pointsPerClient)}. Encore ${missing} pour atteindre ${loyaltyEuros(loyalty.goalPoints)}.`
            : `${loyalty.goalPoints} points atteints, soit ${loyaltyEuros(loyalty.goalPoints)}.`}
        </p>

        {expiresAt && (
          <p className="mt-3 rounded-[0.75rem] bg-white/15 px-3.5 py-2.5 text-[1rem] font-bold leading-snug text-white">
            À demander avant le {day(expiresAt)}, sinon ces points sont perdus.
          </p>
        )}
        {expired && (
          <p className="mt-3 rounded-[0.75rem] bg-white/15 px-3.5 py-2.5 text-[1rem] font-bold leading-snug text-white">
            Vos points précédents ont expiré.
          </p>
        )}

        <div className="mt-5 flex items-center gap-4 rounded-[1rem] bg-white p-3 text-[var(--color-fg-strong)]">
          <QrCode
            value={cardUrl}
            label="QR code de votre carte, à montrer à Express PB"
            className="h-[132px] w-[132px] shrink-0"
          />
          <p className="text-[0.9375rem] font-semibold leading-snug">
            RS&nbsp;Impact le scanne pour retrouver votre carte et vos parrainages.
            <span className="mt-1 block font-normal text-[var(--color-muted)]">
              Une capture d&apos;écran fonctionne aussi.
            </span>
          </p>
        </div>
      </div>

      {flash === "ok" && (
        <p role="status" className="mt-4 flex gap-2.5 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-4 py-3 font-semibold text-[var(--color-accent-dark)]">
          <DrawnCheck className="mt-0.5 h-[18px] w-[18px]" />
          Votre demande est envoyée à Express PB.
        </p>
      )}
      {flash === "erreur" && (
        <p role="alert" className="mt-4 font-semibold text-[var(--color-error)]">
          Votre demande n&apos;a pas pu être envoyée. Réessayez, ou appelez-nous.
        </p>
      )}
      {flash === "reception" && (
        <p role="alert" className="mt-4 font-semibold text-[var(--color-error)]">
          Dites-nous d&apos;abord comment recevoir vos gains.
        </p>
      )}

      {pending.length > 0 && (
        <p className="mt-4 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-4 py-3 font-semibold leading-snug text-[var(--color-accent-dark)]">
          En attente de validation par Express PB : {pending.join(", ")}. Cela vous
          donnera {pending.length * loyalty.pointsPerClient} points.
        </p>
      )}

      {ready &&
        (receptionLabel ? (
          <form action={requestLoyaltyReward} className="mt-5">
            <p className="leading-[1.45] text-[var(--color-fg)]">{receptionLabel}</p>
            <button type="submit" className={buttonClass("primary", "mt-3 min-h-[54px] w-full sm:w-auto")}>
              Demander mes {loyaltyEuros(balance)}
            </button>
          </form>
        ) : (
          <Link href="#reception" className={buttonClass("primary", "mt-5 min-h-[54px] w-full sm:w-auto")}>
            Dire comment recevoir mes {loyaltyEuros(balance)}
          </Link>
        ))}

      {rewards.length > 0 && (
        <ul className="mt-5 divide-y divide-[var(--color-border)]">
          {rewards.map((r) => (
            <li key={r.id} className="py-3">
              <span className="block font-semibold text-[var(--color-fg-strong)]">
                {loyaltyEuros(r.points)} · {modeLabel(r.mode)}
              </span>
              <span className="block text-[0.9375rem] text-[var(--color-muted)]">
                {r.paidAt ? `Remis le ${day(r.paidAt)}` : `Demandé le ${day(r.at)} : en cours`}
              </span>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4">
        <Link href="/mon-suivi/espace/offres#fidelite" className="font-semibold text-[var(--color-accent)] underline underline-offset-4">
          Voir les conditions de la carte
        </Link>
      </p>
    </section>
  );
}
