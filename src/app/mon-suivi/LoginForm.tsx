"use client";

import { useActionState, useRef } from "react";
import { CodeInput } from "@/components/CodeInput";
import { login, type LoginState } from "./actions";
import { ESPACE } from "./espace/paths";
import { useOpenEspace } from "./OpenEspace";

const labelCls =
  "block text-[1rem] font-semibold text-[var(--color-fg-strong)]";
const inputCls =
  "mt-2 block w-full min-h-[52px] rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-[1.0625rem] text-[var(--color-fg)] placeholder:text-[var(--color-muted)]/70 focus:border-[var(--color-accent)] focus:outline-none";
const buttonCls =
  "rs-press mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-6 text-[1.0625rem] font-semibold text-white shadow-[0_10px_24px_-10px_rgb(194_65_12_/_0.6)] hover:bg-[var(--color-accent-dark)] disabled:opacity-60";

/**
 * Connexion à « Mon suivi » en deux temps (ADR-068) : l'adresse, puis le
 * code reçu. Une seule carte, qui change de contenu — on ne quitte pas la
 * page pour taper le code.
 *
 * Le code se tape en six cases (`CodeInput`, ADR-093) : sur iPhone, le clavier
 * propose le code reçu d'un toucher, et le 6e chiffre envoie le formulaire.
 * 16 px au moins partout : en dessous, Safari zoome sur le champ (ADR-067).
 */
export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {
    step: "email",
  });
  const verifyRef = useRef<HTMLButtonElement>(null);

  /* Connecté : l'espace s'ouvre (ADR-113). */
  useOpenEspace(state.step === "ouvert");

  if (state.step === "ouvert") {
    return (
      <p role="status" className="text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
        C&apos;est bon, votre espace s&apos;ouvre…{" "}
        <a href={ESPACE} className="font-semibold text-[var(--color-accent)] underline underline-offset-4">
          Ouvrir mon espace
        </a>
      </p>
    );
  }

  if (state.step === "code") {
    return (
      <form action={action} noValidate>
        <input type="hidden" name="email" value={state.email ?? ""} />
        {state.message && (
          <p className="text-[1rem] leading-[1.6] text-[var(--color-fg)]">
            {state.message}
          </p>
        )}
        <label htmlFor="suivi-code" className={`${labelCls} mt-6`}>
          Code à 6 chiffres
        </label>
        <CodeInput
          id="suivi-code"
          resetKey={state}
          invalid={Boolean(state.error)}
          describedBy={state.error ? "suivi-code-err" : undefined}
          onComplete={() => {
            if (!pending) verifyRef.current?.click();
          }}
        />
        {state.error && (
          <p
            id="suivi-code-err"
            role="alert"
            className="mt-2 text-[0.9375rem] font-medium text-[var(--color-error)]"
          >
            {state.error}
          </p>
        )}
        <button
          ref={verifyRef}
          type="submit"
          name="intent"
          value="verifier"
          disabled={pending}
          className={buttonCls}
        >
          {pending ? "Un instant…" : "Accéder à mon suivi"}
        </button>
        <p className="mt-5 text-[0.9375rem] text-[var(--color-muted)]">
          Envoyé à <strong className="text-[var(--color-fg)]">{state.email}</strong>.
        </p>
        <button
          type="submit"
          name="intent"
          value="envoyer"
          disabled={pending}
          className="mt-1 min-h-[44px] text-[0.9375rem] font-semibold text-[var(--color-accent)] underline underline-offset-4"
        >
          Renvoyer un code
        </button>
      </form>
    );
  }

  return (
    <form action={action} noValidate>
      <label htmlFor="suivi-email" className={labelCls}>
        Votre adresse e-mail
      </label>
      <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
        Celle que vous avez indiquée dans votre demande.
      </p>
      <input
        id="suivi-email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        defaultValue={state.email ?? ""}
        required
        aria-invalid={Boolean(state.error) || undefined}
        aria-describedby={state.error ? "suivi-email-err" : undefined}
        className={inputCls}
      />
      {state.error && (
        <p
          id="suivi-email-err"
          role="alert"
          className="mt-2 text-[0.9375rem] font-medium text-[var(--color-error)]"
        >
          {state.error}
        </p>
      )}
      <button
        type="submit"
        name="intent"
        value="envoyer"
        disabled={pending}
        className={buttonCls}
      >
        {pending ? "Envoi…" : "Recevoir mon code"}
      </button>
    </form>
  );
}
