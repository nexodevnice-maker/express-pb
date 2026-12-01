"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { submitBooking, type BookingState } from "./actions";
import {
  Check,
  Todo,
} from "@/components/Ui";
import { CallButton, WhatsAppButton } from "@/components/Actions";
import { AddressField } from "@/components/AddressField";
import { PlateField } from "@/components/PlateField";
import { carBrands } from "@/data/carBrands";
import { DamagePicker } from "@/components/DamagePickers";
import {
  DAMAGES,
  EQUIPMENT,
  EQUIPMENT_UNKNOWN,
  GLAZINGS,
  glazingFrom,
  serviceFrom,
} from "@/data/damage";
import { business, telHref } from "@/config/business";
import { activeOffers } from "@/data/offers";
import { InsurerField } from "@/app/rendez-vous/InsurerField";

const initial: BookingState = { status: "idle" };

const STEPS = [
  { n: 1, label: "Votre besoin" },
  { n: 2, label: "Votre véhicule" },
  { n: 3, label: "Vous joindre" },
] as const;

/**
 * À quelle étape se corrige chaque champ.
 *
 * Sans cette table, une erreur sur `vehicle` ou `insured` est rendue dans
 * une étape masquée pendant que le visiteur est à l'étape 3 : l'écran ne
 * bouge pas et il n'a aucun moyen de savoir ce qui bloque. C'est exactement
 * le « rien ne se passe » remonté le 2026-10-25.
 */
const FIELD_STEP: Record<string, number> = {
  plate: 1,
  glazing: 1,
  damage: 1,
  equipment: 2,
  service: 1,
  vehicle: 2,
  insured: 2,
  date: 3,
  name: 3,
  phone: 3,
  address: 3,
  city: 3,
  insurer: 3,
  email: 3,
  message: 3,
  referrer: 3,
  consent: 3,
};

/** Un jour proposé dans la bande de dates (ADR-039). */
type DayOption = {
  /** AAAA-MM-JJ, ce qui part au serveur. */
  value: string;
  weekday: string;
  day: string;
  month: string;
};

/**
 * Les 14 prochains jours, à partir de demain.
 *
 * Construit **au clic**, jamais au rendu : l'accueil est une page statique
 * revalidée une fois par jour, donc une date calculée côté serveur serait
 * périmée et provoquerait une différence à l'hydratation.
 */
function buildDays(count = 14): DayOption[] {
  const out: DayOption[] = [];
  const base = new Date();
  for (let i = 1; i <= count; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    out.push({
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      weekday: d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", ""),
      day: String(d.getDate()),
      month: d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", ""),
    });
  }
  return out;
}

/** Première étape portant une erreur, ou `null` s'il n'y en a aucune. */
function firstErrorStep(state: BookingState): number | null {
  const errs = state.fieldErrors;
  if (!errs) return null;
  const steps = Object.keys(errs)
    .filter((k) => errs[k]?.length)
    .map((k) => FIELD_STEP[k] ?? 3);
  return steps.length ? Math.min(...steps) : null;
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <p className="mt-1.5 text-[0.9375rem] font-medium text-[var(--color-error)]">
      {errors[0]}
    </p>
  );
}

const labelCls =
  "block text-[1rem] font-semibold text-[var(--color-fg-strong)]";
const inputCls =
  "mt-2 block w-full min-h-[48px] rounded-[var(--radius-btn)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-[1.0625rem] text-[var(--color-fg)] placeholder:text-[var(--color-muted)]/70 focus:border-[var(--color-accent)] focus:outline-none";

/**
 * Formulaire de demande en 3 étapes.
 *
 * `variant="module"` : le parcours **entier** vit dans le module bleu du hero
 * mobile (ADR-022). Le visiteur n'est jamais renvoyé ailleurs — il choisit,
 * complète et envoie au même endroit. L'en-tête bleu affiche l'étape en cours
 * et sa barre de progression.
 *
 * `variant="page"` : le même formulaire sur /rendez-vous, avec le repère
 * d'étapes numéroté.
 *
 * Tous les champs restent dans le DOM : l'étape masquée est simplement cachée,
 * donc la soumission part complète même si le visiteur revient en arrière.
 * La validation qui fait foi est celle du serveur (Zod, actions.ts).
 */
