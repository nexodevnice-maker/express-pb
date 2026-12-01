import { adminData, adminNow, isAdmin } from "@/lib/admin-data";
import { isDay, parisDay } from "@/lib/admin-time";
import { AdminNotice, type SearchParams, one } from "../AdminViews";
import { PlanningView } from "../PlanningView";

/** Le planning et la tournée (ADR-104). */
export default async function PlanningPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;
  const now = adminNow();
  const jour = one(sp.jour);
  const { rows } = await adminData();
  return (
    <>
      <AdminNotice sp={sp} />
      <PlanningView rows={rows} now={now} day={isDay(jour) ? jour : parisDay(now)} />
    </>
  );
}
