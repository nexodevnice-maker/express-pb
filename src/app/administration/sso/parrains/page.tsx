import { adminData, adminNow, isAdmin } from "@/lib/admin-data";
import { ParrainsView } from "../AdminViews";

export default async function ParrainsPage() {
  if (!(await isAdmin())) return null;
  const { parrains } = await adminData();
  return <ParrainsView parrains={parrains} now={adminNow()} />;
}
