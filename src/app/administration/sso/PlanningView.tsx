import Link from "next/link";
import { Fragment } from "react";
import { routeLink, tourLink } from "@/data/admin-messages";
import { isForgotten, stopsOn, toPlan } from "@/lib/admin-insights";
import { addDays, dayParts, isDay, parisDay, parisTime, relativeDay, timeLabel, waited, dayShort } from "@/lib/admin-time";
import type { OverviewRow } from "@/lib/suivi-store";
import { dossierHref, HOME, Plate, plural, State } from "./admin-shared";
import { ActionButton, Empty, Head, Pill, PlanForm, Pop, QuickContact, RouteIcon, SectionHead } from "./AdminViews";
import { QuickMessage } from "./MessagesPanel";
import { PartQuick } from "./PartViews";

const addressOf = (r: OverviewRow) => [r.demande.address, r.demande.city].filter(Boolean).join(", ");

/** Un arrêt de la tournée : qui, quoi, où, et les gestes du moment. */
function Stop({ row, now, day, retour, compact }: { row: OverviewRow; now: number; day: string; retour: string; compact?: boolean }) {
  const d = row.demande;
  const today = parisDay(now);
  const where = addressOf(row);
  const open = d.status === "confirmee";
  return (
    <div className="rs-a-stop">
      <div className="rs-a-stophead">
        <Link href={dossierHref(d)} className="rs-a-stopname">{d.name}</Link>
        <State status={d.status} />
      </div>
      <p className="rs-a-stopwhat">
        {d.serviceLabel} · {d.vehicle}
      </p>
      {where && <p className="rs-a-stopwhere">{where}</p>}
      {/* La pièce manquante, signalée là où l'on prépare la tournée (ADR-112). */}
      {open && <PartQuick d={d} now={now} retour={retour} />}
      <div className="rs-a-stopactions">
        {where && (
          <a href={routeLink(where)} target="_blank" rel="noopener noreferrer" className="rs-a-btn rs-a-btn--ghost rs-a-btn--small">
            <RouteIcon /> Itinéraire
          </a>
        )}
        <QuickContact d={d} />
        {open && day <= today && (
          <ActionButton d={d} retour={retour} action="realisee" tone="rs-a-btn--done rs-a-btn--small">
            Faite
          </ActionButton>
        )}
      </div>
      {open && day === today && <QuickMessage d={d} id="route" now={now} />}
      {open && day === addDays(today, 1) && <QuickMessage d={d} id="rappel" now={now} />}
      {open && !compact && (
        <div className="rs-a-decide rs-a-decide--start">
          <Pop label="Déplacer" tone="rs-a-btn--ghost rs-a-btn--small">
            <PlanForm d={d} retour={retour} now={now} label="Enregistrer le nouveau créneau" reschedule />
          </Pop>
        </div>
      )}
    </div>
  );
}

/**
 * La tournée d'un jour, dans l'ordre de passage, avec la ligne « maintenant »
 * le jour même : ce qui est derrière, ce qui vient.
 */
export function Tour({ stops, now, day, retour, compact = false }: { stops: OverviewRow[]; now: number; day: string; retour: string; compact?: boolean }) {
  const today = parisDay(now);
  const clock = parisTime(now);
  let nowAt = -1;
  if (day === today) {
    nowAt = stops.findIndex((s) => (s.demande.appointment?.time ?? "99:99") > clock);
    if (nowAt === -1) nowAt = stops.length;
  }
  const marker = (
    <li className="rs-a-tlnow">
      <span className="tnum">{timeLabel(clock)}</span>
      <span className="sr-only">: maintenant</span>
    </li>
  );
  return (
    <ol className="rs-a-tl">
      {stops.map((r, i) => {
        const a = r.demande.appointment;
        return (
          <Fragment key={r.demande.id}>
            {i === nowAt && marker}
            <li className="rs-a-tlitem" data-done={r.demande.status === "realisee" || undefined} data-past={(nowAt !== -1 && i < nowAt) || undefined}>
              <span className="rs-a-tltime tnum">{a?.time ? timeLabel(a.time) : "À fixer"}</span>
              <span className="rs-a-tlnode" aria-hidden="true" />
              <Stop row={r} now={now} day={day} retour={retour} compact={compact} />
            </li>
          </Fragment>
        );
      })}
      {nowAt === stops.length && stops.length > 0 && marker}
    </ol>
  );
}

