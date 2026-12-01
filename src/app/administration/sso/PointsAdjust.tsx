"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { POINT_REASONS } from "@/data/admin";
import { pointsAction } from "./actions";

function Submit({ label, disabled }: { label: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} aria-busy={pending} className="rs-a-btn rs-a-btn--main w-full disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? "Un instant…" : label}
    </button>
  );
}

/**
 * Ajouter ou retirer des points à la main (ADR-104). Le bouton dit exactement
 * ce qui va se passer, en points et en euros : on ne valide jamais à l'aveugle.
 * Le serveur revérifie tout, et refuse un solde négatif.
 */
export function PointsAdjust({ card, retour, balance, eurosPerPoint }: { card: string; retour: string; balance: number; eurosPerPoint: number }) {
  const [sign, setSign] = useState<"ajouter" | "retirer">("ajouter");
  const [raw, setRaw] = useState("10");
  const [motif, setMotif] = useState<string>(POINT_REASONS[0]);
  const n = Number(raw);
  const valid = Number.isInteger(n) && n >= 1 && n <= 1000;
  const tooMuch = sign === "retirer" && valid && n > balance;
  const euros = valid ? n * eurosPerPoint : 0;
  const unit = n === 1 ? "point" : "points";
  const label = !valid
    ? "Indiquez un nombre de points"
    : sign === "ajouter"
      ? `Ajouter ${n} ${unit} · ${euros} €`
      : `Retirer ${n} ${unit} · ${euros} €`;

  return (
    <form action={pointsAction} className="rs-a-form mt-3">
      <input type="hidden" name="c" value={card} />
      <input type="hidden" name="retour" value={retour} />

      <div className="rs-a-seg" role="radiogroup" aria-label="Ajouter ou retirer">
        {(["ajouter", "retirer"] as const).map((v) => (
          <label key={v} data-on={sign === v || undefined}>
            <input type="radio" name="sens" value={v} checked={sign === v} onChange={() => setSign(v)} className="sr-only" />
            {v === "ajouter" ? "Ajouter" : "Retirer"}
          </label>
        ))}
      </div>

      <div className="rs-a-field">
        <label htmlFor="points-n">Points</label>
        <div className="rs-a-stepper">
          <button type="button" aria-label="Un point de moins" onClick={() => setRaw(String(Math.max(1, (valid ? n : 1) - 1)))}>−</button>
          <input
            id="points-n"
            name="points"
            type="number"
            inputMode="numeric"
            min={1}
            max={1000}
            step={1}
            required
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            className="rs-a-input tnum"
          />
          <button type="button" aria-label="Un point de plus" onClick={() => setRaw(String(Math.min(1000, (valid ? n : 0) + 1)))}>+</button>
        </div>
        <small className="rs-a-hint">1 point = {eurosPerPoint} €. Solde actuel : {balance} points.</small>
      </div>

      <div className="rs-a-row2">
        <label className="rs-a-field">
          <span>Motif</span>
          <select name="motif" value={motif} onChange={(e) => setMotif(e.target.value)} className="rs-a-input">
            {POINT_REASONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className="rs-a-field">
          <span>{motif === "Autre" ? "Précisez le motif" : "Précision (facultatif)"}</span>
          <input name="precision" maxLength={80} required={motif === "Autre"} className="rs-a-input" />
        </label>
      </div>

      {sign === "ajouter" && (
        <label className="rs-a-check">
          <input type="checkbox" name="prevenir" value="1" defaultChecked />
          Prévenir le client par e-mail
        </label>
      )}
      {tooMuch && (
        <p role="alert" className="rs-a-warn">Le solde n&apos;est que de {balance} points : on ne peut pas en retirer davantage.</p>
      )}
      <Submit label={label} disabled={!valid || tooMuch} />
    </form>
  );
}
