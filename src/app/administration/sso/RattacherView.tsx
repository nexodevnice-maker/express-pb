import { loyalty, loyaltyEuros } from "@/data/offers";
import { PARIS } from "@/lib/admin-time";
import { NO_EMAIL, type AdminData } from "@/lib/suivi-store";
import { dossierHref, plural, STATUS } from "./admin-shared";
import { Empty, Head, SectionHead } from "./AdminViews";
import { LinkForm, type LinkPerson } from "./LinkForm";
import Link from "next/link";

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { timeZone: PARIS, day: "numeric", month: "short" });

/**
 * La rubrique « Rattacher » (ADR-105) : relier une personne à celle qui l'a
 * recommandée et possède un compte, quand le lien n'a pas été fait sur le site.
 */
export function RattacherView({ data }: { data: AdminData }) {
  const orphans = data.rows.filter((r) => !r.demande.referrer && r.demande.status !== "annulee");
  const demandes: LinkPerson[] = orphans.map(({ demande: d }) => ({
    value: `${d.owner}|${d.id}`,
    name: d.name,
    detail: [d.serviceLabel, d.city, d.plate, STATUS[d.status].label].filter(Boolean).join(" · "),
  }));
  const accounts: LinkPerson[] = [...data.contacts]
    .filter(([owner, c]) => owner !== NO_EMAIL && c.email)
    .map(([owner, c]) => {
      const n = (data.credits.get(owner) ?? []).filter((x) => x.points === undefined).length;
      return { value: owner, name: c.name || "Client", detail: `${c.email}${n ? ` · ${plural(n, "parrainage", "parrainages")}` : ""}` };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const linked = data.rows
    .filter((r) => r.demande.referrer)
    .sort((a, b) => b.demande.createdAt.localeCompare(a.demande.createdAt))
    .slice(0, 10);

  return (
    <div className="rs-a-cockpit">
      <Head
        kicker="Rattachements"
        title="Rattacher"
        summary={`Une personne recommandée qui n'a pas utilisé le lien ni le code ? Rattachez-la ici au titulaire du compte : 1 parrainage = ${loyalty.pointsPerClient} points = ${loyaltyEuros(loyalty.pointsPerClient)}, à l'intervention faite.`}
      />
      <LinkForm demandes={demandes} accounts={accounts} />
      <section className="rs-a-section">
        <SectionHead title="Derniers rattachements" count={linked.length} />
        {linked.length === 0 ? (
          <Empty title="Aucun rattachement pour le moment" text="Chaque demande reliée à un parrain apparaît ici." />
        ) : (
          <ul className="rs-a-card rs-a-journal">
            {linked.map((r) => (
              <li key={r.demande.id}>
                <Link href={dossierHref(r.demande)} className="rs-a-jrow rs-a-jrow--link">
                  <span className="rs-a-jwhat">
                    <b>{r.demande.name} → {r.parrainName}</b>
                    <span>{r.demande.serviceLabel} · {day(r.demande.createdAt)} · {STATUS[r.demande.status].label}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
