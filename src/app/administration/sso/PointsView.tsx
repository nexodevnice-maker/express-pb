import { loyalty, loyaltyEuros } from "@/data/offers";
import { PARIS } from "@/lib/admin-time";
import { cardToken, creditPoints, isManualCredit, loyaltyState, NO_EMAIL, type AdminData } from "@/lib/suivi-store";
import { ClientsList, type ClientRow } from "./ClientsList";
import { Empty, FIDELITE_TABS, Head, Instrument, SectionHead, SubNav } from "./AdminViews";

const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { timeZone: PARIS, day: "numeric", month: "short" });
const modeLabel = (id: string) => loyalty.rewardModes.find((m) => m.id === id)?.label ?? id;

/**
 * Les points (ADR-104) : ce qui circule, ce qui est dû, chaque client et son
 * solde, et le journal de tous les mouvements. Ajouter ou retirer des points se
 * fait sur la carte du client, d'un toucher depuis la liste.
 */
export function PointsView({ data, now }: { data: AdminData; now: number }) {
  const month = new Date(now).toISOString().slice(0, 7);
  const rewardsOf = new Map<string, typeof data.rewards>();
  for (const r of data.rewards) rewardsOf.set(r.owner, [...(rewardsOf.get(r.owner) ?? []), r]);

  const owners = new Set<string>([...data.contacts.keys(), ...data.credits.keys()]);
  owners.delete(NO_EMAIL);
  const clients: ClientRow[] = [...owners]
    .map((owner) => {
      const credits = data.credits.get(owner) ?? [];
      const balance = loyaltyState(credits, (rewardsOf.get(owner) ?? []).map((r) => r.reward), now).balance;
      const contact = data.contacts.get(owner);
      return {
        card: cardToken(owner),
        name: contact?.name || "Client",
        email: contact?.email ?? "",
        balance,
        euros: loyaltyEuros(balance),
        validated: credits.filter((c) => !isManualCredit(c)).length,
      };
    })
    .sort((a, b) => b.balance - a.balance || b.validated - a.validated || a.name.localeCompare(b.name));

  const allCredits = [...data.credits].flatMap(([owner, list]) => list.map((c) => ({ owner, c })));
  const circulating = clients.reduce((sum, c) => sum + c.balance, 0);
  const owed = data.rewards.filter((r) => !r.reward.paidAt).reduce((sum, r) => sum + r.reward.points, 0);
  const referralsThisMonth = allCredits.filter(({ c }) => !isManualCredit(c) && c.at.startsWith(month)).length;
  const manualThisMonth = allCredits.filter(({ c }) => isManualCredit(c) && c.at.startsWith(month)).length;

  const journal = [
    ...allCredits.map(({ owner, c }) => ({
      key: `${owner}-${c.key}`,
      at: c.at,
      who: data.contacts.get(owner)?.name ?? "Client",
      what: isManualCredit(c) ? (c.reason ?? "Ajustement") : `Parrainage : ${c.filleulName}`,
      delta: creditPoints(c),
    })),
    ...data.rewards.map((r) => ({
      key: `${r.owner}-${r.reward.id}`,
      at: r.reward.at,
      who: r.name ?? "Client",
      what: `${modeLabel(r.reward.mode)}${r.reward.paidAt ? ", remis" : ", à remettre"}`,
      delta: -r.reward.points,
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 20);

  return (
    <div className="rs-a-cockpit">
      <div>
        <Head
          kicker="Fidélité"
          title="Points"
          summary={`1 parrainage = ${loyalty.pointsPerClient} points = ${loyaltyEuros(loyalty.pointsPerClient)}. Touchez un client pour ajouter ou retirer des points, avec un motif.`}
        />
        <SubNav tabs={FIDELITE_TABS} current="points" />
      </div>

      <nav className="rs-a-instruments rs-a-instruments--four" aria-label="Indicateurs">
        <Instrument label="En circulation" value={circulating} suffix=" pts" sub={`soit ${loyaltyEuros(circulating)}`} />
        <Instrument href="/administration/sso/remises" label="À remettre" value={owed * loyalty.eurosPerPoint} suffix={" €"} sub={owed ? "demandés par les parrains" : "rien à remettre"} tone={owed ? "hot" : undefined} />
        <Instrument label="Parrainages" value={referralsThisMonth} sub="validés ce mois-ci" />
        <Instrument label="Gestes à la main" value={manualThisMonth} sub="ce mois-ci" />
      </nav>

      <div className="rs-a-columns">
        <section className="rs-a-section">
          <SectionHead title="Les clients" count={clients.length} />
          <ClientsList clients={clients} />
        </section>
        <section className="rs-a-section">
          <SectionHead title="Derniers mouvements" count={journal.length} />
          {journal.length === 0 ? (
            <Empty title="Aucun mouvement pour le moment" text="Chaque parrainage, geste, retrait ou remise apparaît ici." />
          ) : (
            <ul className="rs-a-card rs-a-journal">
              {journal.map((j) => (
                <li key={j.key} className="rs-a-jrow">
                  <span className="rs-a-jwhat">
                    <b>{j.who}</b>
                    <span>{j.what} · {day(j.at)}</span>
                  </span>
                  <span className="rs-a-delta tnum" data-sign={j.delta > 0 ? "plus" : "minus"}>
                    {j.delta > 0 ? `+${j.delta}` : `−${Math.abs(j.delta)}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
