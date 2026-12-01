"use client";

import Link from "next/link";
import { useState } from "react";
import { HOME, plural } from "./admin-shared";

export type ClientRow = { card: string; name: string; email: string; balance: number; euros: string; validated: number };

const fold = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Tous les clients connus, avec leur solde. La recherche répond tout de suite, sans aller au serveur. */
export function ClientsList({ clients }: { clients: ClientRow[] }) {
  const [query, setQuery] = useState("");
  const needle = fold(query.trim());
  const shown = needle ? clients.filter((c) => fold(`${c.name} ${c.email}`).includes(needle)) : clients;
  return (
    <>
      <div className="flex items-center gap-3">
        <label htmlFor="points-q" className="sr-only">Rechercher un client</label>
        <input
          id="points-q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nom ou e-mail du client"
          className="rs-a-input"
        />
        <span className="rs-a-total tnum shrink-0">{plural(shown.length, "client", "clients")}</span>
      </div>
      {shown.length === 0 ? (
        <div className="rs-a-empty mt-4">
          <p className="font-semibold text-[var(--color-fg-strong)]">Aucun client trouvé</p>
          <p>Un client apparaît ici dès sa première demande ou son code de parrainage.</p>
        </div>
      ) : (
        <ul className="rs-a-card rs-a-journal mt-4">
          {shown.slice(0, 60).map((c) => (
            <li key={c.card}>
              <Link href={`${HOME}/carte?c=${encodeURIComponent(c.card)}`} className="rs-a-jrow rs-a-jrow--link">
                <span className="rs-a-avatar" aria-hidden="true">{c.name.charAt(0).toUpperCase()}</span>
                <span className="rs-a-jwhat">
                  <b>{c.name}</b>
                  <span>{c.email || "sans e-mail"}{c.validated ? ` · ${plural(c.validated, "parrainage", "parrainages")}` : ""}</span>
                </span>
                <span className="rs-a-pbal tnum">
                  {c.balance} pts
                  <small>{c.euros}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
