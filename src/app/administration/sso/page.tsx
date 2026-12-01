import { redirect } from "next/navigation";
import { adminData, adminNow, isAdmin } from "@/lib/admin-data";
import { HOME } from "./admin-shared";
import { AdminNotice, type SearchParams, one } from "./AdminViews";
import { CockpitView } from "./CockpitView";

/** Le cockpit (ADR-079, refait par ADR-104). */
export default async function CockpitPage({ searchParams }: { searchParams: SearchParams }) {
  if (!(await isAdmin())) return null;
  const sp = await searchParams;

  /* Les anciens liens, avant que chaque rubrique ait sa propre adresse. */
  const vue = one(sp.vue);
  if (vue === "carte" && one(sp.c)) redirect(`${HOME}/carte?c=${encodeURIComponent(one(sp.c) ?? "")}`);
  if (vue && ["demandes", "remises", "parrains", "scanner"].includes(vue)) redirect(`${HOME}/${vue}`);

  const { rows, rewards } = await adminData();
  return (
    <>
      <AdminNotice sp={sp} />
      <CockpitView
        rows={rows}
        rewards={rewards}
        now={adminNow()}
      />
    </>
  );
}
