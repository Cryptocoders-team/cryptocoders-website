import { ImageResponse } from "next/og";
import { formatEventDate, getPublicEvent } from "@/lib/events";

export const alt = "Evento de cryptocoders · Blockchain & Web3";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function EventOpenGraph({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = getPublicEvent(slug);
  const title = event?.title ?? slug.replaceAll("-", " ");
  const details = event
    ? [event.startsAt ? formatEventDate(event.startsAt) : null, event.modality ?? null].filter(Boolean).join(" · ")
    : "BLOCKCHAIN & WEB3 · LA PAZ, BOLIVIA";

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
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 24 }}>
          <span style={{ width: 16, height: 16, background: "#84072A" }} />
          CRYPTOCODERS · EVENTOS
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 1060 }}>
          <span style={{ color: "#FF5277", fontSize: 24, fontWeight: 700 }}>CONVOCATORIA</span>
          <span style={{ fontSize: 70, fontWeight: 800, lineHeight: 1.08, letterSpacing: -2 }}>{title}</span>
          <span style={{ color: "#CAD2E0", fontSize: 24 }}>{details}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#AAB4C5", fontSize: 20 }}>
          <span>{event?.status === "open" ? "INSCRIPCIÓN ABIERTA" : "BLOCKCHAIN & WEB3"}</span>
          <span>cryptocoders</span>
        </div>
      </div>
    ),
    size,
  );
}
