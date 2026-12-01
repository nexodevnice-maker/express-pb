import { SubmitButton } from "@/components/SubmitButton";
import { PART_STEPS } from "@/data/admin";
import { partAlert, partOf } from "@/lib/admin-insights";
import type { Demande } from "@/lib/suivi-store";
import { Hidden, Pill } from "./AdminViews";
import { partStepAction } from "./actions";

/**
 * Le signal de la pièce sur une intervention proche (ADR-112), et le geste qui
 * la fait avancer d'un toucher : « Commandée », puis « Reçue ». Rien quand la
 * pièce est reçue, ou qu'aucune pièce n'est en jeu.
 */
export function PartQuick({ d, now, retour }: { d: Demande; now: number; retour: string }) {
  const alert = partAlert(d, now);
  const state = partOf(d);
  if (!alert || !state) return null;
  const step = PART_STEPS[state];
  return (
    <div className="rs-a-decide rs-a-decide--start rs-a-grow">
      <Pill tone={alert.tone}>{alert.text}</Pill>
      {step.next && step.nextLabel && (
        <form action={partStepAction}>
          <Hidden owner={d.owner} id={d.id} retour={retour} />
          <input type="hidden" name="step" value={step.next} />
          <SubmitButton pendingLabel="…" className="rs-a-btn rs-a-btn--tint rs-a-btn--small">
            {step.nextLabel}
            <span className="sr-only"> : pièce de {d.name}</span>
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
