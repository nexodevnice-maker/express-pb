"use client";

import { useActionState, useEffect, useRef } from "react";
import { adminLogin, type LoginState } from "./actions";

/** La connexion : l'adresse autorisée, puis le code à usage unique qu'elle reçoit (ADR-080). */
export function AdminLogin() {
  const [state, action, pending] = useActionState<LoginState, FormData>(adminLogin, {
    step: "start",
  });
  const codeRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.step === "code") codeRef.current?.focus();
  }, [state.step]);

  /* Revenir sur la page demandée, par exemple la carte qui vient d'être scannée. */
  const keepPlace = (e: React.FormEvent<HTMLFormElement>) => {
    const field = e.currentTarget.elements.namedItem("retour");
    if (field instanceof HTMLInputElement) field.value = location.pathname + location.search;
    /* Ouverte depuis l'icône de l'écran d'accueil : la session dure 30 jours (ADR-102). */
    const app = e.currentTarget.elements.namedItem("appli");
    if (app instanceof HTMLInputElement) {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      app.value = standalone ? "1" : "";
    }
  };

  const error = state.error && (
    <p role="alert" className="mt-3 font-medium text-[var(--color-error)]">
      {state.error}
    </p>
  );

  if (state.step === "code") {
    return (
      <form action={action} onSubmit={keepPlace} noValidate>
        <input type="hidden" name="retour" defaultValue="" />
        <input type="hidden" name="appli" defaultValue="" />
        <input type="hidden" name="email" value={state.email ?? ""} />
        {state.message && <p className="leading-[1.5] text-[var(--color-fg)]">{state.message}</p>}
        <label htmlFor="admin-code" className="mt-4 block font-semibold text-[var(--color-fg-strong)]">
          Code à 8 chiffres
        </label>
        <input
          ref={codeRef}
          id="admin-code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={8}
          placeholder="••••••••"
          className="rs-a-input tnum mt-2 text-center !text-[1.5rem] font-bold tracking-[0.3em]"
        />
        {error}
        <button type="submit" name="intent" value="verifier" disabled={pending} className="rs-a-btn rs-a-btn--main mt-4 w-full">
          {pending ? "Un instant…" : "Entrer"}
        </button>
        <button
          type="submit"
          name="intent"
          value="envoyer"
          disabled={pending}
          className="rs-a-textlink mt-2 min-h-[44px] text-[0.9375rem]"
        >
          Recevoir un nouveau code
        </button>
      </form>
    );
  }

  return (
    <form action={action} onSubmit={keepPlace} noValidate>
      <input type="hidden" name="retour" defaultValue="" />
      <label htmlFor="admin-email" className="block font-semibold text-[var(--color-fg-strong)]">
        Adresse e-mail
      </label>
      <input
        id="admin-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="username"
        defaultValue={state.email ?? ""}
        className="rs-a-input mt-2"
      />
      {error}
      <button type="submit" name="intent" value="envoyer" disabled={pending} className="rs-a-btn rs-a-btn--main mt-4 w-full">
        {pending ? "Envoi…" : "Recevoir mon code"}
      </button>
    </form>
  );
}
