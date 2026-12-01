"use client";

import { startTransition, useActionState, useEffect, useId, useState, useTransition } from "react";
import { buttonClass } from "@/components/Actions";
import { Check, DrawnCheck } from "@/components/Ui";
import type { PayoutMode } from "@/data/payouts";
import { formatIban, isValidIban, normalizeIban } from "@/lib/iban";
import type { ReceptionView } from "@/lib/suivi-store";
import { removeRibAction, saveReceptionAction, type ReceptionState } from "../actions";

const labelCls = "block font-semibold text-[var(--color-fg-strong)]";
const inputCls =
  "mt-2 block w-full min-h-[50px] rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-[1.0625rem] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none";

/* Dessins Lucide (ISC), comme les autres icônes du site. */
const ICONS: Record<string, React.ReactNode> = {
  virement: (
    <>
      <path d="M3 22h18" />
      <path d="M6 18v-7" />
      <path d="M10 18v-7" />
      <path d="M14 18v-7" />
      <path d="M18 18v-7" />
      <path d="m12 2 8 5H4z" />
    </>
  ),
  "cheque-cadeau": (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
      <path d="M6 15h4" />
    </>
  ),
  objet: (
    <>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </>
  ),
};

function FieldError({ text }: { text?: string }) {
  if (!text) return null;
  return <p className="mt-1.5 text-[0.9375rem] font-medium text-[var(--color-error)]">{text}</p>;
}

/**
 * Comment recevoir ses gains (ADR-085) : un seul choix, et seulement le champ qu'il lui
 * faut. Tous les champs sont contrôlés et l'action part depuis `onSubmit` : React 19
 * viderait sinon un IBAN de 27 caractères après un refus (LESSONS_LEARNED, 2026-10-25).
 */
