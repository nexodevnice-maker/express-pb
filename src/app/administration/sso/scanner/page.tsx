import { isAdmin } from "@/lib/admin-data";
import { ScannerView } from "../AdminViews";

export default async function ScannerPage() {
  if (!(await isAdmin())) return null;
  return <ScannerView />;
}
