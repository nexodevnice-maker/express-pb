import Link from "next/link";
import { INSURANCE_STEPS } from "@/data/admin";
import { loyalty, loyaltyEuros } from "@/data/offers";
import { payoutLabel } from "@/data/payouts";
import { COMMUNE_POINTS } from "@/data/zone-geo";
import { communeOf, insuranceOf, isForgotten, needsNudge, partAlert, stopsOn } from "@/lib/admin-insights";
import { addDays, ago, dayLabel, parisDay, parisTime, relativeDay, timeLabel } from "@/lib/admin-time";
import type { Demande, OverviewRow, RewardRow } from "@/lib/suivi-store";
import { dossierHref, HOME, Plate, plural } from "./admin-shared";
import { ActionButton, DemandeCard, Empty, Head, Hidden, Instrument, Pill, RewardCard, SectionHead } from "./AdminViews";
import { creditAction } from "./actions";
import { QuickMessage } from "./MessagesPanel";
import { PartQuick } from "./PartViews";
import { Tour } from "./PlanningView";
import { SubmitButton } from "@/components/SubmitButton";
import { ZoneRadar, type Pin } from "./ZoneRadar";

const RANK: Record<Pin["tone"], number> = { plan: 0, wait: 1, late: 2 };

/**
 * Le cockpit (ADR-079, refait par ADR-104) : en un regard, ce qui attend une
 * décision, la tournée du jour, la zone, l'assurance et la fidélité. Tout ce qui
 * demande un geste se fait d'ici, sans ouvrir une autre page.
 */
