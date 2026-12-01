import { ImageResponse } from "next/og";
import { business } from "@/config/business";

/**
 * Image de partage commune (ADR-088) : typographique, comme celle de l'accueil
 * (ADR-087), aucune photo — donc aucune image générée présentée comme réelle.
 * Chaque ville, article et prestation a la sienne, avec son propre titre :
 * c'est aussi l'image que lisent les données structurées.
 */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export function ogCard({ eyebrow, title, footer }: { eyebrow: string; title: string; footer?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 80px",
          background: "#ffffff",
          color: "#0a1430",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: 4, color: "#0B63C5" }}>EXPRESS PB</div>
        <div style={{ display: "flex", width: 120, height: 8, background: "#0B63C5", marginTop: 24, transform: "skewX(-12deg)" }} />
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700, marginTop: 40, color: "#112042", textTransform: "uppercase", letterSpacing: 2 }}>
          {eyebrow}
        </div>
        <div style={{ display: "flex", fontSize: title.length > 60 ? 54 : 66, fontWeight: 800, lineHeight: 1.1, marginTop: 18, maxWidth: 1040 }}>
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 36, color: "#112042" }}>
          {footer ?? `Chez vous ou au travail · ${business.phone.display}`}
        </div>
      </div>
    ),
    ogSize,
  );
}
