import { ImageResponse } from "next/og";

export const alt = "cryptocoders · Blockchain & Web3";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 64,
          color: "#F4F7FB",
          background: "#0A0E1A",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#F4F7FB", fontSize: 26 }}>
          <span style={{ width: 16, height: 16, background: "#84072A" }} />
          CRYPTOCODERS · LA PAZ, BOLIVIA
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span style={{ color: "#F4F7FB", fontSize: 92, fontWeight: 800, letterSpacing: -4 }}>APRENDE.</span>
          <span style={{ color: "#F4F7FB", fontSize: 92, fontWeight: 800, letterSpacing: -4 }}>CONSTRUYE.</span>
          <span style={{ color: "#FF5277", fontSize: 92, fontWeight: 800, letterSpacing: -4 }}>DESPLIEGA.</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#AAB4C5", fontSize: 22 }}>
          <span>GRUPO DE ESTUDIO · BLOCKCHAIN & WEB3</span>
          <span>cryptocoders</span>
        </div>
      </div>
    ),
    size,
  );
}