/** Une demande sans jour fixé : la planifier d'un geste. */
function ToPlan({ row, now, day, retour }: { row: OverviewRow; now: number; day: string; retour: string }) {
  const d = row.demande;
  const late = isForgotten(d, now);
  return (
    <article className="rs-a-card rs-a-plan" data-late={late || undefined}>
      <div className="rs-a-plantop">
        <Plate value={d.plate} />
        {late ? (
          <Pill tone="alert">Sans réponse depuis {waited(d.createdAt, now)}</Pill>
        ) : d.status === "confirmee" ? (
          <Pill tone="wait">Confirmée, jour à fixer</Pill>
        ) : (
          <State status={d.status} />
        )}
      </div>
      <Link href={dossierHref(d)} className="rs-a-stopname">{d.name}</Link>
      <p className="rs-a-stopwhat">
        {d.serviceLabel} · {d.vehicle}
        {d.city ? ` · ${d.city}` : ""}
      </p>
      <p className="rs-a-rsub">Souhait : {isDay(d.wantedDate) ? relativeDay(d.wantedDate, parisDay(now)) : "dès que possible"}</p>
      <div className="rs-a-decide rs-a-decide--start">
        <QuickContact d={d} />
        <Pop label={d.status === "recue" ? "Confirmer un créneau" : "Fixer le jour"} tone="rs-a-btn--tint rs-a-btn--small">
          <PlanForm
            d={d}
            retour={retour}
            now={now}
            day={isDay(d.wantedDate) && d.wantedDate >= parisDay(now) ? d.wantedDate : day}
            reschedule={d.status === "confirmee"}
            label={d.status === "recue" ? "Confirmer et prévenir le client" : "Enregistrer"}
          />
        </Pop>
      </div>
    </article>
  );
}

export function PlanningView({ rows, now, day }: { rows: OverviewRow[]; now: number; day: string }) {
  const today = parisDay(now);
  const monday = addDays(day, -((new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const stops = stopsOn(rows, day);
  const pending = toPlan(rows);
  const route = tourLink(stops.filter((s) => s.demande.status === "confirmee").map(addressOf));
  const weekCount = days.reduce((n, x) => n + stopsOn(rows, x).length, 0);
  const href = (jour: string) => (jour === today ? `${HOME}/planning` : `${HOME}/planning?jour=${jour}`);
  const retour = href(day);

  return (
    <>
      <Head
        kicker="Pilotage"
        title="Planning"
        summary={
          <>
            Semaine du {dayShort(monday)} : <strong>{plural(weekCount, "intervention", "interventions")}</strong>
            {pending.length > 0 && (
              <>
                {" "}· <strong>{plural(pending.length, "demande à planifier", "demandes à planifier")}</strong>
              </>
            )}
          </>
        }
        aside={
          <nav className="rs-a-weeknav" aria-label="Semaines">
            <Link href={href(addDays(day, -7))} className="rs-a-btn rs-a-btn--ghost rs-a-btn--icon" aria-label="Semaine précédente">‹</Link>
            <Link href={`${HOME}/planning`} className="rs-a-btn rs-a-btn--ghost rs-a-btn--small" aria-current={day === today ? "date" : undefined}>
              Aujourd&apos;hui
            </Link>
            <Link href={href(addDays(day, 7))} className="rs-a-btn rs-a-btn--ghost rs-a-btn--icon" aria-label="Semaine suivante">›</Link>
          </nav>
        }
      />

      <nav className="rs-a-week" aria-label="Jours de la semaine">
        {days.map((x) => {
          const n = stopsOn(rows, x).length;
          const p = dayParts(x);
          return (
            <Link key={x} href={href(x)} aria-current={x === day ? "date" : undefined} data-today={x === today || undefined} className="rs-a-wday">
              <span className="rs-a-wdname">{p.weekday}</span>
              <span className="rs-a-wdnum tnum">{p.date}</span>
              <span className="rs-a-wdots" aria-hidden="true">
                {Array.from({ length: Math.min(n, 4) }, (_, i) => <i key={i} />)}
              </span>
              <span className="sr-only">{plural(n, "intervention", "interventions")}</span>
            </Link>
          );
        })}
      </nav>

      <div className="rs-a-columns">
        <section className="rs-a-section">
          <div className="rs-a-shead">
            <h2 className="rs-a-stitle">
              {relativeDay(day, today)}
              <span className="rs-a-scount tnum">{stops.length}</span>
            </h2>
            {route && (
              <a href={route} target="_blank" rel="noopener noreferrer" className="rs-a-btn rs-a-btn--main rs-a-btn--small">
                <RouteIcon /> Lancer la tournée
              </a>
            )}
          </div>
          {stops.length === 0 ? (
            <Empty title="Aucune intervention ce jour-là" text="Fixez un créneau depuis « À planifier » : il prend sa place dans la tournée, à son heure." />
          ) : (
            <Tour stops={stops} now={now} day={day} retour={retour} />
          )}
        </section>

        <section className="rs-a-section">
          <SectionHead title="À planifier" count={pending.length} />
          {pending.length === 0 ? (
            <Empty title="Tout est planifié" text="Les nouvelles demandes et les rendez-vous sans jour arrivent ici." />
          ) : (
            <div className="rs-a-stack">
              {pending.map((r) => <ToPlan key={r.demande.id} row={r} now={now} day={day} retour={retour} />)}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
