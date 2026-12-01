import Link from "next/link";
import { SubmitButton } from "@/components/SubmitButton";
import { INSURANCE_ORDER, INSURANCE_STEPS, INSURANCE_NUDGE_DAYS } from "@/data/admin";
import { insuranceOf, needsNudge } from "@/lib/admin-insights";
import { ago } from "@/lib/admin-time";
import type { InsuranceState, OverviewRow } from "@/lib/suivi-store";
import { dossierHref, Plate, plural, STATUS } from "./admin-shared";
import { DOSSIER_TABS, Empty, Head, Hidden, Pill, SubNav } from "./AdminViews";
import { insuranceStepAction } from "./actions";

type File = { row: OverviewRow; state: InsuranceState };

function StepButton({ row, step, retour, label, tone }: { row: OverviewRow; step: string; retour: string; label: string; tone: string }) {
  return (
    <form action={insuranceStepAction}>
      <Hidden owner={row.demande.owner} id={row.demande.id} retour={retour} />
      <input type="hidden" name="step" value={step} />
      <SubmitButton pendingLabel="…" className={`rs-a-btn ${tone} rs-a-btn--small`}>
        {label}
      </SubmitButton>
    </form>
  );
}

function InsuranceCard({ file, now, retour }: { file: File; now: number; retour: string }) {
  const d = file.row.demande;
  const step = INSURANCE_STEPS[file.state];
  const since = d.insurance?.updatedAt ?? d.createdAt;
  const nudge = needsNudge(d, now);
  const facts = [
    d.insurance?.insurer ?? d.insurer ?? "Assureur à préciser",
    d.insurance?.claimNumber ? `n° ${d.insurance.claimNumber}` : null,
    d.insurance?.franchise !== undefined ? `franchise ${d.insurance.franchise} €` : null,
  ].filter(Boolean);
  return (
    <article className="rs-a-card rs-a-icard" data-nudge={nudge || undefined}>
      <div className="rs-a-plantop">
        <Plate value={d.plate} />
        <span className="rs-a-age" data-late={nudge || undefined}>{nudge ? `À relancer · ${ago(since, now)}` : ago(since, now)}</span>
      </div>
      <Link href={`${dossierHref(d)}#assurance`} className="rs-a-stopname">{d.name}</Link>
      <p className="rs-a-rsub">{facts.join(" · ")}</p>
      <p className="rs-a-rsub">{d.serviceLabel} · {STATUS[d.status].label}</p>
      {(step.next || file.state === "declare" || file.state === "accord") && (
        <div className="rs-a-decide rs-a-decide--start">
          {step.next && step.nextLabel && <StepButton row={file.row} step={step.next} retour={retour} label={step.nextLabel} tone="rs-a-btn--tint" />}
          {(file.state === "declare" || file.state === "accord") && <StepButton row={file.row} step="relance" retour={retour} label="Relancé" tone="rs-a-btn--ghost" />}
        </div>
      )}
    </article>
  );
}

/**
 * La prise en charge par l'assurance (ADR-104), en tableau : chaque dossier
 * avance d'une colonne d'un toucher. Un dossier déclaré ou accordé sans nouvelle
 * depuis une semaine passe en tête, en rouge, jusqu'à la relance.
 */
export function AssuranceView({ rows, now, retour }: { rows: OverviewRow[]; now: number; retour: string }) {
  const files: File[] = rows.flatMap((row) => {
    const state = insuranceOf(row.demande);
    return state ? [{ row, state }] : [];
  });
  const sorted = (state: InsuranceState) =>
    files
      .filter((f) => f.state === state)
      .sort((a, b) => {
        const na = needsNudge(a.row.demande, now) ? 0 : 1;
        const nb = needsNudge(b.row.demande, now) ? 0 : 1;
        const ua = a.row.demande.insurance?.updatedAt ?? a.row.demande.createdAt;
        const ub = b.row.demande.insurance?.updatedAt ?? b.row.demande.createdAt;
        return na - nb || (state === "paye" ? ub.localeCompare(ua) : ua.localeCompare(ub));
      });
  const lanes = INSURANCE_ORDER.filter((s) => s !== "refus").map((state) => ({
    state,
    items: state === "paye" ? sorted(state).slice(0, 12) : sorted(state),
    total: files.filter((f) => f.state === state).length,
  }));
  const refused = sorted("refus");
  const nudges = files.filter((f) => needsNudge(f.row.demande, now)).length;
  const toDeclare = files.filter((f) => f.state === "a-declarer").length;

  return (
    <>
      <Head
        kicker="Dossiers"
        title="Assurance"
        summary={
          files.length ? (
            <>
              <strong>{plural(toDeclare, "sinistre à déclarer", "sinistres à déclarer")}</strong>
              {nudges > 0 && (
                <>
                  {" "}· <strong>{plural(nudges, "dossier à relancer", "dossiers à relancer")}</strong>
                </>
              )}
              . Sans nouvelle depuis {INSURANCE_NUDGE_DAYS} jours, un dossier passe à relancer.
            </>
          ) : (
            "Aucun dossier assuré pour le moment."
          )
        }
      />
      <SubNav tabs={DOSSIER_TABS} current="assurance" />
      {files.length === 0 ? (
        <Empty title="Aucun dossier d'assurance" text="Une demande dont le client se dit assuré bris de glace arrive ici, à déclarer." />
      ) : (
        <div className="rs-a-board">
          {lanes.map((lane) => (
            <section key={lane.state} className="rs-a-lane" aria-label={INSURANCE_STEPS[lane.state].label}>
              <header className="rs-a-lanehead">
                <Pill tone={INSURANCE_STEPS[lane.state].tone}>{INSURANCE_STEPS[lane.state].label}</Pill>
                <span className="tnum">{lane.total}</span>
              </header>
              {lane.items.length === 0 ? (
                <p className="rs-a-lanenone">Aucun dossier</p>
              ) : (
                <div className="rs-a-stack">
                  {lane.items.map((f) => <InsuranceCard key={f.row.demande.id} file={f} now={now} retour={retour} />)}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
      {refused.length > 0 && (
        <details className="rs-a-more mt-6">
          <summary>{plural(refused.length, "dossier refusé", "dossiers refusés")}</summary>
          <div className="rs-a-stack mt-3">
            {refused.map((f) => <InsuranceCard key={f.row.demande.id} file={f} now={now} retour={retour} />)}
          </div>
        </details>
      )}
    </>
  );
}
