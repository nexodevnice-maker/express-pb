import { adminData, adminNow, isAdmin } from "@/lib/admin-data";
import { dossierHref } from "../admin-shared";
import { AdminNotice, DossierView, type SearchParams, one } from "../AdminViews";

export default async function DossierPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;
  const { rows, receptions } = await adminData();
  const row = rows.find((r) => r.demande.owner === one(sp.o) && r.demande.id === one(sp.d));
  return (
    <>
      <AdminNotice sp={sp} />
      <DossierView row={row} retour={row ? dossierHref(row.demande) : ""} now={adminNow()} reception={row ? receptions.get(row.demande.owner) : undefined} />
    </>
  );
}
