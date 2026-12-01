import { adminData, isAdmin } from "@/lib/admin-data";
import { HOME } from "../admin-shared";
import { AdminNotice, RemisesView, type SearchParams } from "../AdminViews";

export default async function RemisesPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;
  const { rewards } = await adminData();
  return (
    <>
      <AdminNotice sp={sp} />
      <RemisesView rewards={rewards} retour={`${HOME}/remises`} />
    </>
  );
}
