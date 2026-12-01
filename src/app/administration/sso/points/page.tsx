import { adminData, adminNow, isAdmin } from "@/lib/admin-data";
import { AdminNotice, type SearchParams } from "../AdminViews";
import { PointsView } from "../PointsView";

/** Les points de fidélité (ADR-104). */
export default async function PointsPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;
  return (
    <>
      <AdminNotice sp={sp} />
      <PointsView data={await adminData()} now={adminNow()} />
    </>
  );
}
