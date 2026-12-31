import { ImageResponse } from "next/og";

export const alt = "Arav Patel, aerospace engineer working across propulsion, structures, and autonomous systems";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#070a0f",
          color: "#f1f5fa",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(76,194,255,0.075) 1px, transparent 1px), linear-gradient(90deg, rgba(76,194,255,0.075) 1px, transparent 1px)",
            backgroundSize: "54px 54px",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 470,
            height: 470,
            right: 70,
            top: 78,
            border: "2px solid rgba(76,194,255,0.42)",
            transform: "rotate(45deg)",
            boxShadow: "0 0 100px rgba(76,194,255,0.16)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 290,
            height: 290,
            right: 160,
            top: 168,
            border: "1px solid rgba(76,194,255,0.65)",
            transform: "rotate(45deg)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            padding: "66px 72px 58px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#4cc2ff", fontSize: 18, letterSpacing: "0.18em", textTransform: "uppercase" }}>
            <div style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: "#4cc2ff", boxShadow: "0 0 18px #4cc2ff" }} />
            Aerospace engineering portfolio
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 94, lineHeight: 0.9, fontWeight: 800, letterSpacing: "-0.055em", textTransform: "uppercase" }}>
              Arav
            </div>
            <div style={{ display: "flex", color: "#4cc2ff", fontSize: 112, lineHeight: 0.86, fontWeight: 800, letterSpacing: "-0.06em", textTransform: "uppercase" }}>
              Patel
            </div>
            <div style={{ display: "flex", maxWidth: 710, marginTop: 30, color: "#b4becc", fontSize: 25, lineHeight: 1.35 }}>
              Propulsion, structures, and autonomous systems from analysis and CAD to manufactured hardware.
            </div>
          </div>
          <div style={{ display: "flex", gap: 18, color: "#8e9caf", fontSize: 16, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            <span>Rocket Lab Archimedes</span>
            <span style={{ color: "#4cc2ff" }}>·</span>
            <span>SpaceX Starship · Aug 2026</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