export function CockpitView({ rows, rewards, now }: { rows: OverviewRow[]; rewards: RewardRow[]; now: number }) {
  const today = parisDay(now);
  const tomorrow = addDays(today, 1);
  const clock = parisTime(now);

  const toConfirm = rows
    .filter((r) => r.demande.status === "recue")
    .sort((a, b) => a.demande.createdAt.localeCompare(b.demande.createdAt));
  const forgotten = toConfirm.filter((r) => isForgotten(r.demande, now));
  const todayStops = stopsOn(rows, today);
  const upcoming = todayStops.filter((r) => r.demande.status === "confirmee");
  const next = upcoming.find((r) => (r.demande.appointment?.time ?? "99:99") >= clock) ?? upcoming[0];
  const tomorrowStops = stopsOn(rows, tomorrow).filter((r) => r.demande.status === "confirmee");
  const week = Array.from({ length: 7 }, (_, i) => stopsOn(rows, addDays(today, i))).flat().filter((r) => r.demande.status === "confirmee");
  const toDeclare = rows.filter((r) => insuranceOf(r.demande) === "a-declarer" && r.demande.status !== "recue");
  const toNudge = rows.filter((r) => needsNudge(r.demande, now));
  const toCredit = rows.filter((r) => r.state === "a-valider");
  const waiting = rewards.filter((r) => !r.reward.paidAt);
  const owed = waiting.reduce((sum, r) => sum + r.reward.points, 0);
  const bonus = rows.filter((r) => r.demande.status === "realisee" && r.demande.payout.mode && !r.demande.payout.paidAt);
  /* Les remplacements des prochains jours dont le vitrage n'est pas là (ADR-112). */
  const parts = rows
    .filter((r) => partAlert(r.demande, now))
    .sort((a, b) =>
      `${a.demande.appointment?.date}${a.demande.appointment?.time ?? "99"}`.localeCompare(
        `${b.demande.appointment?.date}${b.demande.appointment?.time ?? "99"}`,
      ),
    );
  const partsToAct = parts.filter((r) => partAlert(r.demande, now)?.tone === "alert");

  /* La carte : les interventions de la semaine et les demandes en attente, par commune. */
  const pins = new Map<string, Pin>();
  let unplaced = 0;
  const pin = (d: Demande, tone: Pin["tone"]) => {
    const commune = communeOf(d);
    if (!commune || !COMMUNE_POINTS[commune]) {
      unplaced++;
      return;
    }
    const current = pins.get(commune);
    pins.set(commune, {
      commune,
      count: (current?.count ?? 0) + 1,
      tone: current && RANK[current.tone] > RANK[tone] ? current.tone : tone,
    });
  };
  week.forEach((r) => pin(r.demande, "plan"));
  toConfirm.forEach((r) => pin(r.demande, isForgotten(r.demande, now) ? "late" : "wait"));

  const hour = Number(clock.slice(0, 2));
  const hello = hour >= 18 || hour < 5 ? "Bonsoir" : "Bonjour";
  const pending: string[] = [];
  if (forgotten.length) pending.push(plural(forgotten.length, "demande sans réponse depuis plus de 2 h", "demandes sans réponse depuis plus de 2 h"));
  else if (toConfirm.length) pending.push(plural(toConfirm.length, "demande à confirmer", "demandes à confirmer"));
  if (upcoming.length) pending.push(plural(upcoming.length, "intervention aujourd'hui", "interventions aujourd'hui"));
  if (partsToAct.length) pending.push(plural(partsToAct.length, "pièce à commander ou à vérifier", "pièces à commander ou à vérifier"));
  if (toCredit.length) pending.push(plural(toCredit.length, "parrainage à valider", "parrainages à valider"));
  if (waiting.length) pending.push(`${loyaltyEuros(owed)} à remettre`);
  const nudges = [...toNudge, ...toDeclare.filter((r) => !toNudge.includes(r))].slice(0, 5);

  return (
    <div className="rs-a-cockpit">
      <Head
        kicker={`Express Gestion · ${dayLabel(today)}`}
        title={hello}
        summary={
          pending.length
            ? pending.map((s, i) => (
                <span key={s}>
                  {i > 0 && <span aria-hidden="true"> · </span>}
                  <strong>{s}</strong>
                </span>
              ))
            : "Rien n'attend de décision. Tout est à jour."
        }
      />

      <nav className="rs-a-instruments" aria-label="Indicateurs">
        <Instrument
          href="#a-confirmer"
          label="À confirmer"
          value={toConfirm.length}
          sub={forgotten.length ? `dont ${forgotten.length} sans réponse` : toConfirm.length ? "demandes reçues" : "aucune demande"}
          tone={forgotten.length ? "alert" : toConfirm.length ? "hot" : undefined}
        />
        <Instrument
          href="#tournee"
          label="Aujourd'hui"
          value={upcoming.length}
          sub={
            next
              ? `prochaine ${next.demande.appointment?.time ? `à ${timeLabel(next.demande.appointment.time)}` : "heure à fixer"}${next.demande.city ? ` · ${next.demande.city}` : ""}`
              : todayStops.length
                ? "tournée terminée"
                : "aucune intervention"
          }
          tone={upcoming.length ? "hot" : undefined}
        />
        <Instrument href={`${HOME}/planning`} label="7 prochains jours" value={week.length} sub={week.length ? "interventions planifiées" : "rien de planifié"} />
        <Instrument
          href={`${HOME}/assurance`}
          label="Assurance"
          value={toDeclare.length + toNudge.length}
          sub={toNudge.length ? `dont ${toNudge.length} à relancer` : toDeclare.length ? "sinistres à déclarer" : "rien à suivre"}
          tone={toNudge.length ? "alert" : toDeclare.length ? "hot" : undefined}
        />
        <Instrument href="#fidelite" label="Points à valider" value={toCredit.length} sub={toCredit.length ? "parrainages faits" : "rien à valider"} tone={toCredit.length ? "hot" : undefined} />
        <Instrument
          href={`${HOME}/remises`}
          label="À remettre"
          value={owed * loyalty.eurosPerPoint}
          suffix={" €"}
          sub={waiting.length ? plural(waiting.length, "demande de remise", "demandes de remise") : "rien à remettre"}
          tone={waiting.length ? "hot" : undefined}
        />
      </nav>

      <div className="rs-a-columns">
        <div className="rs-a-sidecol">
          <section id="tournee" className="rs-a-section">
            <SectionHead title="Tournée du jour" count={todayStops.length} href={`${HOME}/planning`} link="Planning" />
            {todayStops.length === 0 ? (
              <Empty title="Aucune intervention aujourd'hui" text="Fixez un créneau depuis une demande : il prend sa place ici, dans l'ordre de passage." />
            ) : (
              <Tour stops={todayStops} now={now} day={today} retour={HOME} compact />
            )}
          </section>

          <section id="a-confirmer" className="rs-a-section">
            <SectionHead
              title="Demandes à confirmer"
              count={toConfirm.length}
              tone={forgotten.length ? "alert" : undefined}
              href={`${HOME}/demandes`}
              link="Toutes les demandes"
            />
            {toConfirm.length === 0 ? (
              <Empty title="Aucune demande en attente" text="Les nouvelles demandes apparaissent ici dès leur envoi. Sans réponse après 2 h, elles s'allument en rouge et vous recevez un e-mail." />
            ) : (
              <div className="rs-a-stack">
                {toConfirm.map((r) => <DemandeCard key={r.demande.id} row={r} retour={HOME} now={now} />)}
              </div>
            )}
          </section>
        </div>

        <div className="rs-a-sidecol">
          <section className="rs-a-card rs-a-radarcard">
            <div className="rs-a-shead">
              <h2 className="rs-a-stitle">La zone, cette semaine</h2>
              <Link href={`${HOME}/planning`} className="rs-a-slink">Planning ↗</Link>
            </div>
            <ZoneRadar pins={[...pins.values()]} unplaced={unplaced} />
          </section>

          {tomorrowStops.length > 0 && (
            <section className="rs-a-section">
              <SectionHead title="Demain : les rappels" count={tomorrowStops.length} />
              <ul className="rs-a-card rs-a-moves">
                {tomorrowStops.map((r) => (
                  <li key={r.demande.id} className="rs-a-move rs-a-move--stack">
                    <Link href={dossierHref(r.demande)} className="rs-a-mwhat">
                      <b>
                        {r.demande.appointment?.time ? `${timeLabel(r.demande.appointment.time)} · ` : ""}
                        {r.demande.name}
                      </b>
                      <span>{[r.demande.serviceLabel, r.demande.city].filter(Boolean).join(" · ")}</span>
                    </Link>
                    <QuickMessage d={r.demande} id="rappel" now={now} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {parts.length > 0 && (
            <section className="rs-a-section" id="pieces">
              <SectionHead
                title="Pièces à suivre"
                count={parts.length}
                tone={partsToAct.length ? "alert" : undefined}
                href={`${HOME}/planning`}
                link="Planning"
              />
              <ul className="rs-a-card rs-a-moves">
                {parts.map((r) => {
                  const a = r.demande.appointment;
                  const when = a ? `${relativeDay(a.date, today)}${a.time ? ` à ${timeLabel(a.time)}` : ""}` : "";
                  return (
                    <li key={r.demande.id} className="rs-a-move rs-a-move--stack">
                      <Link href={`${dossierHref(r.demande)}#piece`} className="rs-a-mwhat">
                        <b>{r.demande.name}</b>
                        <span>{[when, r.demande.vehicle, r.demande.part?.supplier].filter(Boolean).join(" · ")}</span>
                      </Link>
                      <PartQuick d={r.demande} now={now} retour={HOME} />
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section className="rs-a-section" id="assurance">
            <SectionHead title="Assurance à suivre" count={toDeclare.length + toNudge.length} href={`${HOME}/assurance`} link="Tableau" />
            {nudges.length === 0 ? (
              <Empty title="Rien à suivre" text="Les dossiers assurés à déclarer, et ceux sans nouvelle depuis une semaine, arrivent ici." />
            ) : (
              <ul className="rs-a-card rs-a-moves">
                {nudges.map((r) => {
                  const state = insuranceOf(r.demande) ?? "a-declarer";
                  const nudge = needsNudge(r.demande, now);
                  return (
                    <li key={r.demande.id} className="rs-a-move rs-a-move--plain">
                      <Link href={`${dossierHref(r.demande)}#assurance`} className="rs-a-mwhat">
                        <b>{r.demande.name}</b>
                        <span>
                          {r.demande.insurance?.insurer ?? r.demande.insurer ?? "Assureur à préciser"} · {nudge ? `sans nouvelle ${ago(r.demande.insurance?.updatedAt ?? r.demande.createdAt, now)}` : INSURANCE_STEPS[state].label}
                        </span>
                      </Link>
                      <Pill tone={nudge ? "alert" : INSURANCE_STEPS[state].tone}>{nudge ? "À relancer" : INSURANCE_STEPS[state].label}</Pill>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="rs-a-section" id="fidelite">
            <SectionHead title="Fidélité" count={toCredit.length + waiting.length + bonus.length} href={`${HOME}/points`} link="Points" />
            {toCredit.length + waiting.length + bonus.length === 0 ? (
              <Empty title="Rien en attente" text="« Intervention faite » ajoute les points d'un parrainage. Les euros demandés par les parrains arrivent ici." />
            ) : (
              <div className="rs-a-stack">
                {toCredit.map((r) => (
                  <article key={r.demande.id} className="rs-a-card rs-a-mini">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--color-fg-strong)]">{r.demande.name}</p>
                      <p className="rs-a-rsub">Parrain : {r.parrainName}</p>
                    </div>
                    <form action={creditAction}>
                      <Hidden owner={r.demande.owner} id={r.demande.id} retour={HOME} />
                      <SubmitButton pendingLabel="…" className="rs-a-btn rs-a-btn--tint rs-a-btn--small">
                        +{loyalty.pointsPerClient} points
                      </SubmitButton>
                    </form>
                  </article>
                ))}
                {waiting.map((r) => <RewardCard key={r.reward.id} row={r} retour={HOME} />)}
                {bonus.map((r) => (
                  <article key={r.demande.id} className="rs-a-card rs-a-mini">
                    <div className="min-w-0">
                      <Plate value={r.demande.plate} />
                      <Link href={dossierHref(r.demande)} className="mt-1 block font-semibold text-[var(--color-fg-strong)]">{r.demande.name}</Link>
                      <p className="rs-a-rsub">Bonus à verser{r.demande.payout.mode ? ` · ${payoutLabel(r.demande.payout.mode)}` : ""}</p>
                    </div>
                    <ActionButton d={r.demande} retour={HOME} action="bonus-verse" tone="rs-a-btn--done rs-a-btn--small">
                      Versé
                    </ActionButton>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
