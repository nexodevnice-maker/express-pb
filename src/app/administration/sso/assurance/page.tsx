import { adminData, adminNow, isAdmin } from "@/lib/admin-data";
import { HOME } from "../admin-shared";
import { AdminNotice, type SearchParams } from "../AdminViews";
import { AssuranceView } from "../AssuranceView";

/** Le suivi de l'assurance (ADR-104). */
export default async function AssurancePage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;
  const { rows } = await adminData();
  return (
    <>
      <AdminNotice sp={sp} />
      <AssuranceView rows={rows} now={adminNow()} retour={`${HOME}/assurance`} />
    </>
  );
}
