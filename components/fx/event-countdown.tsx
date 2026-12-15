"use client";

import { useEffect, useState } from "react";

type Props = {
  startsAt: string;
  endsAt?: string;
  initialNow: number;
  tone?: "light" | "dark";
};

type CountdownParts = {
  phase: "upcoming" | "live" | "ended";
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function computeParts(now: number, startMs: number, endMs: number): CountdownParts {
  if (now >= endMs) {
    return { phase: "ended", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (now >= startMs) {
    return { phase: "live", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = Math.max(0, Math.floor((startMs - now) / 1000));
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return { phase: "upcoming", days, hours, minutes, seconds };
}

/** Contador regresivo en vivo hasta la fecha de inicio del evento. */
export default function EventCountdown({ startsAt, endsAt, initialNow, tone = "light" }: Props) {
  const startMs = Date.parse(startsAt);
  const endMs = endsAt ? Date.parse(endsAt) : startMs;
  const [now, setNow] = useState(initialNow);

  useEffect(() => {
    const sync = () => setNow(Date.now());
    sync();
    const id = window.setInterval(sync, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!Number.isFinite(startMs)) return null;

  const parts = computeParts(now, startMs, Number.isFinite(endMs) ? endMs : startMs);
  if (parts.phase === "ended") return null;

  const isDark = tone === "dark";
  const borderClass = isDark ? "border-cloud/20 bg-cloud/15" : "border-ink/20 bg-ink/15";
  const cellBg = isDark ? "bg-ink text-cloud" : "bg-paper text-ink";
  const labelClass = isDark ? "text-cloud/60" : "text-steel";

  if (parts.phase === "live") {
    return (
      <div className={`flex items-center justify-between border px-4 py-3 ${isDark ? "border-red bg-red/20 text-cloud" : "border-red bg-red text-white"}`}>
        <span className="micro flex items-center gap-2">
          <span className="blink inline-block size-2 bg-current" aria-hidden />
          Evento en curso ahora
        </span>
        <span className="micro opacity-80">La Paz · UTC−4</span>
      </div>
    );
  }

  const units = [
    { label: parts.days === 1 ? "Día" : "Días", value: parts.days, accent: false },
    { label: "Horas", value: parts.hours, accent: false },
    { label: "Min", value: parts.minutes, accent: false },
    { label: "Seg", value: parts.seconds, accent: true },
  ];

  return (
    <div className={`border ${isDark ? "border-cloud/20 bg-cloud/[0.03]" : "border-ink/20 bg-paper/90"}`}>
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 ${isDark ? "border-cloud/15" : "border-ink/15"}`}>
        <span className="micro flex items-center gap-2 text-red">
          <span className="blink inline-block size-2 bg-red" aria-hidden />
          Cuenta regresiva · Falta para iniciar
        </span>
        <span className={`micro ${labelClass}`}>LPZ UTC−4</span>
      </div>

      <div className={`grid grid-cols-4 gap-px ${borderClass}`}>
        {units.map((unit) => (
          <div
            key={unit.label}
            className={`group/unit p-3 text-center transition-colors duration-300 md:p-4 ${
              unit.accent
                ? "bg-red text-white"
                : `${cellBg} hover:bg-blue hover:text-white`
            }`}
          >
            <span
              suppressHydrationWarning
              className="display block text-[clamp(26px,3.6vw,44px)] leading-none tabular-nums"
            >
              {String(unit.value).padStart(2, "0")}
            </span>
            <span
              className={`micro mt-1.5 block transition-colors duration-300 ${
                unit.accent
                  ? "text-white/85"
                  : `${labelClass} group-hover/unit:text-white/80`
              }`}
            >
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
