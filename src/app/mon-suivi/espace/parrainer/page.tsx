import { espaceData } from "../espace-data";
import { ParrainerView } from "../EspaceViews";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ParrainerPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  return <ParrainerView data={await espaceData()} flash={one(sp.parrainage)} />;
}
