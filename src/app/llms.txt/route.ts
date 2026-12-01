import { llmsTxt } from "@/lib/llms";

/** `/llms.txt` : le résumé du site pour les assistants IA (ADR-089). */
export function GET() {
  return new Response(llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
