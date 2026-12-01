import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import logo from "../../../../public/brand/express-pb-wordmark.webp";
import { buttonClass, ButtonLink, CallButton, WhatsAppButton } from "@/components/Actions";
import { ShareReferral } from "@/components/ShareReferral";
import { StarShape } from "@/components/Stars";
import { Check, DiagonalRule, DrawnCheck } from "@/components/Ui";
import { telHref, whatsappHref } from "@/config/business";
import { activeOffers, loyalty, loyaltyEnabled, loyaltyEuros, type Offer } from "@/data/offers";
import { activePayoutModes, payoutLabel } from "@/data/payouts";
import {
  creditKey,
  isCountable,
  loyaltyState,
  receptionReady,
  reviewDue,
  type Demande,
  type LoyaltyCredit,
  type ReceptionView,
  type Status,
} from "@/lib/suivi-store";
import {
  createReferralCode,
  dismissReviewAction,
  logout,
} from "../actions";
import { EmailForm, ProfilForm } from "./CompteForms";
import { hasBonus, hasReferral, type EspaceData } from "./espace-data";
import { EspaceFresh } from "./EspaceFresh";
import { EspaceNav } from "./EspaceNav";
import { ESPACE } from "./paths";
import { InstallApp } from "./InstallApp";
import { LoyaltyCard } from "./LoyaltyCard";
import { ReceptionForm } from "./ReceptionForm";

/* ── Les petites phrases et les calculs ──────────────────────────────────── */

const STEPS: { status: Status; label: string }[] = [
  { status: "recue", label: "Demande reçue" },
  { status: "confirmee", label: "Rendez-vous confirmé" },
  { status: "realisee", label: "Intervention faite" },
];

