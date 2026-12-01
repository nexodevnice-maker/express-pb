"use client";

import Link from "next/link";
import { useState } from "react";
import { FORGOTTEN_AFTER_MS } from "@/data/admin";
import type { OverviewRow } from "@/lib/suivi-store";
import { dossierHref, Plate, plural, pointsValue, State } from "./admin-shared";

const short = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

const FILTERS: { id: string; label: string }[] = [
  { id: "", label: "Toutes" },
  { id: "recue", label: "À confirmer" },
  { id: "confirmee", label: "Rendez-vous fixés" },
  { id: "realisee", label: "Faites" },
  { id: "annulee", label: "Annulées" },
];

const fold = (v: string) =>
  v.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s.-]/g, "").toLowerCase();

/**
 * Les demandes (ADR-081). Filtres et recherche s'exécutent ici, sans aller au
 * serveur : la réponse est immédiate.
 */
export function DemandesList({ rows, statut = "", now }: { rows: OverviewRow[]; statut?: string; now: number }) {
  const [filter, setFilter] = useState(statut);
  const [query, setQuery] = useState("");
  const [opening, setOpening] = useState("");

  const needle = fold(query);
  const shown = rows.filter((r) => {
    const d = r.demande;
    if (filter && d.status !== filter) return false;
    if (!needle) return true;
    return fold([d.name, d.plate, d.phone, d.city, d.vehicle, d.email].filter(Boolean).join(" ")).includes(needle);
  });

  return (
    <>
      <div className="mt-5 flex max-w-xl items-center justify-between gap-3">
        <label htmlFor="admin-q" className="sr-only">Rechercher</label>
        <input
          id="admin-q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nom, plaque, ville"
          className="rs-a-input"
        />
        <span className="rs-a-total tnum shrink-0">{plural(shown.length, "affichée", "affichées")}</span>
      </div>
      <div role="group" aria-label="Filtrer par état" className="rs-a-filters">
        {FILTERS.map((f) => (
          <button
            key={f.id || "toutes"}
            type="button"
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className="rs-a-filter"
          >
            {f.label}
            <span className="rs-a-fcount tnum">
              {f.id ? rows.filter((r) => r.demande.status === f.id).length : rows.length}
            </span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="rs-a-empty mt-5">
          <p className="font-semibold text-[var(--color-fg-strong)]">Aucune demande dans cette vue</p>
          <p>Changez de filtre, ou cherchez autre chose.</p>
        </div>
      ) : (
        <div className="rs-a-table">
          <div className="rs-a-thead" aria-hidden="true">
            <span>Plaque</span>
            <span>Client</span>
            <span>Intervention</span>
            <span>Créneau</span>
            <span>Parrainage</span>
            <span>État</span>
          </div>
          <ul>
            {shown.map((r) => {
              const d = r.demande;
              const pts = pointsValue(r);
              const late = d.status === "recue" && now - new Date(d.createdAt).getTime() >= FORGOTTEN_AFTER_MS;
              return (
                <li key={d.id}>
                  <Link
                    href={dossierHref(d)}
                    prefetch={false}
                    onClick={() => setOpening(d.id)}
                    data-opening={opening === d.id || undefined}
                    data-late={late || undefined}
                    className="rs-a-row"
                  >
                    <span className="rs-a-cplate"><Plate value={d.plate} /></span>
                    <span className="rs-a-cwho">
                      <b>{d.name}</b>
                      <small>{d.city ?? d.phone}</small>
                    </span>
                    <span className="rs-a-cwhat">
                      {d.serviceLabel}
                      <small>{d.vehicle}</small>
                    </span>
                    <span className="rs-a-cslot">
                      {d.appointment ? (
                        <>
                          {short(d.appointment.date)}
                          <small>{d.appointment.time ? d.appointment.time.replace(":", " h ") : "heure à fixer"}</small>
                        </>
                      ) : (
                        <>
                          {d.wantedDate ? short(d.wantedDate) : "Dès que possible"}
                          <small>souhait du client</small>
                        </>
                      )}
                    </span>
                    <span className="rs-a-cpts">
                      {pts.head}
                      <small>{pts.sub}</small>
                    </span>
                    <span className="rs-a-cstate">
                      <State status={d.status} />
                      {late && <small className="rs-a-latetag">Sans réponse</small>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
