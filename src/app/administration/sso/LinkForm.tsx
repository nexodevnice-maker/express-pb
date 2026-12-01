"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { linkAction } from "./actions";

export type LinkPerson = { value: string; name: string; detail: string };

const fold = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function Submit({ label, disabled }: { label: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} aria-busy={pending} className="rs-a-btn rs-a-btn--main w-full disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? "Un instant…" : label}
    </button>
  );
}

/** Une liste à chercher, une seule personne choisie. La recherche répond tout de suite. */
function Picker({ name, legend, placeholder, people, value, onChange, empty }: {
  name: string;
  legend: string;
  placeholder: string;
  people: LinkPerson[];
  value: string;
  onChange: (v: string) => void;
  empty: string;
}) {
  const [query, setQuery] = useState("");
  const needle = fold(query.trim());
  const shown = (needle ? people.filter((p) => fold(`${p.name} ${p.detail}`).includes(needle)) : people).slice(0, 40);
  return (
    <fieldset className="rs-a-card rs-a-pad rs-a-picker">
      <legend className="rs-a-stitle">{legend}</legend>
      <label className="sr-only" htmlFor={`${name}-q`}>{placeholder}</label>
      <input id={`${name}-q`} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={placeholder} className="rs-a-input mt-3" />
      {shown.length === 0 ? (
        <p className="rs-a-lanenone">{empty}</p>
      ) : (
        <div className="rs-a-pick" role="radiogroup" aria-label={legend}>
          {shown.map((p) => (
            <label key={p.value} data-on={value === p.value || undefined}>
              <input type="radio" name={name} value={p.value} checked={value === p.value} onChange={() => onChange(p.value)} className="sr-only" />
              <span className="rs-a-avatar rs-a-avatar--small" aria-hidden="true">{p.name.charAt(0).toUpperCase()}</span>
              <span className="rs-a-jwhat">
                <b>{p.name}</b>
                <span>{p.detail}</span>
              </span>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

/**
 * Rattacher une personne à celle qui l'a recommandée (ADR-105) : à gauche la
 * demande sans parrain, à droite le titulaire d'un compte. Le bouton dit qui va
 * à qui avant de valider ; le serveur revérifie tout.
 */
export function LinkForm({ demandes, accounts }: { demandes: LinkPerson[]; accounts: LinkPerson[] }) {
  const [demande, setDemande] = useState("");
  const [parrain, setParrain] = useState("");
  const who = demandes.find((d) => d.value === demande);
  const to = accounts.find((a) => a.value === parrain);
  const same = Boolean(who && to && demande.split("|")[0] === parrain);
  const label = !who ? "Choisissez la personne" : !to ? "Choisissez le titulaire du compte" : same ? "Une personne ne se parraine pas elle-même" : `Rattacher ${who.name} à ${to.name}`;
  return (
    <form action={linkAction} className="rs-a-form">
      <input type="hidden" name="retour" value="/administration/sso/rattacher" />
      <div className="rs-a-columns rs-a-columns--even">
        <Picker name="demande" legend="1. La personne" placeholder="Nom, ville, plaque" people={demandes} value={demande} onChange={setDemande} empty="Aucune demande sans parrain." />
        <Picker name="parrain" legend="2. Rattachée à" placeholder="Nom ou e-mail du titulaire" people={accounts} value={parrain} onChange={setParrain} empty="Aucun compte trouvé." />
      </div>
      <div className="rs-a-linkbar">
        <Submit label={label} disabled={!who || !to || same} />
        <p className="rs-a-hint">Intervention déjà faite : les points s&apos;ajoutent tout de suite et le titulaire est prévenu. Sinon, ils viendront à « Intervention faite ». Une demande déjà rattachée ne change jamais de parrain.</p>
      </div>
    </form>
  );
}