export function BookingForm({
  enabled,
  initialService,
  variant = "page",
}: {
  enabled: boolean;
  /** Pré-sélectionné via ?besoin=… (lien entrant). */
  initialService?: "remplacement" | "impact" | "vitrage";
  variant?: "page" | "module";
}) {
  const [state, formAction, pending] = useActionState(submitBooking, initial);
  const [step, setStep] = useState(initialService ? 2 : 1);
  const uid = useId();
  const topRef = useRef<HTMLDivElement>(null);

  const pre = glazingFrom(initialService);
  const [glazing, setGlazing] = useState(pre.glazing);
  const [damage, setDamage] = useState(pre.damage);
  const [equipment, setEquipment] = useState<string[]>([]);
  /* Le besoin se deduit, il ne se demande plus (ADR-050). */
  const service = serviceFrom(glazing, damage);
  const [plate, setPlate] = useState("");
  const [plateLegacy, setPlateLegacy] = useState(false);
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  /* Un seul champ part au serveur : le découpage marque/modèle est une
     commodité de saisie, pas une donnée de plus (ADR-049). */
  const vehicle = [brand, model].map((v) => v.trim()).filter(Boolean).join(" ");
  const [insured, setInsured] = useState("");
  /* Contrôlés eux aussi : voir la remise à zéro de React 19 ci-dessus. */
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [insurer, setInsurer] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [referrer, setReferrer] = useState("");
  const [consent, setConsent] = useState(false);
  /** "" = « Dès que possible », la valeur par défaut. */
  const [date, setDate] = useState("");
  const [days, setDays] = useState<DayOption[]>([]);

  /* Défilement de la bande de dates. L'état des flèches se met à jour dans
     `onScroll`, donc dans un gestionnaire d'événement : pas d'effet, pas de
     rendu en cascade. Au départ on est à gauche, et la bande déborde
     toujours (15 cartes) — d'où ces deux valeurs. */
  const stripRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  function syncStripArrows() {
    const el = stripRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }

  /** Avance d'un écran de cartes, moins un peu pour garder un repère. */
  function nudgeStrip(direction: -1 | 1) {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.round(el.clientWidth * 0.8),
      // `scrollBy` ne lit pas `prefers-reduced-motion` tout seul.
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  const isModule = variant === "module";

  const alertRef = useRef<HTMLDivElement>(null);

  /**
   * Un reproche affiché sous un champ que le visiteur vient de corriger est
   * un reproche faux. On retire le message dès qu'il retouche le champ ; le
   * serveur reste seul juge au prochain envoi.
   */
  const [corrected, setCorrected] = useState<string[]>([]);
  function markCorrected(field: string) {
    setCorrected((c) => (c.includes(field) ? c : [...c, field]));
  }
  const errorsFor = (field: string) =>
    corrected.includes(field) ? undefined : state.fieldErrors?.[field];

  /** Tous les champs fautifs ont été retouchés : le message global n'a plus d'objet. */
  const allCorrected =
    !!state.fieldErrors &&
    Object.keys(state.fieldErrors)
      .filter((k) => state.fieldErrors?.[k]?.length)
      .every((k) => corrected.includes(k));

  /**
   * Une erreur doit toujours finir devant les yeux du visiteur.
   *
   * Les champs d'une étape masquée restent dans le DOM (la soumission part
   * complète), mais leur message d'erreur est alors invisible : le visiteur
   * reste sur l'étape 3 et rien ne bouge à l'écran. On se replace donc sur la
   * première étape fautive — ajustement pendant le rendu, pas dans un effet,
   * qui déclencherait un rendu en cascade.
   */
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    setCorrected([]);
    const bad = firstErrorStep(state);
    if (bad !== null && bad !== step) setStep(bad);
  }

  /* Le déplacement à l'écran, lui, est bien un effet de bord : sur l'étape
     fautive si l'erreur porte sur un champ, sinon sur le message global. */
  useEffect(() => {
    if (state.status !== "error") return;
    const bad = firstErrorStep(state);
    if (bad !== null) {
      topRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    } else {
      alertRef.current?.scrollIntoView({ block: "center", behavior: "auto" });
    }
  }, [state]);

  /** Changer d'étape remet le haut du parcours sous les yeux. */
  function goToStep(next: number) {
    // Au clic, donc avec l'heure du visiteur : voir `buildDays`.
    if (next === 3 && days.length === 0) setDays(buildDays());
    setStep(next);
    topRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
  }

  /**
   * Cocher ou décocher un équipement. « Je ne sais pas » est exclusif : il
   * répond à la question, il ne s'additionne pas aux autres réponses.
   */
  function toggleEquipment(value: string) {
    markCorrected("equipment");
    setEquipment((list) => {
      if (value === EQUIPMENT_UNKNOWN) {
        return list.includes(value) ? [] : [value];
      }
      const without = list.filter((v) => v !== EQUIPMENT_UNKNOWN);
      return without.includes(value)
        ? without.filter((v) => v !== value)
        : [...without, value];
    });
  }

  const stepValid =
    step === 1
      ? service !== ""
      : step === 2
        ? vehicle.trim().length >= 2 && insured !== ""
        : true;

  /* ── Succès ───────────────────────────────────────────────────────────── */
  if (state.status === "success") {
    return (
      <Shell isModule={isModule} step={3} topRef={topRef}>
        <div role="status">
          <h3 className="flex items-start gap-3 text-[1.25rem] font-bold text-[var(--color-fg-strong)]">
            <Check />
            Demande envoyée
          </h3>
          <p className="mt-3 leading-relaxed text-[var(--color-muted)]">
            {state.message}
          </p>
          {!isModule && (
            <p className="mt-4">
              <Link
                href="/"
                className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
              >
                Revenir à l&apos;accueil
              </Link>
            </p>
          )}
        </div>
      </Shell>
    );
  }

  return (
    <Shell isModule={isModule} step={step} topRef={topRef}>
      {/*
        Pourquoi `onSubmit` plutôt que `action={formAction}` :
        passer l'action directement à `<form>` fait remettre le formulaire à
        zéro par React 19 une fois l'action terminée. Les cases et les boutons
        radio sont alors décochés dans le DOM sans que React le sache — son
        rendu précédent disait déjà « coché », il ne corrige donc rien. Après
        un envoi refusé, la demande suivante repartait sans `insured` ni
        `consent`, l'erreur tombait sur une étape masquée, et le visiteur ne
        voyait rien bouger. On dispatche donc l'action nous-mêmes : le
        formulaire garde exactement ce qui a été saisi.
      */}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => formAction(data));
        }}
      >
        {/* Honeypot anti-robot : invisible, jamais annoncé */}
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

        {/* ── Étape 1 — la plaque, puis le besoin ─────────────────────────── */}
        <div className={step === 1 ? "space-y-7" : "hidden"}>
          {/* La plaque d'abord (ADR-044) : c'est la question la plus facile
              du formulaire, on la reconnaît sans lire, et elle dit à RS
              Impact quel pare-brise commander. */}
          <PlateField
            id={`${uid}-plate`}
            value={plate}
            onChange={(v) => {
              markCorrected("plate");
              setPlate(v);
            }}
            legacy={plateLegacy}
            onLegacyChange={setPlateLegacy}
          />


          {/* Le vitrage, puis le dégât (ADR-050). Deux questions dessinées
              remplacent « De quoi avez-vous besoin ? » : on ne demande plus
              au visiteur de traduire son problème en prestation, c'est le
              formulaire qui le déduit. */}
          <input type="hidden" name="service" value={service} />
          <DamagePicker
            name="glazing"
            legend="Quel vitrage est touché ?"
            options={[...GLAZINGS]}
            value={glazing}
            onChange={(v) => {
              markCorrected("service");
              markCorrected("glazing");
              setGlazing(v);
              /* Un impact ou une fissure, cela ne se demande que pour un
                 pare-brise : une vitre latérale brisée est brisée. */
              if (v !== "pare-brise") setDamage("");
            }}
          />
          <FieldError errors={errorsFor("glazing")} />

          {glazing === "pare-brise" && (
            <DamagePicker
              name="damage"
              legend="Impact ou fissure ?"
              help="Un éclat se répare souvent. Une fissure impose un remplacement."
              options={[...DAMAGES]}
              value={damage}
              onChange={(v) => {
                markCorrected("service");
                markCorrected("damage");
                setDamage(v);
              }}
            />
          )}
          <FieldError errors={errorsFor("service")} />

          <p className="mt-4 text-[0.9375rem] text-[var(--color-muted)]">
            Vous préférez appeler ?{" "}
            <a
              href={telHref}
              className="tnum font-semibold text-[var(--color-accent)] underline underline-offset-4"
            >
              {business.phone.display}
            </a>
          </p>
        </div>

        {/* ── Étape 2 — véhicule et assurance ─────────────────────────────── */}
        <div className={step === 2 ? "space-y-6" : "hidden"}>
          {/* Marque au choix, puis modèle (ADR-049). La marque dans une
              liste native : sur un téléphone elle ouvre le sélecteur du
              système, elle est accessible sans un octet de JavaScript, et on
              ne tape pas « Mercédès » à côté de « Mercedes-Benz ».
              Les deux champs sont recomposés en un seul `vehicle` : le
              serveur et les e-mails n'ont pas à connaître ce découpage. */}
          <div>
            <p className={labelCls}>Votre véhicule</p>
            <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
              C&apos;est lui qui détermine le pare-brise à commander.
            </p>
            <input type="hidden" name="vehicle" value={vehicle} />

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${uid}-brand`}
                  className="block text-[0.875rem] font-semibold text-[var(--color-muted)]"
                >
                  Marque
                </label>
                {/* Le chevron est redessiné : `appearance-none` retire celui
                    du navigateur, et sans lui la liste se lit comme un champ
                    de saisie — on ne pense pas à l'ouvrir. */}
                <div className="relative">
                  <select
                    id={`${uid}-brand`}
                    value={brand}
                    onChange={(e) => {
                      markCorrected("vehicle");
                      setBrand(e.target.value);
                    }}
                    className={`${inputCls} appearance-none bg-[var(--color-bg)] pr-11`}
                  >
                    <option value="">Choisir…</option>
                    {carBrands.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  <svg
                    aria-hidden="true"
                    width="13"
                    height="8"
                    viewBox="0 0 13 8"
                    fill="none"
                    stroke="var(--color-muted)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
                  >
                    <path d="M1 1.5 6.5 6.5 12 1.5" />
                  </svg>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${uid}-model`}
                  className="block text-[0.875rem] font-semibold text-[var(--color-muted)]"
                >
                  Modèle et année
                </label>
                <input
                  id={`${uid}-model`}
                  type="text"
                  autoComplete="off"
                  placeholder="Ex. 308, 2019"
                  value={model}
                  onChange={(e) => {
                    markCorrected("vehicle");
                    setModel(e.target.value);
                  }}
                  className={inputCls}
                />
              </div>
            </div>
            <FieldError errors={errorsFor("vehicle")} />
          </div>

          {/* L'équipement logé derrière le pare-brise (ADR-050). Deux
              pare-brise d'un même modèle ne sont pas le même article selon
              qu'il y a une caméra, un capteur de pluie ou un affichage tête
              haute : c'est la cause numéro un d'un déplacement pour rien.
              Posé seulement quand c'est le pare-brise qui est touché. */}
          {glazing === "pare-brise" && (
            <fieldset className="min-w-0">
              <legend className={labelCls}>
                Qu&apos;y a-t-il derrière votre pare-brise&nbsp;?
              </legend>
              <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
                Cochez ce que vous reconnaissez. Dans le doute, dites-le — on
                vérifiera ensemble.
              </p>
              <ul className="mt-3 space-y-2.5">
                {[
                  ...EQUIPMENT,
                  {
                    value: EQUIPMENT_UNKNOWN,
                    label: "Je ne sais pas",
                    hint: "C'est la réponse la plus fréquente",
                  },
                ].map((e) => {
                  const on = equipment.includes(e.value);
                  return (
                    <li key={e.value}>
                      <label
                        className={`flex min-h-[56px] cursor-pointer items-center gap-3.5 rounded-[var(--radius-card)] border-2 px-4 py-3 transition-colors duration-150 ${
                          on
                            ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                            : "border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-accent)] active:border-[var(--color-accent)]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          name="equipment"
                          value={e.value}
                          checked={on}
                          onChange={() => toggleEquipment(e.value)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`grid h-[22px] w-[22px] shrink-0 place-content-center rounded-[6px] border-2 ${
                            on
                              ? "border-[var(--color-accent)] bg-[var(--color-accent)]"
                              : "border-[var(--color-border-strong)]"
                          }`}
                        >
                          {on && (
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#ffffff"
                              strokeWidth="3.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 12.5 9 17.5 20 6.5" />
                            </svg>
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[1rem] font-bold leading-snug text-[var(--color-fg-strong)]">
                            {e.label}
                          </span>
                          <span className="mt-0.5 block text-[0.875rem] leading-snug text-[var(--color-muted)]">
                            {e.hint}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          )}

          <fieldset>
            <legend className={labelCls}>
              Avez-vous la garantie bris de glace à votre contrat ?
            </legend>
            <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
              Si oui, l&apos;intervention est réglée directement avec votre
              assurance et votre franchise est prise en charge. Si vous ne savez
              pas, ce n&apos;est pas grave : nous vérifierons avec vous.
            </p>
            <div className={`mt-2 grid gap-2 ${isModule ? "" : "sm:grid-cols-3"}`}>
              {[
                { v: "oui", t: "Oui" },
                { v: "non", t: "Non" },
                { v: "je ne sais pas", t: "Je ne sais pas" },
              ].map((opt) => (
                <label
                  key={opt.v}
                  className={`flex min-h-[52px] cursor-pointer items-center gap-2.5 rounded-[var(--radius-pill)] border-2 px-5 transition-colors duration-150 ${
                    insured === opt.v
                      ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                      : "border-[var(--color-border-strong)] bg-[var(--color-bg)] hover:border-[var(--color-accent)] active:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="insured"
                    value={opt.v}
                    checked={insured === opt.v}
                    onChange={() => {
                      markCorrected("insured");
                      setInsured(opt.v);
                    }}
                    className="h-5 w-5 accent-[var(--color-accent)]"
                  />
                  <span className="font-semibold text-[var(--color-fg-strong)]">
                    {opt.t}
                  </span>
                </label>
              ))}
            </div>
            <FieldError errors={errorsFor("insured")} />
          </fieldset>
        </div>

        {/* ── Étape 3 — coordonnées ───────────────────────────────────────── */}
        <div className={step === 3 ? "space-y-6" : "hidden"}>
          {/* Quand — sur le modèle de la référence (ADR-039). Ce n'est pas une
              réservation : les délais d'Express PB ne sont pas confirmés, donc
              le créneau reste un souhait, confirmé au téléphone. */}
          {/* `min-w-0` : un <fieldset> a une largeur minimale égale à son
              contenu (règle du navigateur). Sans ça, les 15 cartes étirent
              toute la page à ~1170 px au lieu de défiler dans la bande. */}
          <fieldset className="min-w-0">
            <div className="flex items-start justify-between gap-3">
              <legend className={labelCls}>
                Quand souhaitez-vous l&apos;intervention&nbsp;?
              </legend>
              {/* La bande déborde toujours : sans ces flèches, rien ne dit
                  qu'il y a d'autres jours derrière le bord. */}
              <div className="flex shrink-0 gap-1.5">
                <StripArrow
                  direction="left"
                  enabled={canScrollLeft}
                  onClick={() => nudgeStrip(-1)}
                />
                <StripArrow
                  direction="right"
                  enabled={canScrollRight}
                  onClick={() => nudgeStrip(1)}
                />
              </div>
            </div>
            <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
              Nous confirmons le créneau avec vous par téléphone.
            </p>
            <div
              ref={stripRef}
              onScroll={syncStripArrows}
              className="-mx-1 mt-3 flex snap-x gap-2 overflow-x-auto px-1 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <DayCard
                selected={date === ""}
                onSelect={() => setDate("")}
                label="Dès que possible"
              />
              {days.map((d) => (
                <DayCard
                  key={d.value}
                  selected={date === d.value}
                  onSelect={() => setDate(d.value)}
                  day={d}
                />
              ))}
            </div>
            <FieldError errors={errorsFor("date")} />
          </fieldset>

          <div className={`grid gap-6 ${isModule ? "" : "sm:grid-cols-2"}`}>
            <div>
              <label htmlFor={`${uid}-name`} className={labelCls}>
                Votre nom
              </label>
              <input
                id={`${uid}-name`}
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  markCorrected("name");
                  setName(e.target.value);
                }}
                className={inputCls}
              />
              <FieldError errors={errorsFor("name")} />
            </div>
            <div>
              <label htmlFor={`${uid}-phone`} className={labelCls}>
                Votre téléphone
              </label>
              <input
                id={`${uid}-phone`}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="06 00 00 00 00"
                value={phone}
                onChange={(e) => {
                  markCorrected("phone");
                  setPhone(e.target.value);
                }}
                className={`${inputCls} tnum`}
              />
              <FieldError errors={errorsFor("phone")} />
            </div>
          </div>

          {/* Adresse d'intervention — complétée automatiquement (ADR-040).
              Elle remplace « Votre ville » : la ville en est extraite et part
              dans un champ caché, donc rien n'est demandé deux fois. */}
          <div>
            <label htmlFor={`${uid}-address`} className={labelCls}>
              Adresse d&apos;intervention
            </label>
            <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
              Domicile, travail, parking — là où se trouve le véhicule.
            </p>
            <AddressField
              id={`${uid}-address`}
              name="address"
              cityName="city"
              value={address}
              invalid={Boolean(errorsFor("address"))}
              onChange={(v) => {
                markCorrected("address");
                setAddress(v);
              }}
              onPick={() => markCorrected("address")}
              className={inputCls}
            />
            <FieldError errors={errorsFor("address")} />
          </div>

          <div className={`grid gap-6 ${isModule ? "" : "sm:grid-cols-2"}`}>
            <div>
              <label htmlFor={`${uid}-insurer`} className={labelCls}>
                Votre assurance{" "}
                <span className="font-normal text-[var(--color-muted)]">
                  (facultatif)
                </span>
              </label>
              {/* Les assureurs courants en un toucher, et la suite proposée
                  dès deux lettres (ADR-061). */}
              <InsurerField
                id={`${uid}-insurer`}
                name="insurer"
                value={insurer}
                invalid={Boolean(errorsFor("insurer"))}
                onChange={(v) => {
                  markCorrected("insurer");
                  setInsurer(v);
                }}
                className={inputCls}
              />
              <FieldError errors={errorsFor("insurer")} />
            </div>
            <div>
              <label htmlFor={`${uid}-email`} className={labelCls}>
                Votre e-mail
              </label>
              <input
                id={`${uid}-email`}
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Pour suivre votre demande en ligne"
                value={email}
                onChange={(e) => {
                  markCorrected("email");
                  setEmail(e.target.value);
                }}
                className={inputCls}
              />
              {/* Ce que l'adresse apporte, dit simplement (ADR-068). */}
              <p className="mt-1.5 text-[0.875rem] leading-snug text-[var(--color-muted)]">
                Vous recevez une confirmation, et vous suivez votre demande
                dans « Mon suivi ».
              </p>
              <FieldError errors={errorsFor("email")} />
            </div>
          </div>

          {/* Parrainage (ADR-068) : replié, c'est l'exception. Ouvert
              d'office si une erreur le concerne ou s'il est déjà rempli. */}
          {activeOffers.some((o) => o.id === "parrainage") && (
          <details
            className="rs-cond"
            open={Boolean(referrer || errorsFor("referrer"))}
          >
            <summary className="rs-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[1rem] font-semibold text-[var(--color-accent)]">
              Quelqu&apos;un vous a recommandé Express PB&nbsp;?
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="rs-cond-chevron"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <label htmlFor={`${uid}-referrer`} className={`${labelCls} mt-2`}>
              Son code de parrainage ou son e-mail
            </label>
            <p className="mt-1 text-[0.9375rem] text-[var(--color-muted)]">
              Votre parrain reçoit 100&nbsp;€ une fois votre vitrage remplacé.
            </p>
            <input
              id={`${uid}-referrer`}
              name="referrer"
              type="text"
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              value={referrer}
              onChange={(e) => {
                markCorrected("referrer");
                setReferrer(e.target.value);
              }}
              className={inputCls}
            />
            <FieldError errors={errorsFor("referrer")} />
          </details>
          )}

          <div>
            <label htmlFor={`${uid}-message`} className={labelCls}>
              Autre chose à nous dire ?{" "}
              <span className="font-normal text-[var(--color-muted)]">
                (facultatif)
              </span>
            </label>
            <textarea
              id={`${uid}-message`}
              name="message"
              rows={4}
              value={message}
              onChange={(e) => {
                markCorrected("message");
                setMessage(e.target.value);
              }}
              className={`${inputCls} py-2.5`}
              placeholder="Caméra derrière le pare-brise, accès au véhicule, horaires…"
            />
            <FieldError errors={errorsFor("message")} />
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem] leading-relaxed text-[var(--color-fg)]">
              <input
                type="checkbox"
                name="consent"
                checked={consent}
                onChange={(e) => {
                  markCorrected("consent");
                  setConsent(e.target.checked);
                }}
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
              />
              <span>
                J&apos;accepte qu&apos;Express PB utilise ces informations pour me
                rappeler au sujet de cette demande.{" "}
                <Link
                  href="/mentions-legales#donnees"
                  className="font-semibold text-[var(--color-accent)] underline underline-offset-4"
                >
                  Comment vos données sont utilisées
                </Link>
                .
              </span>
            </label>
            <FieldError errors={errorsFor("consent")} />
          </div>

          {!enabled && (
            <Todo label="Formulaire pas encore branché">
              L&apos;envoi n&apos;est pas encore configuré :{" "}
              <strong>votre demande ne serait pas transmise</strong>. Utilisez
              le téléphone ou WhatsApp — c&apos;est le moyen sûr d&apos;être
              rappelé.
            </Todo>
          )}
        </div>

        {/* ── Message global ──────────────────────────────────────────────── */}
        {state.status === "error" && state.message && !allCorrected && (
          <div
            ref={alertRef}
            role="alert"
            className="mt-6 rounded-[var(--radius-card)] border-2 border-[var(--color-error)] bg-[var(--color-bg)] px-4 py-3 text-[1rem] font-medium text-[var(--color-error)]"
          >
            {state.message}
            {!enabled && (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <CallButton variant="secondary" label="" showNumber />
                <WhatsAppButton />
              </div>
            )}
          </div>
        )}

        {/* ── Navigation ───────────────────────────────────────────────────
               Rendue **dès l'étape 1**. Avant ADR-050, l'étape 1 était une
               carte unique qui enchaînait toute seule au clic : il n'y avait
               donc aucun bouton. Depuis qu'elle pose deux questions, plus
               rien ne faisait avancer — le module du hero était un cul-de-sac
               (corrigé le 2026-10-30). */}
        {
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {step > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  goToStep(step - 1);
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[var(--radius-pill)] border-2 border-[var(--color-border-strong)] bg-[var(--color-bg)] px-6 text-[1.0625rem] font-semibold text-[var(--color-fg)] transition-colors duration-150 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] active:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)] active:text-[var(--color-accent-dark)]"
              >
                Retour
              </button>
            )}
            {step < 3 ? (
              <button
                key="next"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  if (stepValid) goToStep(step + 1);
                }}
                aria-disabled={!stepValid}
                className={`inline-flex min-h-[48px] flex-1 items-center justify-center rounded-[var(--radius-pill)] px-6 text-[1.0625rem] font-semibold transition-colors duration-150 ${
                  stepValid
                    ? "bg-[var(--color-accent)] text-white shadow-[0_10px_24px_-10px_rgb(194_65_12_/_0.6)] hover:bg-[var(--color-accent-dark)] active:bg-[var(--color-accent-dark)]"
                    : "cursor-not-allowed bg-[var(--color-border)] text-[var(--color-muted)]"
                }`}
              >
                Continuer
              </button>
            ) : (
              /* `key` : voir plus haut — ce bouton ne doit jamais être le
                 même nœud DOM que « Continuer ».
                 L'état inactif est calculé, pas confié à la variante
                 `disabled:` : deux utilitaires de fond sur un même élément,
                 c'est la feuille de styles qui tranche, et un bouton d'envoi
                 qui a l'air actif alors qu'il n'envoie rien est exactement
                 ce que ce site s'interdit. */
              <button
                key="send"
                type="submit"
                disabled={pending || !enabled}
                className={`inline-flex min-h-[48px] flex-1 items-center justify-center rounded-[var(--radius-pill)] px-6 text-[1.0625rem] font-semibold transition-colors duration-150 ${
                  enabled && !pending
                    ? "bg-[var(--color-accent)] text-white shadow-[0_10px_24px_-10px_rgb(194_65_12_/_0.6)] hover:bg-[var(--color-accent-dark)] active:bg-[var(--color-accent-dark)]"
                    : "cursor-not-allowed bg-[var(--color-border)] text-[var(--color-muted)]"
                }`}
              >
                {pending ? "Envoi en cours…" : "Envoyer ma demande"}
              </button>
            )}
          </div>
        }

        {step < 3 && !stepValid && (
          <p className="mt-3 text-[0.9375rem] text-[var(--color-muted)]">
            {step === 1 && glazing === "pare-brise"
              ? "Indiquez s’il s’agit d’un impact ou d’une fissure pour continuer."
              : step === 1
                ? "Choisissez le vitrage touché pour continuer."
                : "Complétez cette étape pour continuer."}
          </p>
        )}
      </form>
    </Shell>
  );
}

