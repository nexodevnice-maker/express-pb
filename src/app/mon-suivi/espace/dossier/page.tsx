import { espaceData } from "../espace-data";
import { DossierView } from "../EspaceViews";

export default async function DossierPage() {
  return <DossierView data={await espaceData()} />;
}