export function ReceptionForm({
  modes,
  saved,
  flash,
}: {
  modes: PayoutMode[];
  saved: ReceptionView | null;
  flash?: string;
}) {
  const uid = useId();
  const [state, action, pending] = useActionState<ReceptionState, FormData>(saveReceptionAction, {});
  const [removing, startRemove] = useTransition();

  const [mode, setMode] = useState(saved?.mode ?? "");
  const [carte, setCarte] = useState(saved?.carte ?? "");
  const [objet, setObjet] = useState(saved?.objet ?? "");
  const [holder, setHolder] = useState("");
  const [iban, setIban] = useState("");
  const [changing, setChanging] = useState(false);

  /* Next garde un écran quitté en mémoire, avec ce qui y était saisi. En le quittant, on
     revient à ce qui est enregistré : un choix non validé ne survit pas, un IBAN non plus. */
  useEffect(
    () => () => {
      setMode(saved?.mode ?? "");
      setCarte(saved?.carte ?? "");
      setObjet(saved?.objet ?? "");
      setHolder("");
      setIban("");
      setChanging(false);
    },
    [saved],
  );

  const errors = state.fieldErrors ?? {};
  const typed = normalizeIban(iban);

  /* Toucher une tuile n'enregistre rien : le bouton dit toujours où l'on en est. */
  const dirty =
    mode !== (saved?.mode ?? "") ||
    (mode === "virement" && Boolean(iban || holder)) ||
    (mode === "cheque-cadeau" && carte.trim() !== (saved?.carte ?? "")) ||
    (mode === "objet" && objet.trim() !== (saved?.objet ?? ""));
  const complete =
    (mode === "virement" && Boolean(saved?.ribLast4)) ||
    (mode === "cheque-cadeau" && Boolean(saved?.carte)) ||
    (mode === "objet" && Boolean(saved?.objet));
  const upToDate = !dirty && complete;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <fieldset>
        <legend className="sr-only">Mode de réception</legend>
        <div className="space-y-2.5">
          {modes.map((m) => (
            <label key={m.id} className="rs-tile !flex-row items-center !gap-3.5">
              <input
                type="radio"
                name="mode"
                value={m.id}
                checked={mode === m.id}
                onChange={() => setMode(m.id)}
                className="sr-only"
              />
              <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="var(--color-accent)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                {ICONS[m.id]}
              </svg>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-tight text-[var(--color-fg-strong)]">{m.label}</span>
                <span className="block text-[0.9375rem] leading-snug text-[var(--color-muted)]">{m.detail}</span>
              </span>
              {mode === m.id && <Check className="h-[20px] w-[20px] shrink-0 text-[var(--color-accent)]" />}
            </label>
          ))}
        </div>
        <FieldError text={errors.mode} />
      </fieldset>

      {mode === "virement" && (
        <div className="mt-5">
          {saved?.ribLast4 && !changing ? (
            <div className="rs-e-ribline">
              <p className="min-w-0 flex-1">
                <span className="block text-[0.9375rem] text-[var(--color-muted)]">RIB enregistré</span>
                <span className="tnum block font-bold text-[var(--color-fg-strong)]">
                  <span aria-hidden="true">•••• •••• </span>
                  <span className="sr-only">se terminant par </span>
                  {saved.ribLast4}
                </span>
              </p>
              <button type="button" onClick={() => setChanging(true)} className="rs-press min-h-[44px] font-semibold text-[var(--color-accent)] underline underline-offset-4">
                Changer
              </button>
              <button
                type="button"
                disabled={removing}
                onClick={() => startRemove(() => removeRibAction())}
                className="rs-press min-h-[44px] font-semibold text-[var(--color-muted)] underline underline-offset-4"
              >
                {removing ? "Un instant…" : "Retirer"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label htmlFor={`${uid}-holder`} className={labelCls}>
                  Titulaire du compte
                </label>
                <input
                  id={`${uid}-holder`}
                  name="holder"
                  type="text"
                  autoComplete="name"
                  value={holder}
                  onChange={(e) => setHolder(e.target.value)}
                  className={inputCls}
                />
                <FieldError text={errors.holder} />
              </div>
              <div>
                <label htmlFor={`${uid}-iban`} className={labelCls}>
                  IBAN
                </label>
                <input
                  id={`${uid}-iban`}
                  name="iban"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="FR76 0000 0000 0000 0000 0000 000"
                  value={iban}
                  onChange={(e) => setIban(formatIban(e.target.value).slice(0, 42))}
                  className={`${inputCls} tnum`}
                />
                {typed.length >= 15 && !errors.iban && (
                  <p className={`mt-1.5 text-[0.9375rem] font-medium ${isValidIban(typed) ? "text-[var(--color-success)]" : "text-[var(--color-muted)]"}`}>
                    {isValidIban(typed) ? "IBAN valide." : "Pas encore valide : vérifiez les chiffres."}
                  </p>
                )}
                <FieldError text={errors.iban} />
              </div>
              {saved?.ribLast4 && (
                <button
                  type="button"
                  onClick={() => {
                    setChanging(false);
                    setIban("");
                    setHolder("");
                  }}
                  className="rs-press min-h-[44px] font-semibold text-[var(--color-accent)] underline underline-offset-4"
                >
                  Garder mon RIB actuel, se terminant par {saved.ribLast4}
                </button>
              )}
              <p className="flex gap-2.5 rounded-[0.75rem] bg-[var(--color-surface)] px-3.5 py-3 text-[0.9375rem] leading-snug text-[var(--color-fg)]">
                <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span>
                  Chiffré, et seul Express PB peut l&apos;afficher. Effacé une fois vos virements faits. Ne
                  l&apos;envoyez jamais par e-mail.
                </span>
              </p>
            </div>
          )}
        </div>
      )}

      {mode === "cheque-cadeau" && (
        <div className="mt-5">
          <label htmlFor={`${uid}-carte`} className={labelCls}>
            Quelle carte cadeau souhaitez-vous&nbsp;?
          </label>
          <input
            id={`${uid}-carte`}
            name="carte"
            type="text"
            autoComplete="off"
            placeholder="L'enseigne de votre choix"
            value={carte}
            onChange={(e) => setCarte(e.target.value)}
            className={inputCls}
          />
          <FieldError text={errors.carte} />
          <p className="mt-2 text-[0.9375rem] leading-snug text-[var(--color-muted)]">
            Express PB confirme avec vous avant la remise.
          </p>
        </div>
      )}

      {mode === "objet" && (
        <div className="mt-5">
          <label htmlFor={`${uid}-objet`} className={labelCls}>
            Quel objet voulez-vous&nbsp;?
          </label>
          <textarea
            id={`${uid}-objet`}
            name="objet"
            rows={3}
            maxLength={200}
            placeholder="Le modèle exact, si vous l'avez"
            value={objet}
            onChange={(e) => setObjet(e.target.value)}
            className={`${inputCls} py-2.5`}
          />
          <FieldError text={errors.objet} />
          <p className="mt-2 text-[0.9375rem] leading-snug text-[var(--color-muted)]">
            D&apos;une valeur égale à vos gains. Express PB confirme avec vous avant la remise.
          </p>
        </div>
      )}

      {state.error && (
        <p role="alert" className="mt-4 font-medium text-[var(--color-error)]">
          {state.error}
        </p>
      )}
      {flash === "erreur" && !dirty && (
        <p role="alert" className="mt-4 font-medium text-[var(--color-error)]">
          Votre RIB n&apos;a pas pu être retiré. Réessayez, ou appelez-nous.
        </p>
      )}

      <div aria-live="polite">
        {!pending && !upToDate && dirty && saved && (
          <p className="mt-4 font-semibold leading-snug text-[var(--color-warning-fg)]">
            Pas encore enregistré : validez avec le bouton ci-dessous.
          </p>
        )}
        {!pending && !dirty && flash === "ok" && upToDate && (
          <p role="status" className="mt-4 flex gap-2.5 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-4 py-3 font-semibold text-[var(--color-accent-dark)]">
            <DrawnCheck className="mt-0.5 h-[18px] w-[18px]" />
            Votre choix est enregistré.
          </p>
        )}
        {!pending && !dirty && flash === "retire" && (
          <p role="status" className="mt-4 flex gap-2.5 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-4 py-3 font-semibold text-[var(--color-accent-dark)]">
            <DrawnCheck className="mt-0.5 h-[18px] w-[18px]" />
            Votre RIB est retiré.
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending || upToDate}
        className={buttonClass(upToDate ? "secondary" : "primary", "mt-5 min-h-[52px] w-full sm:w-auto")}
      >
        {pending ? (
          "Enregistrement…"
        ) : upToDate ? (
          <>
            <Check className="h-[18px] w-[18px]" />
            Enregistré
          </>
        ) : (
          "Enregistrer mon choix"
        )}
      </button>
    </form>
  );
}
