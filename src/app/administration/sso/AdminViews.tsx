import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import logo from "../../../../public/brand/express-pb-wordmark-dark.webp";
import { CardScanner } from "@/components/CardScanner";
import { SubmitButton } from "@/components/SubmitButton";
import { IconCar } from "@/components/Ui";
import { INSURANCE_ORDER, INSURANCE_STEPS, PART_ORDER, PART_STEPS } from "@/data/admin";
import { intlPhone } from "@/data/admin-messages";
import { supplierNames } from "@/data/services";
import { loyalty, loyaltyEuros } from "@/data/offers";
import { payoutLabel } from "@/data/payouts";
import type { Badges } from "@/lib/admin-data";
import { insuranceOf, isForgotten, needsNudge, needsPart, partAlert, partOf } from "@/lib/admin-insights";
import { ago, dayLabel, dayShort, isDay, parisDay, PARIS, relativeDay, timeLabel, waited } from "@/lib/admin-time";
import {
  creditPoints,
  isManualCredit,
  loyaltyBalance,
  loyaltyState,
  type Demande,
  type LoyaltyCredit,
  type LoyaltyReward,
  type OverviewRow,
  type ParrainRow,
  type PendingCredit,
  type ReceptionView,
  type RewardRow,
} from "@/lib/suivi-store";
import { dossierHref, HOME, Plate, plural, pointsValue, State, STATUS } from "./admin-shared";
import { AdminDock, AdminNav } from "./AdminNav";
import { AppBadge } from "./AppBadge";
import { Suspense } from "react";
import { MessagesPanel } from "./MessagesPanel";
import { PointsAdjust } from "./PointsAdjust";
import { RibReveal } from "./RibReveal";
import {
  creditAction,
  demandeAction,
  insuranceAction,
  partAction,
  logoutAdmin,
  logoutEverywhere,
  planAction,
  rewardPaidAction,
  undoAction,
} from "./actions";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function day(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", { timeZone: PARIS, day: "numeric", month: "short", year: "numeric" });
}

const modeLabel = (id: string) => loyalty.rewardModes.find((m) => m.id === id)?.label ?? id;

/* ── Les icônes ─────────────────────────────────────────────────────────── */