/**
 * Flèche de défilement de la bande de dates (ADR-039).
 *
 * Confort de souris et de doigt : au clavier, les flèches du clavier passent
 * déjà d'une carte à l'autre et la font venir à l'écran. Elle reste donc hors
 * du parcours de tabulation, mais garde son libellé pour les lecteurs
 * d'écran qui explorent la page.
 */
function StripArrow({
  direction,
  enabled,
  onClick,
}: {
  direction: "left" | "right";
  enabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      disabled={!enabled}
      aria-label={direction === "left" ? "Jours précédents" : "Jours suivants"}
      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors duration-150 ${
        enabled
          ? "border-[var(--color-border-strong)] bg-[var(--color-bg)] text-[var(--color-accent)] hover:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)]"
          : "cursor-not-allowed border-[var(--color-border)] text-[var(--color-border-strong)]"
      }`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={direction === "left" ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
      </svg>
    </button>
  );
}

/**
 * Une carte de la bande de dates : jour abrégé, quantième en grand, mois.
 * Neutre au repos, franchement bleue au choix comme le reste du module
 * (ADR-029). Le bouton radio porte le libellé complet pour les lecteurs
 * d'écran — « mer 28 oct » n'est pas une date dite à voix haute.
 */
function DayCard({
  selected,
  onSelect,
  day,
  label,
}: {
  selected: boolean;
  onSelect: () => void;
  day?: DayOption;
  label?: string;
}) {
  const spoken = day
    ? new Date(`${day.value}T12:00:00`).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : (label ?? "");

  return (
    <label
      className={`flex min-h-[72px] shrink-0 cursor-pointer snap-start flex-col items-center justify-center rounded-[var(--radius-btn)] border-2 px-3 text-center transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--color-accent)] ${
        day ? "w-[68px]" : "w-[104px]"
      } ${
        selected
          ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-dark)]"
          : "border-[var(--color-border-strong)] bg-[var(--color-bg)] text-[var(--color-fg)] hover:border-[var(--color-accent)] active:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)]"
      }`}
    >
      <input
        type="radio"
        name="date"
        value={day ? day.value : ""}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />
      <span className="sr-only">{spoken}</span>
      {day ? (
        <span aria-hidden="true">
          <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]">
            {day.weekday}
          </span>
          <span className="tnum block text-[1.375rem] font-bold leading-tight">
            {day.day}
          </span>
          <span className="block text-[0.75rem] text-[var(--color-muted)]">
            {day.month}
          </span>
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="text-[0.9375rem] font-semibold leading-snug"
        >
          Dès que
          <br />
          possible
        </span>
      )}
    </label>
  );
}

/**
 * Bandeau de réassurance en pied de module (ADR-031, revu par ADR-034).
 *
 * Il ne redit pas le titre : les 0 € y sont depuis ADR-033. Il porte ce qui
 * décide encore à commencer — la franchise, le calibrage, les véhicules —
 * chaque promesse avec sa condition juste à côté.
 *
 * La franchise est une offre commerciale : elle passe par `offers.ts` et
 * disparaît si `offersEnabled` tombe à false (ADR-011).
 */
function ModuleReassurance() {
  const franchise = activeOffers.some((o) => o.id === "prise-en-charge");

  const items = [
    franchise && {
      label: "Franchise offerte",
      detail: "si le bris de glace est à votre contrat",
    },
    {
      label: "Recalibrage ADAS",
      detail: "caméra recalibrée après la pose",
    },
    {
      label: "Toutes marques",
      detail: "voitures, utilitaires, anciens",
    },
  ].filter(Boolean) as { label: string; detail: string }[];

  return (
    <ul className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
      {items.map((item, i) => (
        <li
          key={item.label}
          className={`flex items-baseline gap-2.5 ${i > 0 ? "mt-2.5" : ""}`}
        >
          <Check className="h-[18px] w-[18px] self-start" />
          <span className="min-w-0">
            <span className="font-bold text-[var(--color-fg-strong)]">
              {item.label}
            </span>{" "}
            <span className="text-[0.9375rem] text-[var(--color-muted)]">
              — {item.detail}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ── Habillage ──────────────────────────────────────────────────────────── */

function Shell({
  isModule,
  step,
  topRef,
  children,
}: {
  isModule: boolean;
  step: number;
  topRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  /**
   * Le scan passe sur le module quand il entre vraiment dans le champ
   * (ADR-028). Seuil a 55 % : sur un telephone, le module est deja visible a
   * un tiers au chargement, et on ne veut pas que son scan parte en meme temps
   * que celui de la vitre du titre. Une seule fois, puis on se deconnecte.
   *
   * Un IntersectionObserver plutot qu une librairie de mouvement : il ne
   * s agit que de poser une classe, et ce sont 15 lignes contre un paquet
   * entier dans le chemin du LCP.
   */
  useEffect(() => {
    if (!isModule) return;
    const el = topRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("is-scanning");
            io.disconnect();
          }
        }
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isModule, topRef]);

  if (isModule) {
    return (
      <div
        ref={topRef}
        id="demande"
        className="module-glass module-lift relative scroll-mt-[104px] overflow-hidden md:scroll-mt-28 rounded-[1.25rem] bg-[var(--color-bg)] ring-2 ring-[var(--color-accent)]"
      >
        {/* Bandeau bleu plein : blanc dessus mesuré à 5.82:1 */}
        <div className="bg-[var(--color-accent)] px-5 pb-3.5 pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[1.0625rem] font-bold text-white">
              Votre demande
            </p>
            <p className="tnum rounded-[var(--radius-pill)] bg-[var(--color-navy)] px-2.5 py-0.5 text-[0.8125rem] font-bold text-white">
              <span aria-hidden="true">{step}/3</span>
              <span className="sr-only">Étape {step} sur 3</span>
            </p>
          </div>
          <div
            className="mt-3 flex gap-1.5"
            role="presentation"
            aria-hidden="true"
          >
            {[1, 2, 3].map((i) => (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                  i <= step ? "bg-white" : "bg-white/30"
                }`}
              />
            ))}
          </div>
        </div>
        <div className="px-5 pb-5 pt-5">{children}</div>

        {/* Bandeau de réassurance en pied de module, à l'étape du choix
            seulement : c'est un argument pour commencer, pas pour remplir
            (ADR-031). Chaque promesse porte sa condition juste à côté. */}
        {step === 1 && <ModuleReassurance />}
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-4">
      {/* Repère d'avancement — lu correctement par un lecteur d'écran */}
      <ol className="mb-8 flex items-center gap-2" aria-label="Étapes">
        {STEPS.map((s) => {
          const done = s.n < step;
          const current = s.n === step;
          return (
            <li key={s.n} className="flex flex-1 items-center gap-2">
              <span
                aria-current={current ? "step" : undefined}
                className={`tnum inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[0.9375rem] font-bold ${
                  current
                    ? "bg-[var(--color-accent)] text-white"
                    : done
                      ? "bg-[var(--color-fg)] text-white"
                      : "border-2 border-[var(--color-border-strong)] text-[var(--color-muted)]"
                }`}
              >
                {s.n}
              </span>
              <span
                className={`hidden text-[0.9375rem] sm:inline ${
                  current
                    ? "font-semibold text-[var(--color-fg-strong)]"
                    : "text-[var(--color-muted)]"
                }`}
              >
                {s.label}
              </span>
              {s.n < 3 && (
                <span
                  aria-hidden="true"
                  className="ml-1 h-px flex-1 bg-[var(--color-border)]"
                />
              )}
            </li>
          );
        })}
      </ol>
      {children}
    </div>
  );
}
