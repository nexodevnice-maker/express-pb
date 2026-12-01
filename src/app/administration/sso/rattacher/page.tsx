import { adminData, isAdmin } from "@/lib/admin-data";
import { AdminNotice, type SearchParams } from "../AdminViews";
import { RattacherView } from "../RattacherView";

/** Rattacher une personne à un compte (ADR-105). */
export default async function RattacherPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;
  return (
    <>
      <AdminNotice sp={sp} />
      <RattacherView data={await adminData()} />
    </>
  );
}
