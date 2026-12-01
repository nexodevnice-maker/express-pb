"use client";

import { useActionState, useRef } from "react";
import { buttonClass } from "@/components/Actions";
import { CodeInput } from "@/components/CodeInput";
import { ESPACE } from "@/app/mon-suivi/espace/paths";
import { useOpenEspace } from "@/app/mon-suivi/OpenEspace";
import { joinReferral, type JoinState } from "./actions";

const labelCls = "block text-[1rem] font-semibold text-[var(--color-fg-strong)]";
const inputCls =
  "mt-2 block w-full min-h-[52px] rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-[1.0625rem] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none";

function Errors({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1.5 text-[0.9375rem] font-medium text-[var(--color-error)]">{errors[0]}</p>;
}

/** L'inscription du proche : son nom et son e-mail, puis le code reçu. */
export function JoinForm({ referral }: { referral: string }) {
  const [state, action, pending] = useActionState<JoinState, FormData>(joinReferral, {
    step: "form",
  });
  const verifyRef = useRef<HTMLButtonElement>(null);
  /* Inscrit et connecté : l'espace s'ouvre, avec son écran fissuré (ADR-117). */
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

  const alert = state.error && (
    <p role="alert" className="mt-4 font-medium text-[var(--color-error)]">
      {state.error}
    </p>
  );

  if (state.step === "code") {
    return (
      <form action={action} noValidate>
        <input type="hidden" name="referral" value={referral} />
        <input type="hidden" name="website" value="" />
        <input type="hidden" name="name" value={state.name ?? ""} />
        <input type="hidden" name="email" value={state.email ?? ""} />
        {state.message && <p className="text-[1.0625rem] leading-[1.55] text-[var(--color-fg)]">{state.message}</p>}
        <label htmlFor="join-code" className={`${labelCls} mt-5`}>
          Code à 6 chiffres
        </label>
        <CodeInput
          id="join-code"
          resetKey={state}
          invalid={Boolean(state.error)}
          onComplete={() => {
            if (!pending) verifyRef.current?.click();
          }}
        />
        {alert}
        <button
          ref={verifyRef}
          type="submit"
          name="intent"
          value="verifier"
          disabled={pending}
          className={buttonClass("primary", "mt-5 min-h-[54px] w-full disabled:opacity-60")}
        >
          {pending ? "Un instant…" : "Ouvrir mon espace"}
        </button>
        <p className="mt-4 text-[0.9375rem] text-[var(--color-muted)]">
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

  const errors = state.fieldErrors ?? {};
  return (
    <form action={action} noValidate>
      <input type="hidden" name="referral" value={referral} />
      {/* Champ-piège : rempli, c'est un robot. Jamais montré à un humain. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Site web
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label htmlFor="join-name" className={labelCls}>
        Votre prénom et nom
      </label>
      <input
        id="join-name"
        name="name"
        type="text"
        autoComplete="name"
        defaultValue={state.name ?? ""}
        className={inputCls}
      />
      <Errors errors={errors.name} />
      <label htmlFor="join-email" className={`${labelCls} mt-5`}>
        Votre adresse e-mail
      </label>
      <input
        id="join-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        defaultValue={state.email ?? ""}
        className={inputCls}
      />
      <Errors errors={errors.email} />
      {alert}
      <button
        type="submit"
        name="intent"
        value="envoyer"
        disabled={pending}
        className={buttonClass("primary", "mt-6 min-h-[54px] w-full disabled:opacity-60")}
      >
        {pending ? "Envoi…" : "Accepter l'invitation"}
      </button>
    </form>
  );
}
