import { ImageResponse } from "next/og";

// Next 16 file-convention: opengraph-image.tsx i en route-mappe genererer
// OG-bildet for den ruten automatisk. Next legger inn <meta og:image>-tag
// og cacher bildet ved build.
//
// Tekst-basert design (ingen raster-bilder): Satori (motoren under ImageResponse)
// sliter med store PNG-er via base64 — "failed to pipe response". Vi bruker i
// stedet en ren tekst- + form-komposisjon som matcher landing-sidens tone:
// lys papir-bakgrunn, stor tittel, mono URL, en liten "sticker"-aksent.

export const alt = "Toyota Proace til leie i Langhus";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f4f2ef",
          padding: "72px 80px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Topp: "TIL LEIE · LANGHUS" label */}
        <div
          style={{
            fontSize: 22,
            letterSpacing: 5,
            textTransform: "uppercase",
            color: "#737272",
            fontWeight: 500,
          }}
        >
          Til leie · Langhus
        </div>

        {/* Midten: stor tittel + spec-linje */}
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <div
            style={{
              fontSize: 160,
              fontWeight: 800,
              letterSpacing: -6,
              lineHeight: 0.9,
              color: "#1a1919",
            }}
          >
            Toyota Proace
          </div>
          <div
            style={{
              display: "flex",
              gap: 40,
              fontSize: 36,
              color: "#3d3c3c",
              fontWeight: 500,
            }}
          >
            <span>Elektrisk varebil</span>
            <span style={{ color: "#c5c3c0" }}>·</span>
            <span>6,1 m³</span>
            <span style={{ color: "#c5c3c0" }}>·</span>
            <span>~280 km</span>
          </div>
        </div>

        {/* Bunn: URL */}
        <div
          style={{
            fontSize: 26,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "#1a1919",
            fontWeight: 600,
          }}
        >
          mariustrolsrudolsen.no/proace
        </div>

        {/* Liten "sticker"-aksent oppe i høyre hjørne */}
        <div
          style={{
            position: "absolute",
            top: 60,
            right: 80,
            display: "flex",
            alignItems: "center",
            padding: "14px 26px",
            background: "#1a1919",
            color: "#f4f2ef",
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: 4,
            textTransform: "uppercase",
            borderRadius: 999,
            transform: "rotate(4deg)",
          }}
        >
          Elbil
        </div>
      </div>
    ),
    { ...size }
  );
}
