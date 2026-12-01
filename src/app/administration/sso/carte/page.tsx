import { adminData, adminNow, isAdmin } from "@/lib/admin-data";
import { adminCard, ownerFromCard } from "@/lib/suivi-store";
import { HOME } from "../admin-shared";
import { AdminNotice, CarteView, type SearchParams, one } from "../AdminViews";

export default async function CartePage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;
  const card = one(sp.c) ?? "";
  const holder = ownerFromCard(card);
  if (!holder) {
    return (
      <>
        <h1 className="rs-a-title">Carte non reconnue</h1>
        <p className="rs-a-summary">Ce QR code n&apos;est pas une carte Express PB.</p>
      </>
    );
  }
  const view = adminCard(await adminData(), holder);
  return (
    <>
      <AdminNotice sp={sp} />
      <CarteView
        card={card}
        holder={view.name}
        credits={view.credits}
        rewards={view.rewards}
        pending={view.pending}
        retour={`${HOME}/carte?c=${encodeURIComponent(card)}`}
        now={adminNow()}
      />
    </>
  );
}
