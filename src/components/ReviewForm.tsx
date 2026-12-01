"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { submitReview, type ReviewState } from "@/app/avis/actions";
import { StarShape } from "@/components/Stars";

/**
 * Formulaire de dépôt d'avis (ADR-035).
 *
 * Mêmes garde-fous que la demande d'intervention : l'action est dispatchée
 * depuis `onSubmit` et tous les champs sont contrôlés, sinon React 19 remet
 * le formulaire à zéro après un refus et décoche la note et l'accord
 * (LESSONS_LEARNED, 2026-10-25).
 */

const initial: ReviewState = { status: "idle" };

const SERVICE_OPTIONS = [
  { v: "remplacement", t: "Pare-brise remplacé" },
  { v: "impact", t: "Impact réparé" },
  { v: "vitrage", t: "Autre vitrage" },
] as const;

const labelCls =
  "block text-[1rem] font-semibold text-[var(--color-fg-strong)]";
const inputCls =
  "mt-2 block w-full min-h-[48px] rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-[1.0625rem] text-[var(--color-fg)] placeholder:text-[var(--color-muted)]/70 focus:border-[var(--color-accent)] focus:outline-none";

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p className="mt-1.5 text-[0.9375rem] font-medium text-[var(--color-error)]">
      {errors[0]}
    </p>
  );
}

/** Depuis l'espace client (ADR-085) : ce qu'on sait déjà est rempli, le formulaire est ouvert. */
export type ReviewDefaults = {
  rating?: number;
  service?: string;
  name?: string;
  city?: string;
  demande: string;
};

export function ReviewForm({ enabled, defaults }: { enabled: boolean; defaults?: ReviewDefaults }) {
  const [open, setOpen] = useState(Boolean(defaults));
  const [state, formAction, pending] = useActionState(submitReview, initial);
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);

  const [rating, setRating] = useState(defaults?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [service, setService] = useState(defaults?.service ?? "");
  const [name, setName] = useState(defaults?.name ?? "");
  const [city, setCity] = useState(defaults?.city ?? "");
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);

  /* Après un refus, le haut du formulaire revient à l'écran : le bouton
     d'envoi est en bas, les erreurs peuvent être au-dessus. */
  useEffect(() => {
    if (state.status === "error") {
      formRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }, [state]);

  const errors = state.fieldErrors;

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="max-w-xl rounded-[var(--radius-card)] bg-[var(--color-surface)] px-5 py-4 text-[1.0625rem] font-medium text-[var(--color-fg-strong)]"
      >
        {state.message}
      </div>
    );
  }

  return (
    <div>
      {!defaults && <button
        type="button"
        aria-expanded={open}
        aria-controls={`${uid}-form`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-[48px] items-center gap-2.5 rounded-[var(--radius-pill)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-6 text-[1.0625rem] font-semibold text-[var(--color-fg)] transition-colors duration-150 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] active:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)]"
      >
        <StarShape filled className="h-5 w-5" />
        Déposer un avis
      </button>}

      {open && (
        <form
          ref={formRef}
          id={`${uid}-form`}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => formAction(data));
          }}
          className="mt-6 max-w-xl scroll-mt-28 space-y-6 rounded-[var(--radius-card)] bg-[var(--color-bg)] p-5 shadow-[0_18px_50px_-30px_rgb(17_32_66_/_0.45)] ring-1 ring-[var(--ring-hairline)] sm:p-7"
        >
          {defaults && <input type="hidden" name="demande" value={defaults.demande} />}
          {/* Honeypot anti-robot */}
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label htmlFor={`${uid}-website`}>Ne pas remplir</label>
            <input
              id={`${uid}-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <fieldset>
            <legend className={labelCls}>Votre note</legend>
            <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <label
                  key={n}
                  onMouseEnter={() => setHover(n)}
                  className="cursor-pointer rounded-[0.5rem] p-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--color-accent)]"
                >
                  <input
                    type="radio"
                    name="rating"
                    value={n}
                    checked={rating === n}
                    onChange={() => setRating(n)}
                    className="sr-only"
                  />
                  <StarShape
                    filled={n <= (hover || rating)}
                    className="h-9 w-9 transition-colors duration-100"
                  />
                  <span className="sr-only">{n} sur 5</span>
                </label>
              ))}
            </div>
            <FieldError errors={errors?.rating} />
          </fieldset>

          <fieldset>
            <legend className={labelCls}>L&apos;intervention</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SERVICE_OPTIONS.map((opt) => (
                <label
                  key={opt.v}
                  className={`flex min-h-[44px] cursor-pointer items-center rounded-[var(--radius-pill)] border-2 px-4 text-[0.9375rem] font-semibold transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--color-accent)] ${
                    service === opt.v
                      ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-dark)]"
                      : "border-[var(--color-border-strong)] text-[var(--color-fg)] hover:border-[var(--color-accent)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="service"
                    value={opt.v}
                    checked={service === opt.v}
                    onChange={() => setService(opt.v)}
                    className="sr-only"
                  />
                  {opt.t}
                </label>
              ))}
            </div>
            <FieldError errors={errors?.service} />
          </fieldset>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-name`} className={labelCls}>
                Prénom et initiale
              </label>
              <input
                id={`${uid}-name`}
                name="name"
                type="text"
                autoComplete="off"
                placeholder="Ex. Julie M."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
              />
              <FieldError errors={errors?.name} />
            </div>
            <div>
              <label htmlFor={`${uid}-city`} className={labelCls}>
                Ville{" "}
                <span className="font-normal text-[var(--color-muted)]">
                  (facultatif)
                </span>
              </label>
              <input
                id={`${uid}-city`}
                name="city"
                type="text"
                autoComplete="address-level2"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={inputCls}
              />
              <FieldError errors={errors?.city} />
            </div>
          </div>

          <div>
            <label htmlFor={`${uid}-text`} className={labelCls}>
              Votre avis
            </label>
            <textarea
              id={`${uid}-text`}
              name="text"
              rows={5}
              maxLength={800}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className={`${inputCls} py-2.5`}
            />
            <p className="tnum mt-1.5 text-right text-[0.875rem] text-[var(--color-muted)]">
              {text.length}/800
            </p>
            <FieldError errors={errors?.text} />
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem] leading-relaxed text-[var(--color-fg)]">
              <input
                type="checkbox"
                name="consent"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
              />
              <span>
                J&apos;accepte que mon avis soit publié sur ce site avec mon
                prénom, l&apos;initiale de mon nom et ma ville.
              </span>
            </label>
            <FieldError errors={errors?.consent} />
          </div>

          {state.status === "error" && state.message && (
            <div
              role="alert"
              className="rounded-[var(--radius-card)] border-2 border-[var(--color-error)] px-4 py-3 text-[1rem] font-medium text-[var(--color-error)]"
            >
              {state.message}
            </div>
          )}

          <button
            type="submit"
            disabled={pending || !enabled}
            className={`inline-flex min-h-[48px] w-full items-center justify-center rounded-[var(--radius-pill)] px-6 text-[1.0625rem] font-semibold transition-colors duration-150 sm:w-auto ${
              enabled && !pending
                ? "bg-[var(--color-accent)] text-white shadow-[0_10px_24px_-10px_rgb(194_65_12_/_0.6)] hover:bg-[var(--color-accent-dark)] active:bg-[var(--color-accent-dark)]"
                : "cursor-not-allowed bg-[var(--color-border)] text-[var(--color-muted)]"
            }`}
          >
            {pending ? "Envoi en cours…" : "Envoyer mon avis"}
          </button>
        </form>
      )}
    </div>
  );
}