function day(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", {
    timeZone: "Europe/Paris",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function wanted(iso?: string): string {
  if (!iso) return "Dès que possible";
  const label = new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Le numéro de dossier : la fin de l'identifiant, qui se dicte au téléphone. */
const dossierNo = (d: Demande) => d.id.slice(-8).toUpperCase();

/** « 7KQ2MX4P » se lit et se dicte mieux en « RS-7KQ2-MX4P ». */
const displayCode = (code: string) => `RS-${code.slice(0, 4)}-${code.slice(4)}`;

function nextStep(d: Demande): string {
  if (d.status === "recue") return `Nous vous rappelons au ${d.phone} pour fixer le créneau et vérifier votre prise en charge.`;
  if (d.status === "confirmee") return "Nous avons fixé l'intervention avec vous. Elle a lieu à l'adresse indiquée.";
  if (d.status === "realisee") return "L'intervention est terminée. Merci de votre confiance.";
  return "Si c'est une erreur, appelez-nous : nous la reprenons tout de suite.";
}

function bonusState(d: Demande): string {
  if (d.payout.paidAt) return `Versé le ${day(d.payout.paidAt)}`;
  if (d.status === "realisee") return "À verser : le montant dépend de votre dossier";
  return "Après l'intervention";
}

function referralState(d: Demande, credits: LoyaltyCredit[]): string {
  if (d.referrer?.paidAt) return `Parrainage versé le ${day(d.referrer.paidAt)}`;
  if (credits.some((c) => c.key === creditKey(d))) return "10 points validés";
  if (isCountable(d)) return "À valider par Express PB : 10 points";
  if (d.status === "realisee") return "Réparation d'impact : hors parrainage";
  if (d.status === "annulee") return "Demande annulée";
  return "Demande en cours : parrainage validé une fois le vitrage remplacé";
}

/** Une ligne par personne : un proche inscrit par le lien, ou qui a tapé l'adresse du parrain. */
function prochesOf({ inscrits, filleuls, credits }: EspaceData) {
  return [
    ...inscrits.map((i) => {
      const d = filleuls.find((f) => f.owner === i.owner);
      return {
        key: i.owner,
        name: i.name,
        state: d ? referralState(d, credits) : `Inscription le ${day(i.createdAt)} : pas encore de demande`,
        paid: Boolean(d?.referrer?.paidAt),
      };
    }),
    ...filleuls
      .filter((f) => !inscrits.some((i) => i.owner === f.owner))
      .map((f) => ({
        key: f.id,
        name: f.name.split(" ")[0],
        state: referralState(f, credits),
        paid: Boolean(f.referrer?.paidAt),
      })),
  ];
}

/* `||` : le nom d'un profil peut être vide (un parrain dont on ne connaît que l'adresse). */
const nameOf = (data: EspaceData) => data.profil?.name || data.demandes[0]?.name || undefined;

const gainDue = (data: EspaceData) =>
  (hasBonus && data.demandes.some((d) => d.status === "realisee" && !d.payout.paidAt)) ||
  loyaltyState(data.credits, data.rewards).balance >= loyalty.pointsPerClient;

type Todo = { key: string; title: string; text: string; href: string; cta: string };

/** Ce que le client a à faire, sans chercher. L'avis se présente à part : voir `ReviewAsk`. */
function todosOf(data: EspaceData): { todos: Todo[]; review?: Demande } {
  const todos: Todo[] = [];
  const { balance, expiresAt } = loyaltyState(data.credits, data.rewards);
  if (gainDue(data) && !receptionReady(data.reception)) {
    todos.push({
      key: "reception",
      title: "Dites-nous comment recevoir vos gains",
      text: "Votre RIB, la carte cadeau souhaitée ou l'objet que vous voulez.",
      href: `${ESPACE}/gains#reception`,
      cta: "Renseigner",
    });
  }
  if (loyaltyEnabled && balance >= loyalty.pointsPerClient) {
    todos.push({
      key: "points",
      title: `Vos ${loyaltyEuros(balance)} vous attendent`,
      text: expiresAt ? `À demander avant le ${day(expiresAt)}, sinon ces points sont perdus.` : "À demander depuis votre carte.",
      href: `${ESPACE}/gains#fidelite`,
      cta: "Demander",
    });
  }
  return { todos, review: data.demandes.find(reviewDue) };
}

export const todoCount = (data: EspaceData) => {
  const { todos, review } = todosOf(data);
  return todos.length + (review ? 1 : 0);
};

/* ── Le cadre ────────────────────────────────────────────────────────────── */

/** `.rs-espace` retire l'en-tête et le pied de page du site : ici, c'est l'application. */
export function EspaceShell({ name, todo, children }: { name?: string; todo: number; children: ReactNode }) {
  const initial = (name ?? "RS").charAt(0).toUpperCase();
  return (
    <div className="rs-e-shell">
      <EspaceFresh />
      <aside className="rs-e-side">
        <Link href={ESPACE} className="rs-e-brand" aria-label="Express PB, mon espace">
          {/* La cible où l'intro range son logo (ADR-113). */}
          <Image src={logo} alt="" sizes="136px" className="h-auto w-[116px] md:w-[136px]" data-intro-target="" />
        </Link>
        <EspaceNav todo={todo} />
        <Link href={`${ESPACE}/compte`} className="rs-e-account" aria-label="Mon compte">
          <span className="rs-e-avatar" aria-hidden="true">{initial}</span>
          <span className="rs-e-accountname">{name ?? "Mon compte"}</span>
        </Link>
      </aside>
      <div className="rs-e-main">{children}</div>
    </div>
  );
}

const h2Cls = "font-display text-[1.375rem] font-bold leading-tight tracking-[-0.01em] text-[var(--color-fg-strong)] sm:text-[1.5rem]";

function PageTitle({ children, lead }: { children: ReactNode; lead?: ReactNode }) {
  return (
    <header>
      <h1 className="font-display text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-fg-strong)] sm:text-[2.375rem]">
        {children}
      </h1>
      <DiagonalRule className="mt-3.5 w-20" />
      {lead && <p className="mt-4 text-[1.0625rem] leading-[1.5] text-[var(--color-fg)]">{lead}</p>}
    </header>
  );
}

function Notice({ tone = "ok", children }: { tone?: "ok" | "erreur"; children: ReactNode }) {
  if (tone === "erreur") {
    return (
      <p role="alert" className="mt-5 rounded-[0.75rem] bg-[var(--color-bg)] px-4 py-3 font-semibold text-[var(--color-error)] ring-1 ring-[var(--color-border)]">
        {children}
      </p>
    );
  }
  return (
    <p role="status" className="mt-5 flex gap-2.5 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-4 py-3 font-semibold text-[var(--color-accent-dark)]">
      <DrawnCheck className="mt-0.5 h-[18px] w-[18px]" />
      {children}
    </p>
  );
}

function Contact({ dossier }: { dossier?: Demande }) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row">
      <CallButton variant="secondary" label="Appeler" showNumber={false} className="min-h-[50px] flex-1" />
      <WhatsAppButton
        className="min-h-[50px] flex-1"
        message={dossier ? `Bonjour, dossier ${dossierNo(dossier)}. Voici une photo de mon vitrage :` : undefined}
      />
    </div>
  );
}

function Plate({ value }: { value: string }) {
  return (
    <span className="rs-plate">
      <span aria-hidden="true" className="rs-plate-side">F</span>
      <span className="rs-plate-num tnum">{value}</span>
      <span aria-hidden="true" className="rs-plate-side" />
    </span>
  );
}

const statusLabel = (d: Demande) =>
  d.status === "annulee" ? "Demande annulée" : (STEPS.find((s) => s.status === d.status)?.label ?? "");

