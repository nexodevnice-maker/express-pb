"use client";

import { startTransition, useActionState, useId, useState } from "react";
import { buttonClass } from "@/components/Actions";
import { CodeInput } from "@/components/CodeInput";
import { DrawnCheck } from "@/components/Ui";
import {
  changeEmailAction,
  saveProfilAction,
  type EmailChangeState,
  type ProfilState,
} from "../actions";
import { Sheet } from "./Sheet";

const labelCls = "block font-semibold text-[var(--color-fg-strong)]";
const inputCls =
  "mt-2 block w-full min-h-[50px] rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-[1.0625rem] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none";
const linkCls = "rs-press min-h-[44px] font-semibold text-[var(--color-accent)] underline underline-offset-4";
const submitCls = buttonClass("primary", "min-h-[52px] w-full disabled:opacity-60");

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1.5 text-[0.9375rem] font-medium text-[var(--color-error)]">
      {text}
    </p>
  );
}

/** « C'est enregistré » dans la carte, avec la coche qui se dessine (ADR-093). */
export function Saved({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="mt-4 flex gap-2.5 rounded-[0.75rem] bg-[var(--color-accent-soft)] px-4 py-3 font-semibold text-[var(--color-accent-dark)]">
      <DrawnCheck className="mt-0.5 h-[18px] w-[18px]" />
      <span>{children}</span>
    </p>
  );
}

export type ProfilValues = { name: string; phone: string; address: string };

/**
 * Nom, téléphone, adresse (ADR-092). La carte les montre ; « Modifier » ouvre une
 * feuille du bas (ADR-093). Champs contrôlés et envoi depuis `onSubmit` : React 19
 * viderait sinon un formulaire refusé (LESSONS_LEARNED, 2026-10-25). Chaque ouverture
 * repart de ce qui est enregistré, sans les erreurs d'avant ; après un enregistrement,
 * le parent change la clé.
 */
export function ProfilForm({
  saved,
  openDossier,
  flash,
}: {
  saved: ProfilValues;
  /** Une demande en cours : ses coordonnées suivront, Express PB sera prévenu. */
  openDossier: boolean;
  flash?: string;
}) {
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);

  const rows: [string, string][] = [
    ["Nom", saved.name],
    ["Téléphone", saved.phone],
    ["Adresse", saved.address],
  ];

  return (
    <>
      <dl className="rs-e-facts !mt-0">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="break-words">{value || <span className="text-[var(--color-muted)]">À renseigner</span>}</dd>
          </div>
        ))}
      </dl>
      {flash === "ok" && round === 0 && (
        <Saved>
          Vos coordonnées sont enregistrées.
          {openDossier && " Votre demande en cours les reprend, et Express PB en est prévenu."}
        </Saved>
      )}
      <button type="button" onClick={() => setOpen(true)} className={buttonClass("secondary", "mt-4 min-h-[50px] w-full sm:w-auto")}>
        Modifier mes coordonnées
      </button>

      <Sheet
        open={open}
        onClose={() => {
          setOpen(false);
          setRound((r) => r + 1);
        }}
        title="Mes coordonnées"
        lead={openDossier ? "Votre demande en cours les reprendra, et Express PB en sera prévenu." : undefined}
      >
        <ProfilFields key={round} saved={saved} />
      </Sheet>
    </>
  );
}

