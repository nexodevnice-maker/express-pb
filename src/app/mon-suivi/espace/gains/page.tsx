import { espaceData } from "../espace-data";
import { GainsView } from "../EspaceViews";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function GainsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  return <GainsView data={await espaceData()} flash={one(sp.reception)} loyaltyFlash={one(sp.fidelite)} />;
}