/* ── L'avis, une fois l'intervention faite ───────────────────────────────── */

function ReviewAsk({ d }: { d: Demande }) {
  return (
    <section aria-label="Votre avis" className="rs-e-card rs-e-ask">
      <h2 className={h2Cls}>Comment s&apos;est passée l&apos;intervention&nbsp;?</h2>
      <p className="mt-1 text-[1rem] leading-snug text-[var(--color-fg)]">
        {d.serviceLabel}. Votre avis aide d&apos;autres conducteurs. Il ne change rien à vos avantages.
      </p>
      <div className="mt-3 flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <Link key={n} href={`${ESPACE}/avis?d=${d.id}&note=${n}`} className="rs-e-star" aria-label={`${n} sur 5`}>
            <StarShape filled={false} className="h-10 w-10" />
          </Link>
        ))}
      </div>
      <form action={dismissReviewAction} className="mt-1">
        <input type="hidden" name="id" value={d.id} />
        <button type="submit" className="rs-press min-h-[44px] text-[0.9375rem] font-semibold text-[var(--color-muted)]">
          Pas maintenant
        </button>
      </form>
    </section>
  );
}

/* ── Accueil ─────────────────────────────────────────────────────────────── */

function OfferRow({ offer, status }: { offer: Offer; status?: string }) {
  return (
    <li>
      <Link href={`${ESPACE}/offres#${offer.id}`} className="rs-e-row">
        <span className="min-w-0 flex-1">
          <span className="block font-bold leading-snug text-[var(--color-fg-strong)]">{offer.title}</span>
          <span className="mt-0.5 block text-[0.9375rem] leading-snug text-[var(--color-muted)]">
            {status ?? offer.conditions[offer.essential]}
          </span>
        </span>
        <Chevron />
      </Link>
    </li>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="var(--color-accent)" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

/** Ce que l'offre donne pour ce client, d'après son dossier. Rien de plus que ce qu'il a dit. */
function offerStatus(offer: Offer, data: EspaceData): string | undefined {
  const current = data.demandes.find((d) => d.status !== "annulee");
  if (offer.id === "prise-en-charge") {
    if (!current) return undefined;
    if (current.insured === "oui") return "Vous avez indiqué avoir le bris de glace à votre contrat : nous le vérifions avec vous.";
    if (current.insured === "non") return "Vous avez indiqué ne pas avoir le bris de glace à votre contrat : cette offre demande cette garantie.";
    return "Vous ne savez pas si vous avez le bris de glace : nous le vérifions avec vous.";
  }
  if (offer.id === "jusqu-a-400") return current ? bonusState(current) : undefined;
  if (offer.id === "parrainage") {
    const n = prochesOf(data).length;
    if (n > 0) return n === 1 ? "1 proche parrainé pour le moment." : `${n} proches parrainés pour le moment.`;
  }
  return undefined;
}

/* Dessins Lucide (ISC), comme les autres icônes du site. */
const QUICK_ICONS = {
  appel: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />,
  whatsapp: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  parrainer: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6" /><path d="M22 11h-6" /></>,
  demande: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
};

function QuickIcon({ name }: { name: keyof typeof QUICK_ICONS }) {
  return (
    <span className="rs-e-quick-ico" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {QUICK_ICONS[name]}
      </svg>
    </span>
  );
}

/** Les trois étapes en barres, sur le bandeau bleu (ADR-094). */
function Steps({ d }: { d: Demande }) {
  const reached = STEPS.findIndex((s) => s.status === d.status);
  return (
    <ol className="rs-e-steps" aria-label="Avancement">
      {STEPS.map((s, i) => (
        <li key={s.status} data-on={i <= reached || undefined} aria-current={i === reached ? "step" : undefined}>
          <span className="rs-e-steps-bar" aria-hidden="true" />
          <span className="rs-e-steps-label">
            {s.label}
            <span className="sr-only">{i <= reached ? " : fait" : " : à venir"}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function AccueilView({ data }: { data: EspaceData }) {
  const name = nameOf(data);
  const current = data.demandes[0];
  const { todos, review } = todosOf(data);
  const { balance } = loyaltyState(data.credits, data.rewards);
  const proches = prochesOf(data);
  const goal = Math.min(100, Math.round((balance / loyalty.goalPoints) * 100));

  return (
    <div className="rs-e-page">
      <div className="rs-e-home !mt-0">
        <div className="rs-e-col">
          {/* Le bandeau : qui, où en est la demande, la suite. */}
          <section className="rs-e-hero" aria-labelledby="hero-titre">
            <h1 id="hero-titre" className="rs-e-hero-hello">
              {name ? `Bonjour ${name.split(" ")[0]}` : "Mon espace"}
            </h1>
            {data.profil?.parrain && <p className="rs-e-chip mt-2">Parrainé par {data.profil.parrain.name}</p>}
            {current ? (
              <>
                <p className="rs-e-hero-title">{statusLabel(current)}</p>
                <p className="rs-e-hero-meta">
                  {current.serviceLabel} · {current.vehicle}
                  {current.plate ? ` · ${current.plate}` : ""}
                </p>
                {current.status !== "annulee" && <Steps d={current} />}
                <p className="rs-e-hero-next">{nextStep(current)}</p>
                <ButtonLink href={`${ESPACE}/dossier`} variant="inverse" className="mt-5 min-h-[50px] w-full sm:w-auto">
                  Voir mon dossier {dossierNo(current)}
                </ButtonLink>
              </>
            ) : (
              <>
                <p className="rs-e-hero-title">Pas encore de demande</p>
                <p className="rs-e-hero-next">
                  Un impact, une fissure, une vitre à remplacer ? Nous venons chez vous.
                  {data.profil?.parrain && ` Utilisez cette même adresse e-mail : ${data.profil.parrain.name} sera bien votre parrain.`}
                </p>
                <ButtonLink href="/rendez-vous" variant="inverse" className="mt-5 min-h-[50px] w-full sm:w-auto">
                  Prendre rendez-vous
                </ButtonLink>
              </>
            )}
          </section>

          {/* Les gestes de tous les jours, sous le pouce. */}
          <nav aria-label="Actions rapides" className="rs-e-quick">
            <a href={telHref} className="rs-e-quick-item">
              <QuickIcon name="appel" />
              Appeler
            </a>
            <a
              href={whatsappHref(current ? `Bonjour, dossier ${dossierNo(current)}. Voici une photo de mon vitrage :` : undefined)}
              target="_blank"
              rel="noopener noreferrer"
              className="rs-e-quick-item rs-e-quick-item--wa"
            >
              <QuickIcon name="whatsapp" />
              WhatsApp
            </a>
            {hasReferral && (
              <Link href={`${ESPACE}/parrainer`} className="rs-e-quick-item">
                <QuickIcon name="parrainer" />
                Parrainer
              </Link>
            )}
            <Link href="/rendez-vous" className="rs-e-quick-item">
              <QuickIcon name="demande" />
              Demande
            </Link>
          </nav>

          {review && <ReviewAsk d={review} />}

          {todos.length > 0 && (
            <section aria-labelledby="a-faire" className="rs-e-card !pb-1.5">
              <h2 id="a-faire" className={h2Cls}>À faire</h2>
              <ul className="mt-1.5 divide-y divide-[var(--color-border)]">
                {todos.map((t) => (
                  <li key={t.key}>
                    <Link href={t.href} className="rs-e-row">
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-snug text-[var(--color-fg-strong)]">{t.title}</span>
                        <span className="mt-0.5 block text-[0.9375rem] leading-snug text-[var(--color-muted)]">{t.text}</span>
                      </span>
                      <span className="shrink-0 font-semibold text-[var(--color-accent)]">{t.cta}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <InstallApp variant="banner" />
        </div>

        <div className="rs-e-col">
          {(loyaltyEnabled || hasReferral) && (
            <section aria-label="Mes gains" className="rs-e-stats">
              {loyaltyEnabled && (
                <Link href={`${ESPACE}/gains#fidelite`} className="rs-e-stat rs-e-stat--card">
                  <span className="rs-e-stat-label">Ma carte</span>
                  <span>
                    <span className="rs-e-stat-value tnum">{balance}</span>
                    <span className="rs-e-stat-label block">points, soit {loyaltyEuros(balance)}</span>
                    <span className="rs-e-stat-bar" aria-hidden="true">
                      <span style={{ width: `${goal}%` }} />
                    </span>
                  </span>
                </Link>
              )}
              {hasReferral && (
                <Link href={`${ESPACE}/parrainer`} className="rs-e-stat">
                  <span className="rs-e-stat-label">Parrainage</span>
                  <span>
                    <span className="rs-e-stat-value tnum">{proches.length}</span>
                    <span className="rs-e-stat-label block">{proches.length > 1 ? "proches parrainés" : "proche parrainé"}</span>
                  </span>
                </Link>
              )}
            </section>
          )}

          {activeOffers.length > 0 && (
            <section aria-labelledby="offres-titre" className="rs-e-card !pb-1.5">
              <h2 id="offres-titre" className={h2Cls}>Offres en vigueur</h2>
              <ul className="mt-1.5 divide-y divide-[var(--color-border)]">
                {activeOffers.map((o) => (
                  <OfferRow key={o.id} offer={o} status={offerStatus(o, data)} />
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Le dossier ──────────────────────────────────────────────────────────── */

/** Les étapes à la verticale. La ligne de points (ADR-083) court vers l'étape à venir. */
function Timeline({ d }: { d: Demande }) {
  if (d.status === "annulee") {
    return <p className="mt-5 font-bold text-[var(--color-muted)]">Demande annulée</p>;
  }
  const reached = STEPS.findIndex((s) => s.status === d.status);
  return (
    <ol className="rs-e-timeline">
      {STEPS.map((s, i) => {
        const done = i <= reached;
        const at = [...d.history].reverse().find((h) => h.status === s.status)?.at;
        return (
          <li key={s.status} aria-current={i === reached ? "step" : undefined}>
            <span className="rs-e-tick" data-state={i === reached ? "now" : done ? "done" : "todo"}>
              {done && <Check className="h-[15px] w-[15px]" />}
              {i < STEPS.length - 1 &&
                (i < reached ? <span aria-hidden="true" className="rs-e-solid" /> : <span aria-hidden="true" className="rs-dotline rs-e-dots" />)}
            </span>
            <div className="min-w-0 pb-6">
              <p className={`font-bold leading-snug ${done ? "text-[var(--color-fg-strong)]" : "text-[var(--color-muted)]"}`}>{s.label}</p>
              {done && at && <p className="text-[0.9375rem] text-[var(--color-muted)]">{day(at)}</p>}
              {i === reached && <p className="mt-1 leading-[1.45] text-[var(--color-fg)]">{nextStep(d)}</p>}
              <span className="sr-only">{done ? " : fait" : " : à venir"}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Facts({ d }: { d: Demande }) {
  const facts: [string, string | undefined][] = [
    ["Intervention", d.serviceLabel],
    ["Véhicule", d.vehicle],
    ["Vitrage", d.glazing],
    ["Dégât", d.damage],
    ["Créneau souhaité", wanted(d.wantedDate)],
    ["Adresse", d.address],
    ["Bris de glace au contrat", d.insured === "oui" ? "Oui" : d.insured === "non" ? "Non" : "Ne sait pas"],
    ["Assurance", d.insurer],
    ["Téléphone", d.phone],
  ];
  return (
    <dl className="rs-e-facts">
      {facts.filter(([, v]) => v).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function DossierCard({ d }: { d: Demande }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-[0.9375rem] font-semibold text-[var(--color-muted)]">
          Dossier <span className="tnum">{dossierNo(d)}</span> · envoyé le {day(d.createdAt)}
        </p>
        {d.plate && <Plate value={d.plate} />}
      </div>
      <h2 className="mt-3 text-[1.3125rem] font-bold leading-snug text-[var(--color-fg-strong)]">{d.serviceLabel}</h2>
      <p className="rs-e-status mt-2" data-status={d.status}>{statusLabel(d)}</p>
      <Timeline d={d} />
    </>
  );
}

export function DossierView({ data }: { data: EspaceData }) {
  const [current, ...older] = data.demandes;
  if (!current) {
    return (
      <div className="rs-e-page">
        <PageTitle>Mon dossier</PageTitle>
        <section className="rs-e-card mt-6">
          <p className="text-[1.0625rem] font-bold text-[var(--color-fg-strong)]">Pas encore de demande.</p>
          <ButtonLink href="/rendez-vous" className="mt-4 min-h-[52px] w-full sm:w-auto">
            Prendre rendez-vous
          </ButtonLink>
        </section>
      </div>
    );
  }
  return (
    <div className="rs-e-page">
      <PageTitle>Mon dossier</PageTitle>
      <div className="rs-e-col mt-6">
        <section className="rs-e-card">
          <DossierCard d={current} />
        </section>
        {reviewDue(current) && <ReviewAsk d={current} />}
        <section className="rs-e-card" aria-labelledby="detail-titre">
          <h2 id="detail-titre" className={h2Cls}>Le détail</h2>
          <Facts d={current} />
          <p className="mt-4 text-[0.9375rem] leading-snug text-[var(--color-muted)]">
            Une erreur, un changement&nbsp;? Dites-le-nous, nous corrigeons.
          </p>
        </section>
        <section className="rs-e-card" aria-labelledby="joindre-titre">
          <h2 id="joindre-titre" className={h2Cls}>Préparer l&apos;intervention</h2>
          <p className="mt-1 mb-3 leading-[1.45] text-[var(--color-fg)]">
            Une photo du vitrage sur WhatsApp nous aide à préparer l&apos;intervention.
          </p>
          <Contact dossier={current} />
        </section>
        {older.length > 0 && (
          <section aria-labelledby="anciennes-titre">
            <h2 id="anciennes-titre" className={`${h2Cls} mt-3`}>
              {older.length === 1 ? "Ma demande précédente" : `Mes ${older.length} demandes précédentes`}
            </h2>
            <ul className="rs-e-col mt-3">
              {older.map((d) => (
                <li key={d.id} className="rs-e-card">
                  <DossierCard d={d} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <ButtonLink href="/rendez-vous" variant="secondary" className="min-h-[50px] w-full sm:w-auto sm:self-start">
          Faire une nouvelle demande
        </ButtonLink>
      </div>
    </div>
  );
}

/* ── Les gains ───────────────────────────────────────────────────────────── */

function receptionSummary(r: ReceptionView | null): string | null {
  if (!r || !receptionReady(r)) return null;
  if (r.mode === "virement") return `Virement sur le compte se terminant par ${r.ribLast4}.`;
  if (r.mode === "cheque-cadeau") return `Carte cadeau : ${r.carte}.`;
  return `Objet : ${r.objet}.`;
}

export function GainsView({
  data,
  flash,
  loyaltyFlash,
}: {
  data: EspaceData;
  flash?: string;
  loyaltyFlash?: string;
}) {
  const bonuses = data.demandes.filter((d) => d.status !== "annulee");
  const summary = receptionSummary(data.reception);
  return (
    <div className="rs-e-page">
      <PageTitle>Mes gains</PageTitle>
      <div className="rs-e-col mt-6">
        {loyaltyEnabled && (
          <LoyaltyCard
            holder={nameOf(data)}
            cardUrl={data.cardUrl}
            credits={data.credits}
            rewards={data.rewards}
            pending={data.filleuls
              .filter((f) => isCountable(f) && !data.credits.some((c) => c.key === creditKey(f)))
              .map((f) => f.name.split(" ")[0])}
            flash={loyaltyFlash}
            receptionLabel={summary}
          />
        )}

        {hasBonus && bonuses.length > 0 && (
          <section className="rs-e-card !pb-2" aria-labelledby="mon-bonus">
            <h2 id="mon-bonus" className={h2Cls}>Mon bonus</h2>
            <ul className="mt-1.5 divide-y divide-[var(--color-border)]">
              {bonuses.map((d) => (
                <li key={d.id} className="py-3">
                  <span className="block font-semibold leading-snug text-[var(--color-fg-strong)]">{d.serviceLabel}</span>
                  <span className="block text-[0.9375rem] leading-snug text-[var(--color-muted)]">{bonusState(d)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="reception" className="rs-e-card scroll-mt-20" aria-labelledby="recevoir">
          <h2 id="recevoir" className={h2Cls}>Comment recevoir mes gains</h2>
          <p className="mt-1 mb-4 leading-[1.45] text-[var(--color-fg)]">
            {summary ? (
              <>
                <strong className="font-semibold text-[var(--color-fg-strong)]">Votre choix actuel.</strong> {summary}
              </>
            ) : (
              "Un seul choix, valable pour votre bonus et votre carte."
            )}
          </p>
          {/* Une nouvelle clé à chaque enregistrement : le formulaire repart de ce qui est
              réellement enregistré, sans garder un IBAN saisi ni un ancien message. */}
          <ReceptionForm key={data.reception?.at ?? "aucun"} modes={activePayoutModes} saved={data.reception} flash={flash} />
        </section>

      </div>
    </div>
  );
}

/* ── Parrainer ───────────────────────────────────────────────────────────── */

export function ParrainerView({ data, flash }: { data: EspaceData; flash?: string }) {
  const { profil } = data;
  const name = nameOf(data);
  const proches = prochesOf(data);
  return (
    <div className="rs-e-page">
      <PageTitle>Parrainer un proche</PageTitle>
      <div className="rs-ticket mt-6">
        <div className="rs-ticket-body">
          <p className="font-display text-[1.75rem] font-bold leading-tight">100&nbsp;€ par proche</p>
          <p className="mt-1.5 text-[1rem] leading-[1.45] text-white">Une fois son vitrage remplacé chez RS&nbsp;Impact.</p>
          {profil?.code && (
            <p className="font-display tnum mt-4 whitespace-nowrap text-[1.75rem] font-bold tracking-[0.03em] sm:text-[2.125rem]">
              <span className="sr-only">Votre code : </span>
              {displayCode(profil.code)}
            </p>
          )}
        </div>
        <span aria-hidden="true" className="rs-ticket-tear" />
        <div className="rs-ticket-stub">
          {profil?.code ? (
            <ShareReferral url={`${data.baseUrl}/parrainage/${profil.code}`} sender={profil.name} />
          ) : (
            <form action={createReferralCode}>
              {!name && (
                <>
                  <label htmlFor="ref-name" className="block font-semibold">
                    Votre prénom et nom, vu par vos proches
                  </label>
                  <input
                    id="ref-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    className="mb-3 mt-2 block min-h-[52px] w-full rounded-[var(--radius-btn)] bg-white px-3.5 text-[1.0625rem] text-[var(--color-fg)]"
                  />
                </>
              )}
              <button type="submit" className={buttonClass("inverse", "min-h-[54px] w-full")}>
                Créer mon code de parrainage
              </button>
            </form>
          )}
        </div>
      </div>

      {flash && (
        <Notice tone="erreur">
          {flash === "nom"
            ? "Indiquez votre prénom et votre nom pour créer votre code."
            : "Votre code n'a pas pu être créé. Réessayez, ou appelez-nous."}
        </Notice>
      )}

      <p className="mt-4 leading-[1.5] text-[var(--color-fg)]">
        {profil?.code
          ? `Votre proche ouvre le lien et donne son nom et son e-mail. Vous le voyez ici dès son inscription. Il voit votre nom : ${profil.name}.`
          : "Vous recevez un lien à envoyer. Votre proche y indique son nom et son e-mail, et vous le voyez ici dès son inscription. Il voit votre nom."}
      </p>
      <p className="mt-2">
        <Link href={`${ESPACE}/offres#parrainage`} className="font-semibold text-[var(--color-accent)] underline underline-offset-4">
          Voir les conditions du parrainage
        </Link>
      </p>

      {proches.length > 0 && (
        <section className="rs-e-card mt-6 !pb-1.5" aria-labelledby="proches">
          <h2 id="proches" className={h2Cls}>
            {proches.length === 1 ? "Mon proche parrainé" : `Mes ${proches.length} proches parrainés`}
          </h2>
          <ul className="mt-1.5 divide-y divide-[var(--color-border)]">
            {proches.map((p) => (
              <li key={p.key} className="flex items-center gap-3.5 py-3.5">
                <span
                  aria-hidden="true"
                  className={`font-display grid h-11 w-11 shrink-0 place-content-center rounded-full text-[1.125rem] font-bold ${
                    p.paid ? "bg-[var(--color-accent)] text-white" : "bg-[var(--color-accent-soft)] text-[var(--color-accent-dark)]"
                  }`}
                >
                  {p.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-[var(--color-fg-strong)]">{p.name}</span>
                  <span className="block text-[0.9375rem] leading-snug text-[var(--color-muted)]">{p.state}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ── Les offres ──────────────────────────────────────────────────────────── */

function Conditions({ items }: { items: string[] }) {
  return (
    <>
      <h3 className="mt-5 font-bold text-[var(--color-fg-strong)]">Les conditions</h3>
      <ul className="mt-2 space-y-2.5">
        {items.map((c) => (
          <li key={c} className="flex gap-2.5 leading-[1.45] text-[var(--color-fg)]">
            <Check className="mt-[3px] h-[17px] w-[17px] shrink-0 text-[var(--color-accent)]" />
            <span>{c}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function OffresView({ data }: { data: EspaceData }) {
  return (
    <div className="rs-e-page">
      <PageTitle lead="Ce qui s'applique aujourd'hui, avec toutes ses conditions.">Offres en vigueur</PageTitle>
      <div className="rs-e-col mt-6">
        {activeOffers.map((o) => {
          const status = offerStatus(o, data);
          return (
            <section key={o.id} id={o.id} className="rs-e-card scroll-mt-20" aria-labelledby={`${o.id}-titre`}>
              <h2 id={`${o.id}-titre`} className="font-display text-[1.625rem] font-bold leading-tight tracking-[-0.01em] text-[var(--color-fg-strong)]">
                {o.title}
              </h2>
              <p className="mt-2 text-[1.0625rem] leading-[1.5] text-[var(--color-fg)]">{o.claim}</p>
              {status && (
                <p className="mt-3 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-3.5 py-2.5 font-semibold leading-snug text-[var(--color-accent-dark)]">
                  {status}
                </p>
              )}
              <Conditions items={o.conditions} />
            </section>
          );
        })}
        {loyaltyEnabled && (
          <section id="fidelite" className="rs-e-card scroll-mt-20" aria-labelledby="fidelite-titre">
            <h2 id="fidelite-titre" className="font-display text-[1.625rem] font-bold leading-tight tracking-[-0.01em] text-[var(--color-fg-strong)]">
              Carte de fidélité
            </h2>
            <p className="mt-2 text-[1.0625rem] leading-[1.5] text-[var(--color-fg)]">
              1 parrainage = {loyalty.pointsPerClient} points = {loyaltyEuros(loyalty.pointsPerClient)}. 10 parrainages ={" "}
              {loyalty.goalPoints} points = {loyaltyEuros(loyalty.goalPoints)}.
            </p>
            <Conditions items={loyalty.conditions} />
          </section>
        )}
        <p className="text-[0.9375rem] leading-snug text-[var(--color-muted)]">
          Vous restez libre de choisir votre réparateur.{" "}
          <Link href="/assurance" className="font-semibold text-[var(--color-accent)] underline underline-offset-4">
            Comment ça marche avec votre assurance
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ── Le compte ───────────────────────────────────────────────────────────── */

export function CompteView({
  data,
  profilFlash,
  emailFlash,
}: {
  data: EspaceData;
  profilFlash?: string;
  emailFlash?: string;
}) {
  const { profil } = data;
  const last = data.demandes[0];
  const email =
    profil?.email ?? data.demandes.find((d) => d.email)?.email ?? data.filleuls.find((f) => f.referrer?.email)?.referrer?.email;
  /* Ce que le client a saisi ici, sinon ce qu'il a donné dans sa dernière demande. */
  const coords = {
    name: nameOf(data) ?? "",
    phone: profil?.phone ?? last?.phone ?? "",
    address: profil?.address ?? last?.address ?? "",
  };
  const openDossier = data.demandes.some((d) => d.status === "recue" || d.status === "confirmee");
  const summary = receptionSummary(data.reception);
  const others: [string, string | undefined][] = [
    ["Réception de mes gains", summary ?? (data.reception ? (payoutLabel(data.reception.mode) ?? undefined) : "À renseigner")],
  ];
  return (
    <div className="rs-e-page">
      <PageTitle>Mon compte</PageTitle>
      <div className="rs-e-col mt-6">
        <section className="rs-e-profile" aria-label="Mon profil">
          <span className="rs-e-profile-avatar" aria-hidden="true">{(coords.name || "RS").charAt(0).toUpperCase()}</span>
          {/* Des paragraphes, et non des `span` : ils arrivent au défilement comme tout texte (ADR-096). */}
          <div className="min-w-0">
            <p className="truncate font-display text-[1.375rem] font-bold leading-tight">{coords.name || "Mon compte"}</p>
            {email && <p className="truncate text-[0.9375rem] text-white/85">{email}</p>}
            {profil?.parrain && <p className="rs-e-chip mt-2">Parrainé par {profil.parrain.name}</p>}
          </div>
        </section>
        <section className="rs-e-card" aria-labelledby="coordonnees">
          <h2 id="coordonnees" className={`${h2Cls} mb-3`}>Mes coordonnées</h2>
          <ProfilForm
            key={profil?.updatedAt ?? "aucun"}
            saved={coords}
            openDossier={openDossier}
            flash={profilFlash}
          />
        </section>

        <section className="rs-e-card" aria-labelledby="adresse-email">
          <h2 id="adresse-email" className={`${h2Cls} mb-3`}>Adresse e-mail</h2>
          <EmailForm key={email ?? "aucune"} current={email} flash={emailFlash} />
        </section>

        <section className="rs-e-card" aria-label="Mes avantages">
          <dl className="rs-e-facts !mt-0">
            {others.filter(([, v]) => v).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <Link href={`${ESPACE}/gains#reception`} className="mt-3 inline-flex min-h-[44px] items-center font-semibold text-[var(--color-accent)] underline underline-offset-4">
            Modifier la réception de mes gains
          </Link>
        </section>

        <section className="rs-e-card" aria-label="Application">
          <InstallApp variant="row" />
        </section>

        <section className="rs-e-card !py-2" aria-label="Liens">
          <ul className="divide-y divide-[var(--color-border)]">
            <li>
              <Link href="/mentions-legales" className="rs-e-row">
                <span className="flex-1 font-semibold text-[var(--color-fg-strong)]">Mentions légales et données</span>
                <Chevron />
              </Link>
            </li>
            <li>
              <Link href="/" className="rs-e-row">
                <span className="flex-1 font-semibold text-[var(--color-fg-strong)]">Aller sur le site Express PB</span>
                <Chevron />
              </Link>
            </li>
          </ul>
        </section>

        <form action={logout}>
          <button type="submit" className={buttonClass("secondary", "min-h-[50px] w-full sm:w-auto")}>
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}

/* ── Le dépôt d'avis ─────────────────────────────────────────────────────── */

/** « Jean Dupont » devient « Jean D. » : le format attendu pour un avis publié. */
export function reviewName(name: string): string {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}

export function reviewService(label: string): string {
  if (label === "Réparation d'impact") return "impact";
  if (label === "Remplacement de pare-brise") return "remplacement";
  return "vitrage";
}