function Svg({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const LogoutIcon = () => <Svg><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></Svg>;
export const PhoneIcon = () => <Svg><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></Svg>;
export const ChatIcon = () => <Svg><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z" /></Svg>;
export const RouteIcon = () => <Svg><circle cx="6" cy="19" r="2" /><circle cx="18" cy="5" r="2" /><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16" /></Svg>;

/* ── Le cadre ───────────────────────────────────────────────────────────── */

/** Le logo de verre : fait pour un fond nuit (ADR-104). */
export function AdminLogo({ className = "" }: { className?: string }) {
  return <Image src={logo} alt="Express PB" sizes="180px" className={`h-auto ${className}`} loading="eager" />;
}

function Account({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <form action={logoutAdmin}>
        <button type="submit" className={compact ? "rs-a-btn rs-a-btn--ghost w-full" : "rs-a-leave"} aria-label="Se déconnecter" title="Se déconnecter">
          <LogoutIcon />
          {compact && "Se déconnecter"}
        </button>
      </form>
      <form action={logoutEverywhere}>
        <button type="submit" className="rs-a-everywhere">Déconnecter tous les appareils</button>
      </form>
    </>
  );
}

export function AdminShell({ badges, children }: { badges: Promise<Badges>; children: ReactNode }) {
  return (
    <div className="rs-a-shell">
      <aside className="rs-a-side">
        <Link href={HOME} className="rs-a-brand" aria-label="Express Gestion, le cockpit">
          <AdminLogo className="rs-a-logo" />
          <span className="rs-a-brandname">Express Gestion</span>
        </Link>
        <AdminNav badges={badges} />
        <div className="rs-a-account">
          <div className="rs-a-accountrow">
            <span className="rs-a-avatar" aria-hidden="true">RS</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.875rem] font-semibold text-[var(--color-fg-strong)]">Express PB</span>
              <span className="block text-[0.75rem] text-[var(--color-muted)]">Gérant</span>
            </span>
            <form action={logoutAdmin}>
              <button type="submit" className="rs-a-leave" aria-label="Se déconnecter" title="Se déconnecter">
                <LogoutIcon />
              </button>
            </form>
          </div>
          <form action={logoutEverywhere}>
            <button type="submit" className="rs-a-everywhere">Déconnecter tous les appareils</button>
          </form>
          <Suspense fallback={null}>
            <AppBadge badges={badges} sync />
          </Suspense>
        </div>
      </aside>

      {/* Au téléphone : le logo en haut, le compte d'un toucher, le dock en bas. */}
      <header className="rs-a-top">
        <Link href={HOME} aria-label="Express Gestion, le cockpit" className="rs-a-toplogo">
          <AdminLogo className="w-[116px]" />
        </Link>
        <details className="rs-a-menu">
          <summary className="rs-a-avatar" aria-label="Compte" data-rv-off="">RS</summary>
          <div className="rs-a-menupanel">
            <p className="font-semibold text-[var(--color-fg-strong)]">Express PB</p>
            <p className="mb-2.5 text-[0.8125rem] text-[var(--color-muted)]">Gérant</p>
            <Account compact />
            <Suspense fallback={null}>
              <AppBadge badges={badges} />
            </Suspense>
          </div>
        </details>
      </header>

      <div className="rs-a-main">{children}</div>
      <AdminDock badges={badges} />
    </div>
  );
}

/* ── Les messages après une action ──────────────────────────────────────── */

const earned = `${loyalty.pointsPerClient} points, soit ${loyaltyEuros(loyalty.pointsPerClient)}`;

const DONE: Record<string, { text: string; tone: "ok" | "hold" | "stop" }> = {
  confirmee: { text: "Rendez-vous confirmé.", tone: "ok" },
  deplace: { text: "Rendez-vous déplacé.", tone: "ok" },
  realisee: { text: "Intervention enregistrée.", tone: "ok" },
  annulee: { text: "Demande annulée.", tone: "hold" },
  "bonus-verse": { text: "Bonus marqué comme versé. Les points ne changent pas.", tone: "ok" },
  ajoute: { text: `${earned}, ajoutés au parrain. Il est prévenu par e-mail.`, tone: "ok" },
  rattache: { text: "Rattachement enregistré. Les points viendront à « Intervention faite ».", tone: "ok" },
  deja: { text: "Ce parrainage était déjà compté : rien n'a été ajouté.", tone: "hold" },
  refuse: { text: "Action refusée : les conditions ne sont pas remplies.", tone: "stop" },
  annule: { text: "Mouvement de points annulé.", tone: "hold" },
  utilise: { text: "Ces points ont déjà été demandés en euros : ils ne peuvent pas être retirés.", tone: "stop" },
  remis: { text: "Marqué comme remis. Le client est prévenu par e-mail.", tone: "ok" },
  assurance: { text: "Dossier d'assurance mis à jour.", tone: "ok" },
  piece: { text: "Suivi de la pièce mis à jour.", tone: "ok" },
  relance: { text: "Relance notée : le compteur repart de zéro.", tone: "ok" },
  "points-ajoutes": { text: "Points ajoutés sur la carte.", tone: "ok" },
  "points-retires": { text: "Points retirés de la carte.", tone: "hold" },
  solde: { text: "Retrait refusé : le solde ne peut pas devenir négatif.", tone: "stop" },
  erreur: { text: "Une erreur est survenue. Réessayez.", tone: "stop" },
};

const PREVENU: Record<string, string> = {
  "1": "Le client est prévenu par e-mail.",
  "0": "Le client n'a pas reçu d'e-mail : pensez à le prévenir (Messages prêts, dans le dossier).",
  non: "Le client n'a pas été prévenu.",
  deja: "C'était déjà enregistré : le client n'a pas été prévenu une seconde fois.",
};

const POINTS: Record<string, string> = {
  ajoute: `${earned}, ajoutés au parrain, qui est prévenu par e-mail.`,
  deja: "Les points de ce parrainage étaient déjà comptés.",
  sans: "Pas de parrain sur cette demande : aucun point.",
  impact: "Une réparation d'impact ne rapporte aucun point.",
  verse: "Ce parrainage était déjà versé : aucun point.",
  erreur: "Les points n'ont pas pu être ajoutés : réessayez depuis le cockpit.",
};

export function AdminNotice({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const fait = one(sp.fait);
  const prevenu = one(sp.prevenu);
  const points = one(sp.points);
  const done = fait ? DONE[fait] : undefined;
  if (!done) return null;
  return (
    <div role={done.tone === "stop" ? "alert" : "status"} className="rs-a-flash" data-tone={done.tone}>
      <i aria-hidden="true" />
      <div>
        <p className="font-semibold text-[var(--color-fg-strong)]">{done.text}</p>
        {prevenu && PREVENU[prevenu] && <p>{PREVENU[prevenu]}</p>}
        {points && POINTS[points] && <p className="font-semibold">{POINTS[points]}</p>}
      </div>
    </div>
  );
}

/* ── Les briques ────────────────────────────────────────────────────────── */

export function Head({ kicker, title, summary, aside }: { kicker: string; title: string; summary?: ReactNode; aside?: ReactNode }) {
  return (
    <header className="rs-a-head">
      <div className="min-w-0">
        <p className="rs-a-kicker">{kicker}</p>
        <h1 className="rs-a-title">{title}</h1>
        {summary && <p className="rs-a-summary">{summary}</p>}
      </div>
      {aside && <div className="rs-a-headaside">{aside}</div>}
    </header>
  );
}

type Tab = { id: string; label: string; href: string };
export const DOSSIER_TABS: Tab[] = [
  { id: "demandes", label: "Demandes", href: `${HOME}/demandes` },
  { id: "assurance", label: "Assurance", href: `${HOME}/assurance` },
];
export const FIDELITE_TABS: Tab[] = [
  { id: "points", label: "Points", href: `${HOME}/points` },
  { id: "remises", label: "Remises", href: `${HOME}/remises` },
  { id: "parrains", label: "Parrains", href: `${HOME}/parrains` },
  { id: "scanner", label: "Scanner", href: `${HOME}/scanner` },
];

/** Les onglets d'une rubrique : au téléphone, c'est par eux qu'on passe d'une page sœur à l'autre. */
export function SubNav({ tabs, current }: { tabs: Tab[]; current: string }) {
  return (
    <nav className="rs-a-subnav" aria-label="Rubrique">
      {tabs.map((t) => (
        <Link key={t.id} href={t.href} aria-current={t.id === current ? "page" : undefined} className="rs-a-subitem">
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

export function SectionHead({ title, count, href, link, tone }: { title: string; count?: number; href?: string; link?: string; tone?: "alert" }) {
  return (
    <div className="rs-a-shead">
      <h2 className="rs-a-stitle">
        {title}
        {count !== undefined && <span className="rs-a-scount tnum" data-tone={tone}>{count}</span>}
      </h2>
      {href && link && <Link href={href} className="rs-a-slink">{link} ↗</Link>}
    </div>
  );
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="rs-a-empty">
      <p className="font-semibold text-[var(--color-fg-strong)]">{title}</p>
      <p>{text}</p>
    </div>
  );
}

/**
 * Un nombre qui monte jusqu'à sa valeur (ADR-104), en CSS seul : il s'affiche
 * dès la première image, sans script. Le lecteur d'écran lit la valeur, pas l'animation.
 */
export function Num({ value, suffix = "" }: { value: number; suffix?: string }) {
  return (
    <span className="rs-a-num">
      <span className="sr-only">{`${value}${suffix}`}</span>
      <span aria-hidden="true" className="rs-a-count" style={{ "--to": Math.round(value) } as CSSProperties} data-suffix={suffix} />
    </span>
  );
}

/** Un instrument du cockpit : une valeur, ce qu'elle mesure, et où aller. */
export function Instrument({
  href,
  label,
  value,
  suffix,
  sub,
  tone,
}: {
  href?: string;
  label: string;
  value: number;
  suffix?: string;
  sub: string;
  tone?: "hot" | "alert" | "calm";
}) {
  const body = (
    <>
      <span className="rs-a-ilabel">{label}</span>
      <span className="rs-a-ivalue tnum"><Num value={value} suffix={suffix} /></span>
      <span className="rs-a-isub">{sub}</span>
    </>
  );
  return href ? (
    <Link href={href} className="rs-a-inst" data-tone={tone}>{body}</Link>
  ) : (
    <div className="rs-a-inst" data-tone={tone}>{body}</div>
  );
}

export function Pill({ tone, children }: { tone?: string; children: ReactNode }) {
  return (
    <span className="rs-a-pill" data-tone={tone}>
      <i aria-hidden="true" />
      {children}
    </span>
  );
}

export function Hidden({ owner, id, retour, action }: { owner: string; id: string; retour: string; action?: string }) {
  return (
    <>
      <input type="hidden" name="owner" value={owner} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="retour" value={retour} />
      {action && <input type="hidden" name="action" value={action} />}
    </>
  );
}

export function ActionButton({ d, retour, action, tone, children }: { d: Demande; retour: string; action: string; tone: string; children: ReactNode }) {
  return (
    <form action={demandeAction}>
      <Hidden owner={d.owner} id={d.id} retour={retour} action={action} />
      <SubmitButton pendingLabel="Un instant…" className={`rs-a-btn ${tone} w-full`}>
        {children}
      </SubmitButton>
    </form>
  );
}

/** Un bouton qui déplie son formulaire sur sa propre ligne : rien ne déborde, au téléphone non plus. */
export function Pop({ label, tone, children }: { label: ReactNode; tone: string; children: ReactNode }) {
  return (
    <details className="rs-a-pop">
      {/* Un bouton est là tout de suite, comme ses voisins : pas d'apparition (ADR-096). */}
      <summary className={`rs-a-btn ${tone}`} data-rv-off="">{label}</summary>
      <div className="rs-a-popbody">{children}</div>
    </details>
  );
}

/** Le jour et l'heure d'un rendez-vous. Confirmer une demande prévient le client avec ce jour et cette heure. */
export function PlanForm({ d, retour, now, label, reschedule = false, day: initial }: { d: Demande; retour: string; now: number; label: string; reschedule?: boolean; day?: string }) {
  const today = parisDay(now);
  const fallback = initial ?? (isDay(d.wantedDate) && d.wantedDate >= today ? d.wantedDate : today);
  return (
    <form action={planAction} className="rs-a-form">
      <Hidden owner={d.owner} id={d.id} retour={retour} />
      <div className="rs-a-row2">
        <label className="rs-a-field">
          <span>Jour</span>
          <input type="date" name="date" required defaultValue={d.appointment?.date ?? fallback} className="rs-a-input" />
        </label>
        <label className="rs-a-field">
          <span>Heure</span>
          <input type="time" name="time" step={300} defaultValue={d.appointment?.time ?? ""} className="rs-a-input" />
        </label>
      </div>
      {reschedule ? (
        <label className="rs-a-check">
          <input type="checkbox" name="prevenir" value="1" defaultChecked />
          Prévenir le client par e-mail
        </label>
      ) : (
        <p className="rs-a-hint">
          {d.wantedDate ? `Souhait du client : ${dayLabel(d.wantedDate)}. ` : ""}Le client reçoit le jour et l&apos;heure par e-mail.
        </p>
      )}
      <SubmitButton pendingLabel="Un instant…" className="rs-a-btn rs-a-btn--main w-full">
        {label}
      </SubmitButton>
    </form>
  );
}

/** Appeler et écrire, d'un toucher. */
export function QuickContact({ d }: { d: Demande }) {
  const tel = d.phone.replace(/[^\d+]/g, "");
  const wa = intlPhone(d.phone);
  return (
    <div className="rs-a-quick">
      {tel && (
        <a href={`tel:${tel}`} className="rs-a-btn rs-a-btn--icon" aria-label={`Appeler ${d.name}`} title="Appeler">
          <PhoneIcon />
        </a>
      )}
      {wa && (
        <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="rs-a-btn rs-a-btn--icon rs-a-btn--wa" aria-label={`Écrire à ${d.name} sur WhatsApp`} title="WhatsApp">
          <ChatIcon />
        </a>
      )}
    </div>
  );
}

/** Le créneau d'une demande : le rendez-vous fixé, sinon le souhait du client. */
export function slotOf(d: Demande, now: number) {
  const today = parisDay(now);
  if (d.appointment) {
    return {
      key: "Rendez-vous",
      main: relativeDay(d.appointment.date, today),
      sub: d.appointment.time ? timeLabel(d.appointment.time) : "heure à fixer",
      today: d.appointment.date === today,
    };
  }
  return {
    key: "Souhaité",
    main: isDay(d.wantedDate) ? relativeDay(d.wantedDate, today) : "Dès que possible",
    sub: isDay(d.wantedDate) ? dayShort(d.wantedDate) : "sans date",
    today: false,
  };
}

function insuranceLabel(d: Demande): string {
  const state = insuranceOf(d);
  if (state) return INSURANCE_STEPS[state].label;
  return d.insured === "oui" ? "Assuré" : d.insured === "non" ? "Non assuré" : "Ne sait pas";
}

/**
 * Un dossier, lu comme un billet : la plaque et l'état, le client et ses
 * contacts, le trajet de la demande, les chiffres, puis la décision. Une
 * demande sans réponse depuis plus de deux heures s'allume en rouge.
 */
export function DemandeCard({ row, retour, now, open = true }: { row: OverviewRow; retour: string; now: number; open?: boolean }) {
  const d = row.demande;
  const s = STATUS[d.status];
  const late = isForgotten(d, now);
  const when = slotOf(d, now);
  const pts = pointsValue(row);

  return (
    <article className="rs-a-card rs-a-dcard" data-late={late || undefined}>
      <div className="rs-a-dtop rs-rv">
        <Plate value={d.plate} />
        <span className="rs-a-age" data-late={late || undefined}>
          {late ? `Sans réponse depuis ${waited(d.createdAt, now)}` : `reçue ${ago(d.createdAt, now)}`}
        </span>
        <State status={d.status} />
      </div>

      <div className="rs-a-dwho">
        <div className="min-w-0">
          {/* Dans son dossier, le nom est déjà le titre de la page. */}
          {open && <h3 className="rs-a-name">{d.name}</h3>}
          <p className="rs-a-contact">
            <span className="tnum">{d.phone}</span>
            {d.email && <a href={`mailto:${d.email}`}>{d.email}</a>}
            {d.city && <span>{d.city}</span>}
          </p>
        </div>
        <QuickContact d={d} />
      </div>

      <div className="rs-a-trip rs-rv">
        <div className="rs-a-leg">
          <span className="rs-a-legkey">Reçue</span>
          <span className="rs-a-legval">{dayShort(parisDay(new Date(d.createdAt)))}</span>
        </div>
        <div className="rs-a-route">
          <span className="rs-a-car">{d.vehicle}</span>
          {d.status !== "annulee" && (
            <span aria-hidden="true" className="rs-a-road">
              <span className="rs-a-roadcar" style={{ "--at": `${s.at}%` } as CSSProperties}>
                <IconCar className="h-[13px] w-[13px]" />
              </span>
            </span>
          )}
          <span className="rs-a-service">{d.serviceLabel}</span>
        </div>
        <div className="rs-a-leg rs-a-legend" data-today={when.today || undefined}>
          <span className="rs-a-legkey">{when.key}</span>
          <span className="rs-a-legval">{when.main}</span>
          <span className="rs-a-legsub">{when.sub}</span>
        </div>
      </div>

      <dl className="rs-a-figures">
        <div>
          <dt>Parrainage</dt>
          <dd>{pts.head}</dd>
          <dd className="rs-a-figsub">{pts.sub}</dd>
        </div>
        <div>
          <dt>Assurance</dt>
          <dd>{insuranceLabel(d)}</dd>
          {(d.insurance?.insurer ?? d.insurer) && <dd className="rs-a-figsub">{d.insurance?.insurer ?? d.insurer}</dd>}
        </div>
        <div>
          <dt>Bonus</dt>
          <dd>{d.payout.paidAt ? "Versé" : d.payout.mode ? "Mode choisi" : "Non choisi"}</dd>
          {d.payout.mode && <dd className="rs-a-figsub">{payoutLabel(d.payout.mode)}</dd>}
        </div>
      </dl>

      <div className="rs-a-bar">
        {open ? <Link href={dossierHref(d)} className="rs-a-open">Ouvrir le dossier ↗</Link> : <span />}
        <div className="rs-a-decide">
          {(d.status === "recue" || d.status === "confirmee") && (
            <Pop label="Annuler" tone="rs-a-btn--danger-soft">
              <p>Annuler cette demande ? Le client est prévenu par e-mail.</p>
              <ActionButton d={d} retour={retour} action="annulee" tone="rs-a-btn--danger">
                Confirmer l&apos;annulation
              </ActionButton>
            </Pop>
          )}
          {d.status === "confirmee" && (
            <Pop label="Déplacer" tone="rs-a-btn--ghost">
              <PlanForm d={d} retour={retour} now={now} label="Enregistrer le nouveau créneau" reschedule />
            </Pop>
          )}
          {d.status === "recue" && (
            <ActionButton d={d} retour={retour} action="realisee" tone="rs-a-btn--ghost">
              Intervention faite
            </ActionButton>
          )}
          {(d.status === "recue" || d.status === "annulee") && (
            <Pop label={d.status === "annulee" ? "Reprendre" : "Confirmer le rendez-vous"} tone="rs-a-btn--main">
              <PlanForm d={d} retour={retour} now={now} label="Confirmer et prévenir le client" />
            </Pop>
          )}
          {d.status === "confirmee" && (
            <ActionButton d={d} retour={retour} action="realisee" tone="rs-a-btn--done">
              Intervention faite
            </ActionButton>
          )}
          {row.state === "a-valider" && (
            <form action={creditAction}>
              <Hidden owner={d.owner} id={d.id} retour={retour} />
              <SubmitButton pendingLabel="Un instant…" className="rs-a-btn rs-a-btn--main w-full">
                Ajouter {loyalty.pointsPerClient} points
              </SubmitButton>
            </form>
          )}
          {d.status === "realisee" && !d.payout.paidAt && (
            <ActionButton d={d} retour={retour} action="bonus-verse" tone="rs-a-btn--done">
              Bonus versé
            </ActionButton>
          )}
        </div>
      </div>
    </article>
  );
}

export function RewardCard({ row, retour }: { row: RewardRow; retour: string }) {
  const r = row.reward;
  return (
    <article className="rs-a-card rs-a-reward">
      <div className="rs-a-rmain">
        <p className="font-semibold text-[var(--color-fg-strong)]">{row.name ?? "Client"}</p>
        <p className="rs-a-rsub">{modeLabel(r.mode)}</p>
        {r.detail && <p className="rs-a-rsub font-semibold text-[var(--color-fg-strong)]">{r.detail}</p>}
        {r.mode === "virement" && !r.paidAt && <RibReveal owner={row.owner} last4={r.ribLast4} />}
        <p className="rs-a-rsub">{r.paidAt ? `Remis le ${day(r.paidAt)}` : `Demandé le ${day(r.at)}`}</p>
        {row.email && <p className="rs-a-rsub break-all">{row.email}</p>}
      </div>
      <p className="rs-a-ramount tnum">{loyaltyEuros(r.points)}</p>
      {!r.paidAt && (
        <form action={rewardPaidAction} className="rs-a-rbar">
          <Hidden owner={row.owner} id={r.id} retour={retour} />
          <SubmitButton pendingLabel="Un instant…" className="rs-a-btn rs-a-btn--main w-full">
            J&apos;ai remis les {loyaltyEuros(r.points)}
          </SubmitButton>
        </form>
      )}
    </article>
  );
}

/* ── Le dossier ─────────────────────────────────────────────────────────── */

function AppointmentPanel({ d, retour, now }: { d: Demande; retour: string; now: number }) {
  const today = parisDay(now);
  const a = d.appointment;
  const open = d.status !== "realisee";
  return (
    <section className="rs-a-card rs-a-pad" id="rendez-vous">
      <div className="rs-a-shead">
        <h2 className="rs-a-stitle">Rendez-vous</h2>
        {a && <Pill tone={a.date === today ? "go" : undefined}>{relativeDay(a.date, today)}</Pill>}
      </div>
      {a ? (
        <p className="rs-a-big">
          <span className="first-letter:uppercase">{dayLabel(a.date)}</span>
          <b>{a.time ? timeLabel(a.time) : "Heure à fixer"}</b>
        </p>
      ) : (
        <p className="rs-a-hint">Aucun jour fixé.{d.wantedDate ? ` Souhait du client : ${dayLabel(d.wantedDate)}.` : ""}</p>
      )}
      {open && (
        <div className="mt-3">
          <PlanForm
            d={d}
            retour={retour}
            now={now}
            reschedule={d.status === "confirmee"}
            label={d.status === "confirmee" ? (a ? "Déplacer le rendez-vous" : "Fixer le jour") : "Confirmer et prévenir le client"}
          />
        </div>
      )}
    </section>
  );
}

function InsurancePanel({ d, retour, now }: { d: Demande; retour: string; now: number }) {
  const file = d.insurance;
  const state = insuranceOf(d) ?? "a-declarer";
  const steps = INSURANCE_ORDER.filter((s) => s !== "refus");
  const at = state === "refus" ? -1 : steps.indexOf(state);
  const form = (
    <form action={insuranceAction} className="rs-a-form">
      <Hidden owner={d.owner} id={d.id} retour={retour} />
      <label className="rs-a-field">
        <span>Étape</span>
        <select name="etat" defaultValue={state} className="rs-a-input">
          {INSURANCE_ORDER.map((s) => (
            <option key={s} value={s}>{INSURANCE_STEPS[s].label}</option>
          ))}
        </select>
      </label>
      <div className="rs-a-row2">
        <label className="rs-a-field">
          <span>Assureur</span>
          <input name="assureur" maxLength={60} defaultValue={file?.insurer ?? d.insurer ?? ""} className="rs-a-input" />
        </label>
        <label className="rs-a-field">
          <span>N° de sinistre</span>
          <input name="sinistre" maxLength={40} defaultValue={file?.claimNumber ?? ""} className="rs-a-input tnum" />
        </label>
      </div>
      <label className="rs-a-field">
        <span>Franchise annoncée (€)</span>
        <input name="franchise" inputMode="decimal" defaultValue={file?.franchise ?? ""} className="rs-a-input tnum" />
      </label>
      <label className="rs-a-field">
        <span>Note</span>
        <textarea name="note" rows={2} maxLength={500} defaultValue={file?.note ?? ""} className="rs-a-input" />
      </label>
      <SubmitButton pendingLabel="Un instant…" className="rs-a-btn rs-a-btn--main w-full">
        Enregistrer
      </SubmitButton>
    </form>
  );
  const involved = d.insured === "oui" || file;
  return (
    <section className="rs-a-card rs-a-pad" id="assurance">
      <div className="rs-a-shead">
        <h2 className="rs-a-stitle">Assurance</h2>
        {involved && <Pill tone={INSURANCE_STEPS[state].tone}>{INSURANCE_STEPS[state].label}</Pill>}
      </div>
      {involved ? (
        <>
          <ol className="rs-a-steps" aria-label="Étapes de la prise en charge">
            {steps.map((s, i) => (
              <li key={s} data-done={i <= at || undefined} aria-current={s === state ? "step" : undefined}>
                {INSURANCE_STEPS[s].label}
              </li>
            ))}
          </ol>
          {needsNudge(d, now) && <p className="rs-a-warn">Sans nouvelle depuis plus d&apos;une semaine : à relancer.</p>}
          <div className="mt-3">{form}</div>
        </>
      ) : (
        <details className="rs-a-more">
          <summary>Le client ne s&apos;est pas dit assuré. Ouvrir un dossier quand même</summary>
          <div className="mt-3">{form}</div>
        </details>
      )}
    </section>
  );
}

/**
 * Le vitrage de l'intervention (ADR-112) : commandé où, quelle référence,
 * livré quand. Une réparation d'impact n'en demande pas : le suivi reste
 * replié, à ouvrir si la réparation devient un remplacement.
 */
function PartPanel({ d, retour, now }: { d: Demande; retour: string; now: number }) {
  const file = d.part;
  const state = partOf(d) ?? "a-commander";
  const at = PART_ORDER.indexOf(state);
  const alert = partAlert(d, now);
  const listId = `rs-a-fournisseurs-${d.id}`;
  const form = (
    <form action={partAction} className="rs-a-form">
      <Hidden owner={d.owner} id={d.id} retour={retour} />
      <label className="rs-a-field">
        <span>Étape</span>
        <select name="etat" defaultValue={state} className="rs-a-input">
          {PART_ORDER.map((s) => (
            <option key={s} value={s}>{PART_STEPS[s].label}</option>
          ))}
        </select>
      </label>
      <div className="rs-a-row2">
        <label className="rs-a-field">
          <span>Fournisseur</span>
          <input name="fournisseur" maxLength={60} list={listId} defaultValue={file?.supplier ?? ""} className="rs-a-input" />
          <datalist id={listId}>
            {supplierNames.map((name) => <option key={name} value={name} />)}
          </datalist>
        </label>
        <label className="rs-a-field">
          <span>Référence ou n° de commande</span>
          <input name="reference" maxLength={60} defaultValue={file?.reference ?? ""} className="rs-a-input tnum" />
        </label>
      </div>
      <label className="rs-a-field">
        <span>Livraison prévue</span>
        <input type="date" name="livraison" defaultValue={file?.expected ?? ""} className="rs-a-input tnum" />
      </label>
      <label className="rs-a-field">
        <span>Note</span>
        <textarea name="note" rows={2} maxLength={500} defaultValue={file?.note ?? ""} className="rs-a-input" />
      </label>
      <SubmitButton pendingLabel="Un instant…" className="rs-a-btn rs-a-btn--main w-full">
        Enregistrer
      </SubmitButton>
    </form>
  );
  const involved = Boolean(file) || (needsPart(d) && d.status !== "annulee");
  return (
    <section className="rs-a-card rs-a-pad" id="piece">
      <div className="rs-a-shead">
        <h2 className="rs-a-stitle">Pièce</h2>
        {involved && <Pill tone={PART_STEPS[state].tone}>{PART_STEPS[state].label}</Pill>}
      </div>
      {involved ? (
        <>
          <ol className="rs-a-steps" aria-label="Étapes de la pièce">
            {PART_ORDER.map((s, i) => (
              <li key={s} data-done={i <= at || undefined} aria-current={s === state ? "step" : undefined}>
                {PART_STEPS[s].label}
              </li>
            ))}
          </ol>
          {alert && <p className={alert.tone === "alert" ? "rs-a-warn" : "rs-a-hint"}>{alert.text}.</p>}
          {file?.expected && state === "commandee" && !alert && (
            <p className="rs-a-hint">Livraison prévue : {dayLabel(file.expected)}.</p>
          )}
          <div className="mt-3">{form}</div>
        </>
      ) : (
        <details className="rs-a-more">
          <summary>Une réparation n&apos;a pas besoin de pièce. Ouvrir un suivi quand même</summary>
          <div className="mt-3">{form}</div>
        </details>
      )}
    </section>
  );
}

function History({ d, now }: { d: Demande; now: number }) {
  const events = [
    ...d.history.map((h) => ({ at: h.at, text: STATUS[h.status].label })),
    ...(d.insurance?.history ?? []).map((h) => ({ at: h.at, text: h.state === "relance" ? "Assurance relancée" : `Assurance : ${INSURANCE_STEPS[h.state].label}` })),
    ...(d.part?.history ?? []).map((h) => ({ at: h.at, text: `Pièce : ${PART_STEPS[h.state].label}` })),
    ...(d.appointment ? [{ at: d.appointment.setAt, text: "Rendez-vous fixé" }] : []),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <section className="rs-a-card rs-a-pad">
      <h2 className="rs-a-stitle">Historique</h2>
      <ol className="rs-a-hist">
        {events.map((e, i) => (
          <li key={`${e.at}-${i}`}>
            <b>{e.text}</b>
            <span>{day(e.at)} · {ago(e.at, now)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function DossierView({ row, retour, now, reception }: { row?: OverviewRow; retour: string; now: number; reception?: ReceptionView }) {
  if (!row) {
    return (
      <>
        <Link href={`${HOME}/demandes`} className="rs-a-back">← Demandes</Link>
        <Empty title="Dossier introuvable" text="Cette demande n'existe plus." />
      </>
    );
  }
  const d = row.demande;
  const facts: [string, string | undefined][] = [
    ["Adresse", d.address],
    ["Ville", d.city],
    ["Téléphone", d.phone],
    ["E-mail", d.email],
    ["Véhicule", d.vehicle],
    ["Vitrage", d.glazing],
    ["Dégât", d.damage],
    ["Reçue le", day(d.createdAt)],
    ["Versement du bonus", d.payout.mode ? (payoutLabel(d.payout.mode) ?? undefined) : "Non choisi"],
    ["Carte cadeau souhaitée", reception?.mode === "cheque-cadeau" ? reception.carte : undefined],
    ["Objet souhaité", reception?.mode === "objet" ? reception.objet : undefined],
    ["Bonus versé le", d.payout.paidAt ? day(d.payout.paidAt) : undefined],
  ];
  return (
    <>
      <Link href={`${HOME}/demandes`} className="rs-a-back">← Demandes</Link>
      <Head kicker="Dossier" title={d.name} aside={<State status={d.status} />} />
      <div className="rs-a-columns mt-6">
        <div className="rs-a-sidecol">
          <DemandeCard row={row} retour={retour} now={now} open={false} />
          <MessagesPanel d={d} now={now} />
        </div>
        <div className="rs-a-sidecol">
          <AppointmentPanel d={d} retour={retour} now={now} />
          <PartPanel d={d} retour={retour} now={now} />
          <InsurancePanel d={d} retour={retour} now={now} />
          <section className="rs-a-card rs-a-facts">
            <h2 className="rs-a-stitle">Le détail</h2>
            <dl>
              {facts.filter(([, value]) => value).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {reception?.mode === "virement" && <RibReveal owner={d.owner} last4={reception.ribLast4} />}
          </section>
          <History d={d} now={now} />
        </div>
      </div>
    </>
  );
}

/* ── Les parrains ───────────────────────────────────────────────────────── */

export function ParrainsView({ parrains, now }: { parrains: ParrainRow[]; now: number }) {
  const rows = parrains
    .map((p) => ({ ...p, state: loyaltyState(p.credits, p.rewards, now), validated: p.credits.filter((c) => !isManualCredit(c)).length }))
    .sort((a, b) => b.validated - a.validated || b.state.balance - a.state.balance || a.name.localeCompare(b.name));
  return (
    <>
      <Head
        kicker="Fidélité"
        title="Parrains"
        summary={`1 parrainage = ${loyalty.pointsPerClient} points = ${loyaltyEuros(loyalty.pointsPerClient)}. Points valables ${loyalty.validityMonths} mois après le dernier parrainage validé.`}
      />
      <SubNav tabs={FIDELITE_TABS} current="parrains" />
      {rows.length === 0 ? (
        <Empty title="Aucun parrain pour le moment" text="Un client apparaît ici dès qu'il crée son code de parrainage." />
      ) : (
        <div className="rs-a-table rs-a-table--parrains">
          <div className="rs-a-thead" aria-hidden="true">
            <span>Parrain</span>
            <span>Parrainages</span>
            <span>Valables jusqu&apos;au</span>
            <span className="text-right">Solde</span>
          </div>
          <ul>
            {rows.map((p, i) => (
              <li key={p.owner}>
                <Link href={`${HOME}/carte?c=${encodeURIComponent(p.card)}`} className="rs-a-row">
                  <span className="rs-a-pwho">
                    <span className="rs-a-avatar" data-rank={i < 3 && p.validated > 0 ? i + 1 : undefined} aria-hidden="true">{p.name.charAt(0).toUpperCase()}</span>
                    <b>{p.name}</b>
                  </span>
                  <span className="rs-a-pcount tnum">{plural(p.validated, "validé", "validés")}</span>
                  <span className="rs-a-puntil">{p.state.expiresAt ? day(p.state.expiresAt) : "Aucun point en cours"}</span>
                  <span className="rs-a-pbal tnum">
                    {p.state.balance} pts
                    <small>{loyaltyEuros(p.state.balance)}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

/* ── Les remises ────────────────────────────────────────────────────────── */

export function RemisesView({ rewards, retour }: { rewards: RewardRow[]; retour: string }) {
  const waiting = rewards.filter((r) => !r.reward.paidAt);
  const done = rewards.filter((r) => r.reward.paidAt);
  const owed = waiting.reduce((sum, r) => sum + r.reward.points, 0);
  return (
    <>
      <Head
        kicker="Fidélité"
        title="Remises"
        summary={waiting.length ? <strong>{loyaltyEuros(owed)} à remettre</strong> : "Rien à remettre pour le moment."}
      />
      <SubNav tabs={FIDELITE_TABS} current="remises" />
      <div className="rs-a-columns">
        <section className="rs-a-section">
          <SectionHead title="À remettre" count={waiting.length} />
          {waiting.length === 0 ? (
            <Empty title="Aucune demande en attente" text="Les euros demandés par les parrains depuis leur carte arrivent ici." />
          ) : (
            <div className="rs-a-stack">
              {waiting.map((r) => <RewardCard key={r.reward.id} row={r} retour={retour} />)}
            </div>
          )}
        </section>
        <section className="rs-a-section">
          <SectionHead title="Déjà remis" count={done.length} />
          {done.length === 0 ? (
            <Empty title="Aucune remise pour le moment" text="L'historique se remplit au fil des remises." />
          ) : (
            <div className="rs-a-stack">
              {done.map((r) => <RewardCard key={r.reward.id} row={r} retour={retour} />)}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

/* ── Le scanner ─────────────────────────────────────────────────────────── */

const STEPS = [
  "Un client envoie son lien de parrainage. Le proche fait sa demande avec ce lien, ou indique le code ou l'e-mail du parrain.",
  `Vous touchez « Intervention faite » : ${earned} s'ajoutent tout seuls au parrain. Une réparation d'impact ne rapporte rien.`,
  "Une intervention sans parrain ? Rattachements, puis Rattacher : choisissez la personne, puis le titulaire du compte qui l'a recommandée.",
  "Le parrain demande ses euros depuis sa carte. Ils arrivent dans Remises : vous les remettez, puis vous le confirmez.",
];

export function ScannerView() {
  return (
    <>
      <Head kicker="Fidélité" title="Scanner" summary="Avec la caméra, ou en déposant la capture envoyée par le client." />
      <SubNav tabs={FIDELITE_TABS} current="scanner" />
      <div className="rs-a-columns">
        <section className="rs-a-card rs-a-pad">
          <CardScanner />
        </section>
        <section className="rs-a-card rs-a-pad">
          <h2 className="rs-a-stitle">Comment fonctionnent les points</h2>
          <ol className="mt-3 space-y-3">
            {STEPS.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span aria-hidden="true" className="rs-a-avatar rs-a-avatar--small tnum">{i + 1}</span>
                <span className="leading-[1.45]">{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[0.9375rem] leading-snug text-[var(--color-muted)]">
            « Bonus versé » concerne seulement le bonus « jusqu&apos;à [montant à remplir] » du client : il ne change jamais les points.
            Un geste ou une correction se fait depuis la carte du client : Fidélité, puis Points.
          </p>
        </section>
      </div>
    </>
  );
}

/* ── La carte d'un client ───────────────────────────────────────────────── */

export function CarteView({
  card,
  holder,
  credits,
  rewards,
  pending,
  retour,
  now,
}: {
  card: string;
  holder: string;
  credits: LoyaltyCredit[];
  rewards: RewardRow[];
  pending: PendingCredit[];
  retour: string;
  now: number;
}) {
  const plain: LoyaltyReward[] = rewards.map((r) => r.reward);
  const { balance, expiresAt } = loyaltyState(credits, plain, now);
  const waiting = rewards.filter((r) => !r.reward.paidAt);
  const validated = credits.filter((c) => !isManualCredit(c)).length;
  /* Un mouvement s'annule tant que le solde, sans lui, ne passe pas sous zéro. */
  const undoable = (c: LoyaltyCredit) => loyaltyBalance(credits.filter((x) => x.key !== c.key), plain, now) >= 0;
  const journal = [
    ...credits.map((c) => ({
      key: c.key,
      at: c.at,
      title: isManualCredit(c) ? (c.reason ?? "Ajustement") : c.filleulName,
      kind: isManualCredit(c) ? (creditPoints(c) > 0 ? "Ajout à la main" : "Retrait à la main") : "Parrainage validé",
      delta: creditPoints(c),
      credit: c as LoyaltyCredit | null,
    })),
    ...plain.map((r) => ({
      key: r.id,
      at: r.at,
      title: modeLabel(r.mode),
      kind: r.paidAt ? "Euros remis" : "Euros demandés",
      delta: -r.points,
      credit: null,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <div className="rs-a-cockpit">
      <div>
        <Link href={`${HOME}/points`} className="rs-a-back">← Points</Link>
        <Head kicker="Carte de fidélité" title={holder} />
      </div>

      <div className="rs-a-instruments rs-a-instruments--three">
        <Instrument label="Solde" value={balance} suffix=" pts" sub={`soit ${loyaltyEuros(balance)}`} tone={balance > 0 ? "hot" : undefined} />
        <Instrument label="Parrainages" value={validated} sub={validated === 1 ? "validé" : "validés"} />
        <div className="rs-a-inst">
          <span className="rs-a-ilabel">Valables jusqu&apos;au</span>
          <span className="rs-a-ivalue rs-a-ivalue--text">
            {expiresAt ? new Date(expiresAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: PARIS }) : "—"}
          </span>
          <span className="rs-a-isub">{expiresAt ? new Date(expiresAt).getFullYear() : "aucun point en cours"}</span>
        </div>
      </div>

      <div className="rs-a-columns">
        <div className="rs-a-sidecol">
          <section className="rs-a-card rs-a-pad" id="ajuster">
            <h2 className="rs-a-stitle">Ajouter ou retirer des points</h2>
            <p className="rs-a-hint">Un geste, un parrainage reçu par téléphone, une erreur à corriger : le motif reste dans le journal.</p>
            <PointsAdjust card={card} retour={retour} balance={balance} eurosPerPoint={loyalty.eurosPerPoint} />
          </section>

          <section className="rs-a-section">
            <SectionHead title="Points à ajouter" count={pending.length} />
            {pending.length === 0 ? (
              <Empty title="Rien à valider" text="« Intervention faite » ajoute les points tout seul sur une demande parrainée." />
            ) : (
              <div className="rs-a-stack">
                {pending.map((p) => (
                  <article key={p.key} className="rs-a-card rs-a-pad">
                    <p className="font-semibold text-[var(--color-fg-strong)]">{p.filleulName}</p>
                    <p className="rs-a-rsub">{p.serviceLabel}, parrainage de {p.parrainName}</p>
                    <form action={creditAction} className="mt-3">
                      <Hidden owner={p.filleulOwner} id={p.demandeId} retour={retour} />
                      <SubmitButton pendingLabel="Un instant…" className="rs-a-btn rs-a-btn--main w-full">
                        Ajouter {loyalty.pointsPerClient} points à {p.parrainName}
                      </SubmitButton>
                    </form>
                  </article>
                ))}
              </div>
            )}
          </section>

        </div>

        <div className="rs-a-sidecol">
          {waiting.length > 0 && (
            <section className="rs-a-section">
              <SectionHead title="Euros à remettre" count={waiting.length} />
              <div className="rs-a-stack">
                {waiting.map((r) => <RewardCard key={r.reward.id} row={r} retour={retour} />)}
              </div>
            </section>
          )}
          <section className="rs-a-section">
            <SectionHead title="Journal des points" count={journal.length} />
            {journal.length === 0 ? (
              <Empty title="Aucun mouvement pour le moment" text="Chaque parrainage, ajout, retrait ou remise apparaît ici." />
            ) : (
              <ul className="rs-a-card rs-a-journal">
                {journal.map((j) => (
                  <li key={j.key} className="rs-a-jrow">
                    <span className="rs-a-jwhat">
                      <b>{j.title}</b>
                      <span>{j.kind} · {day(j.at)}</span>
                    </span>
                    <span className="rs-a-delta tnum" data-sign={j.delta > 0 ? "plus" : "minus"}>
                      {j.delta > 0 ? `+${j.delta}` : `−${Math.abs(j.delta)}`}
                    </span>
                    {j.credit && undoable(j.credit) && (
                      <form action={undoAction} className="rs-a-jundo">
                        <input type="hidden" name="c" value={card} />
                        <input type="hidden" name="key" value={j.credit.key} />
                        <input type="hidden" name="retour" value={retour} />
                        <button type="submit" className="rs-a-slink min-h-[44px]">Annuler</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
