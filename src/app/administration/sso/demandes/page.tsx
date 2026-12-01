import { adminData, adminNow, isAdmin } from "@/lib/admin-data";
import { AdminNotice, DOSSIER_TABS, Head, SubNav, type SearchParams, one } from "../AdminViews";
import { DemandesList } from "../DemandesList";

export default async function DemandesPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;
  const { rows } = await adminData();
  return (
    <>
      <AdminNotice sp={sp} />
      <Head kicker="Dossiers" title="Demandes" />
      <SubNav tabs={DOSSIER_TABS} current="demandes" />
      <DemandesList rows={rows} statut={one(sp.statut)} now={adminNow()} />
    </>
  );
}
