import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { KIND_LABEL, ORG, TIMELINE } from "@/lib/content";
import { getEffectiveEventStatus, getPastEvents, getUpcomingEvents } from "@/lib/events";
import { EventFeatureCard } from "@/components/event-view";
import { PageHero, PageShell, Ticker } from "@/components/ui";
import Reveal from "@/components/fx/reveal";
import PixelField from "@/components/fx/pixel-field";
import SpinCross from "@/components/fx/spin-cross";
import Scramble from "@/components/fx/scramble";

export const metadata: Metadata = {
  title: "Eventos",
  description: "Próximos encuentros, talleres, bootcamps y archivo de actividades de la comunidad cryptocoders.",
};

const EVENT_TICKER = [
  "Del Prompt al Bloque · 17 Dic",
  "De la idea al impacto",
  "Agentes de IA + Blockchain",
  "Dev3pack Build Station La Paz",
  "¡El despertar de los agentes!",
  "Auditorio · Informática UMSA",
  "Bootcamp Blockchain",
  "Buildathon",
];

const ARCHIVE_ITEMS = [...TIMELINE]
  .reverse()
  .flatMap((yearBlock) =>
    [...yearBlock.events].reverse().map((item, idx) => ({
      id: `${yearBlock.year}-${idx}-${item.title}`,
      year: yearBlock.year,
      phase: yearBlock.phase,
      ...item,
    })),
  );

export default function Eventos() {
  return (
    <PageShell>
      <PageHero
        label="Agenda:"
        lines={["Eventos", "& talleres"]}
        tail=".meetup"
        intro="Encuentros, bootcamps y actividades de la comunidad. Aquí encuentras las próximas convocatorias y el registro de eventos realizados."
        code="AGENDA · CRYPTOCODERS"
      />

      <div className="relative z-[2] -rotate-1 bg-blue py-4 text-white">
        <Ticker items={EVENT_TICKER} className="display text-[clamp(20px,2.8vw,38px)]" speed={42} />
      </div>

      <Suspense fallback={<EventListFallback />}>
        <EventCalendar />
      </Suspense>
    </PageShell>
  );
}

async function EventCalendar() {
  await connection();
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const upcoming = getUpcomingEvents(now);
  const past = getPastEvents(now);

  return (
    <Reveal className="relative z-[2]">
      <section className="wrap py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4" data-reveal>
          <h2 className="display flex items-baseline gap-4 text-[clamp(32px,5vw,72px)]">
            <span className="mono text-sm text-red">01</span>Próximos eventos
          </h2>
          <span className="micro max-w-xs text-steel">Convocatorias y próximamente</span>
        </div>

        {upcoming.length ? (
          <ul data-reveal="stagger" className="mt-8 space-y-6">
            {upcoming.map((event, index) => (
              <li key={event.slug}>
                <EventFeatureCard
                  event={event}
                  status={getEffectiveEventStatus(event, now)}
                  index={index}
                  now={now}
                  tone="light"
                />
              </li>
            ))}
          </ul>
        ) : (
          <div
            data-reveal
            className="brackets group relative mt-8 border border-ink/15 bg-paper/85 p-8 transition-[border-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:border-ink hover:shadow-[8px_8px_0_0_var(--blue)] md:p-12"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="micro bg-blue px-2.5 py-1 text-white">Próximamente</span>
                <Scramble text="ESTADO · EN PREPARACIÓN" className="micro text-steel" every={6500} />
              </div>
              <div className="flex items-center gap-4">
                <PixelField cols={10} rows={3} className="hidden w-28 sm:grid" />
                <SpinCross className="!size-4 text-blue" />
              </div>
            </div>

            <p className="display mt-6 text-[clamp(34px,5vw,64px)] transition-transform duration-300 group-hover:translate-x-1">
              Próximas convocatorias en camino
            </p>
            <p className="event-meta mt-5 max-w-2xl text-ink/75">
              Estamos preparando los próximos talleres, meetups y bootcamps de la comunidad. Cuando se abra una nueva
              convocatoria, aparecerán aquí su fecha, lugar, modalidad y enlace de registro.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {ORG.community.slice(0, 2).map((channel) => (
                <a
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost group/btn"
                >
                  Avisos en {channel.label}{" "}
                  <span
                    aria-hidden
                    className="inline-block transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                  >
                    ↗
                  </span>
                </a>
              ))}
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-0 h-[3px] w-0 bg-red transition-[width] duration-500 group-hover:w-full"
            />
          </div>
        )}
      </section>

      <section className="bg-ink py-16 text-cloud md:py-24">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-cloud pb-4" data-reveal>
            <h2 className="display flex items-baseline gap-4 text-[clamp(32px,5vw,72px)]">
              <span className="mono text-sm text-red">02</span>Eventos pasados
            </h2>
            <div className="flex items-center gap-6">
              <PixelField cols={12} rows={2} color="#F4F7FB" className="hidden w-40 md:grid" />
              <span className="micro max-w-xs text-cloud/60">Archivo y actividades realizadas</span>
            </div>
          </div>

          {past.length > 0 && (
            <ul data-reveal="stagger" className="mt-8 space-y-6">
              {past.map((event, index) => (
                <li key={event.slug}>
                  <EventFeatureCard
                    event={event}
                    status={getEffectiveEventStatus(event, now)}
                    index={index}
                    tone="dark"
                  />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-14">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cloud/20 pb-4" data-reveal>
              <div>
                <p className="micro text-red">Registro histórico</p>
                <p className="event-meta mt-1 text-cloud/70">
                  Actividades de la comunidad desde {TIMELINE[0]?.year ?? "2023"} hasta hoy.
                </p>
              </div>
              <Link
                href="/trayectoria"
                transitionTypes={["nav-back"]}
                className="btn group/btn border border-cloud/40 text-cloud [--btn-hover:var(--red)] hover:border-red"
              >
                Ver trayectoria completa{" "}
                <span aria-hidden className="inline-block transition-transform duration-300 group-hover/btn:translate-x-1">
                  →
                </span>
              </Link>
            </div>

            <ul
              data-reveal="stagger"
              className="mt-6 grid gap-px border border-cloud/15 bg-cloud/15 md:grid-cols-2 lg:grid-cols-3"
            >
              {ARCHIVE_ITEMS.map((item) => (
                <li
                  key={item.id}
                  className="group relative flex flex-col justify-between gap-4 overflow-hidden bg-ink p-5 transition-colors duration-500 hover:bg-blue hover:text-white"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="micro border border-cloud/25 px-2 py-0.5 text-cloud/80 transition-colors duration-300 group-hover:border-white/50 group-hover:text-white">
                      {KIND_LABEL[item.kind]}
                    </span>
                    <span className="mono text-xs text-cloud/50 transition-colors duration-300 group-hover:text-white/80">
                      {item.year}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold leading-snug text-white transition-transform duration-300 group-hover:translate-x-1">
                      {item.title}
                    </h3>
                    <p className="micro mt-2 text-cloud/55 transition-colors duration-300 group-hover:text-white/80">
                      {item.when ? `${item.when} · ` : ""}
                      {item.phase}
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-0 left-0 h-[3px] w-0 bg-red transition-[width] duration-500 group-hover:w-full"
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

function EventListFallback() {
  return (
    <section className="relative z-[2] wrap py-16 md:py-24" aria-busy="true" aria-label="Cargando agenda">
      <div className="h-12 max-w-sm animate-pulse bg-ink/10" />
      <div className="mt-8 h-56 animate-pulse border border-ink/10 bg-ink/[0.03]" />
    </section>
  );
}
