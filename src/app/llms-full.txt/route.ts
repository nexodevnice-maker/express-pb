import { llmsFullTxt } from "@/lib/llms";

/** `/llms-full.txt` : tout le contenu public du site en texte (ADR-089). */
export function GET() {
  return new Response(llmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
