import { NextResponse, type NextRequest } from "next/server";
import { whatsappHref } from "@/config/business";

/**
 * Redirection vers le WhatsApp d'Express PB (ADR-038).
 *
 * Les e-mails envoyés aux clients ne pointent que vers rs-impact.com : un lien
 * vers un autre domaine que celui de l'expéditeur pèse sur la délivrabilité.
 * La destination est toujours le numéro d'Express PB ; seul le message
 * prérempli (`t`, 300 caractères au plus) est libre.
 */
export function GET(request: NextRequest) {
  const text = request.nextUrl.searchParams.get("t")?.slice(0, 300) || undefined;
  return NextResponse.redirect(whatsappHref(text), 302);
}
