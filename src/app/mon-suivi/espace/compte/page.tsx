import { espaceData } from "../espace-data";
import { CompteView } from "../EspaceViews";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ComptePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  return <CompteView data={await espaceData()} profilFlash={one(sp.profil)} emailFlash={one(sp.email)} />;
}
