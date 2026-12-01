import { espaceData } from "./espace-data";
import { AccueilView } from "./EspaceViews";

export default async function EspacePage() {
  return <AccueilView data={await espaceData()} />;
}