function ProfilFields({ saved }: { saved: ProfilValues }) {
  const uid = useId();
  const [state, action, pending] = useActionState<ProfilState, FormData>(saveProfilAction, {});
  const [values, setValues] = useState(saved);
  const errors = state.fieldErrors ?? {};

  const field = (key: keyof ProfilValues, label: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`${uid}-${key}`} className={labelCls}>
        {label}
      </label>
      <input
        id={`${uid}-${key}`}
        name={key}
        value={values[key]}
        onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
        aria-invalid={Boolean(errors[key]) || undefined}
        aria-describedby={errors[key] ? `${uid}-${key}-err` : undefined}
        className={inputCls}
        {...extra}
      />
      <FieldError id={`${uid}-${key}-err`} text={errors[key]} />
    </div>
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-4"
    >
      {field("name", "Prénom et nom", { type: "text", autoComplete: "name", maxLength: 80 })}
      {field("phone", "Téléphone", { type: "tel", autoComplete: "tel", inputMode: "tel", maxLength: 20 })}
      {field("address", "Adresse, avec la ville", { type: "text", autoComplete: "street-address", maxLength: 160 })}
      {state.error && (
        <p role="alert" className="font-medium text-[var(--color-error)]">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={submitCls}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}

/**
 * L'adresse de connexion (ADR-092) : la nouvelle, puis le code reçu à cette adresse,
 * dans une feuille du bas. Rien ne change avant le code. Chaque ouverture repart de zéro.
 */
export function EmailForm({ current, flash }: { current?: string; flash?: string }) {
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState(false);

  return (
    <>
      <p className="break-words text-[1.0625rem] font-bold text-[var(--color-fg-strong)]">{current ?? "—"}</p>
      <p className="mt-1 text-[0.9375rem] leading-snug text-[var(--color-muted)]">
        C&apos;est à elle que vous recevez votre code de connexion et nos messages.
      </p>
      {flash === "ok" && (
        <Saved>
          C&apos;est votre nouvelle adresse : utilisez-la pour vous connecter. L&apos;ancienne a été prévenue et
          n&apos;ouvre plus votre espace.
        </Saved>
      )}
      <button type="button" onClick={() => setOpen(true)} className={buttonClass("secondary", "mt-4 min-h-[50px] w-full sm:w-auto")}>
        Changer d&apos;adresse e-mail
      </button>

      <Sheet
        open={open}
        onClose={() => {
          setOpen(false);
          setRound((r) => r + 1);
        }}
        title="Nouvelle adresse e-mail"
        lead="Nous y envoyons un code. Rien ne change tant qu'il n'est pas saisi."
      >
        <EmailSteps key={round} />
      </Sheet>
    </>
  );
}

function EmailSteps() {
  const uid = useId();
  const [state, action, pending] = useActionState<EmailChangeState, FormData>(changeEmailAction, {
    step: "email",
  });
  const [email, setEmail] = useState("");

  const send = (intent: "envoyer" | "verifier", code = "") => {
    const data = new FormData();
    data.set("intent", intent);
    data.set("email", intent === "envoyer" && state.step === "email" ? email : (state.email ?? email));
    data.set("code", code);
    startTransition(() => action(data));
  };

  if (state.step === "code") {
    return (
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          send("verifier", String(new FormData(e.currentTarget).get("code") ?? ""));
        }}
      >
        {state.message && <p className="leading-[1.5] text-[var(--color-fg)]">{state.message}</p>}
        <p className="mt-1 break-words text-[0.9375rem] text-[var(--color-muted)]">
          Envoyé à <strong className="text-[var(--color-fg)]">{state.email}</strong>.
        </p>
        <label htmlFor={`${uid}-code`} className={`${labelCls} mt-5`}>
          Code à 6 chiffres
        </label>
        <CodeInput
          id={`${uid}-code`}
          resetKey={state}
          invalid={Boolean(state.error)}
          describedBy={state.error ? `${uid}-code-err` : undefined}
          onComplete={(code) => {
            if (!pending) send("verifier", code);
          }}
        />
        <FieldError id={`${uid}-code-err`} text={state.error} />
        <button type="submit" disabled={pending} className={`${submitCls} mt-5`}>
          {pending ? "Un instant…" : "Confirmer ma nouvelle adresse"}
        </button>
        <button type="button" disabled={pending} onClick={() => send("envoyer")} className={`${linkCls} mt-2`}>
          Renvoyer un code
        </button>
      </form>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        send("envoyer");
      }}
    >
      <label htmlFor={`${uid}-email`} className={labelCls}>
        Nouvelle adresse e-mail
      </label>
      <input
        id={`${uid}-email`}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-invalid={Boolean(state.error) || undefined}
        aria-describedby={state.error ? `${uid}-email-err` : undefined}
        className={inputCls}
      />
      <FieldError id={`${uid}-email-err`} text={state.error} />
      <button type="submit" disabled={pending || !email.trim()} className={`${submitCls} mt-5`}>
        {pending ? "Envoi…" : "Recevoir un code"}
      </button>
    </form>
  );
}
