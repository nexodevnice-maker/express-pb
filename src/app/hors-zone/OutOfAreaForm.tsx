"use client";

import { useActionState, useEffect, useState } from "react";
import { CITY_STORAGE_KEY } from "@/components/CityFinder";
import { SubmitButton } from "@/components/SubmitButton";
import { submitOutOfArea, type OutOfAreaState } from "./actions";

const labelCls = "block text-[1rem] font-semibold text-[var(--color-fg-strong)]";
const inputCls =
  "mt-2 block w-full min-h-[48px] rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-[1.0625rem] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none";

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p className="mt-1.5 text-[0.9375rem] font-medium text-[var(--color-error)]">
      {errors[0]}
    </p>
  );
}

/** Le formulaire de demande hors zone, avec la ville déjà saisie à l'accueil. */
export function OutOfAreaForm() {
  const [state, action] = useActionState<OutOfAreaState, FormData>(submitOutOfArea, {
    status: "idle",
  });
  const [city, setCity] = useState("");

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(CITY_STORAGE_KEY);
    } catch {
      /* Stockage indisponible : le champ reste à remplir. */
    }
    /* Reporté : un `setState` direct dans l'effet relancerait un rendu d'emblée. */
    if (saved) queueMicrotask(() => setCity(saved));
  }, []);

  if (state.status === "success") {
    return (
      <div role="status">
        <p className="text-[1.25rem] font-bold text-[var(--color-fg-strong)]">
          Votre demande est bien transmise.
        </p>
        <p className="mt-2 text-[1.0625rem] leading-[1.6] text-[var(--color-fg)]">
          Nous la confions à un réparateur partenaire, qui vous recontacte au
          numéro indiqué.
        </p>
      </div>
    );
  }

  const errors = state.fieldErrors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      {/* Champ-piège : rempli, c'est un robot. Jamais montré à un humain. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Site web
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label htmlFor="hz-city" className={labelCls}>
          Votre ville
        </label>
        <input
          id="hz-city"
          name="city"
          type="text"
          autoComplete="address-level2"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className={inputCls}
        />
        <FieldError errors={errors.city} />
      </div>
      <div>
        <label htmlFor="hz-name" className={labelCls}>
          Votre nom
        </label>
        <input id="hz-name" name="name" type="text" autoComplete="name" className={inputCls} />
        <FieldError errors={errors.name} />
      </div>
      <div>
        <label htmlFor="hz-phone" className={labelCls}>
          Votre téléphone
        </label>
        <input id="hz-phone" name="phone" type="tel" autoComplete="tel" className={`${inputCls} tnum`} />
        <FieldError errors={errors.phone} />
      </div>
      <div>
        <label htmlFor="hz-email" className={labelCls}>
          Votre e-mail
        </label>
        <input id="hz-email" name="email" type="email" autoComplete="email" className={inputCls} />
        <FieldError errors={errors.email} />
      </div>
      <div>
        <label htmlFor="hz-need" className={labelCls}>
          Que s&apos;est-il passé&nbsp;?
        </label>
        <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
          Le vitrage touché, le véhicule, et ce que vous voyez.
        </p>
        <textarea id="hz-need" name="need" rows={4} className={`${inputCls} py-2.5`} />
        <FieldError errors={errors.need} />
      </div>
      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="consent"
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
          />
          <span className="text-[0.9375rem] leading-[1.5] text-[var(--color-fg)]">
            J&apos;accepte qu&apos;Express PB transmette ma demande et mes coordonnées à un
            réparateur partenaire, pour qu&apos;il me recontacte.
          </span>
        </label>
        <FieldError errors={errors.consent} />
      </div>
      {state.status === "error" && state.message && (
        <p role="alert" className="font-medium text-[var(--color-error)]">
          {state.message}
        </p>
      )}
      <SubmitButton
        pendingLabel="Envoi…"
        className="rs-press inline-flex min-h-[54px] w-full items-center justify-center rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-6 text-[1.0625rem] font-bold text-white hover:bg-[var(--color-accent-dark)]"
      >
        Être dépanné par un partenaire
      </SubmitButton>
    </form>
  );
}
