import { espaceData } from "../espace-data";
import { OffresView } from "../EspaceViews";

export default async function OffresPage() {
  return <OffresView data={await espaceData()} />;
}
