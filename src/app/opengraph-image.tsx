import { ImageResponse } from "next/og";
import { business } from "@/config/business";

/**
 * Image de partage (réseaux, messageries), ADR-087. Typographique, comme le logo
 * (ADR-012) : aucune photo, donc aucune image générée présentée comme réelle.
 */
export const alt = `${business.name} — pare-brise réparé ou remplacé chez vous`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#ffffff",
          color: "#0a1430",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 4, color: "#0B63C5" }}>EXPRESS PB</div>
        <div style={{ width: 120, height: 8, background: "#0B63C5", marginTop: 28, transform: "skewX(-12deg)" }} />
        <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.1, marginTop: 40, maxWidth: 980 }}>
          Pare-brise réparé ou remplacé chez vous
        </div>
        <div style={{ fontSize: 34, marginTop: 32, color: "#112042" }}>
          {`Pare-brise à domicile — ${business.phone.display}`}
        </div>
      </div>
    ),
    size,
  );
}
