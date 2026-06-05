import { ImageResponse } from "next/og";

export const alt = "DeckCraft - AI decks built for consultants";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f8fafc",
          color: "#0b1220",
          fontFamily: "Arial, Helvetica, sans-serif",
          padding: 64,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            border: "1px solid #dbe3ef",
            background: "#ffffff",
            padding: 56,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 56,
                height: 56,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 12,
                background: "#0b1220",
                color: "#ffffff",
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: 0,
              }}
            >
              DC
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 24,
              }}
            >
              <div style={{ fontWeight: 700 }}>DeckCraft</div>
              <div style={{ color: "#64748b", fontSize: 18 }}>
                AI presentation workflow
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div
              style={{
                display: "flex",
                color: "#4f46e5",
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              Built for consultants and analysts
            </div>
            <div
              style={{
                display: "flex",
                maxWidth: 860,
                fontSize: 74,
                fontWeight: 700,
                lineHeight: 1.04,
                letterSpacing: 0,
              }}
            >
              Turn source material into client-ready decks.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              color: "#475569",
              fontSize: 24,
            }}
          >
            <div>Editable PPTX export</div>
            <div>Inline editing</div>
            <div>Brand-ready themes</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
