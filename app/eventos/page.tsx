import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { KIND_LABEL, ORG, TIMELINE } from "@/lib/content";
import { getEffectiveEventStatus, getPastEvents, getUpcomingEvents } from "@/lib/events";
import { EventFeatureCard } from "@/components/event-view";
import { PageHero, PageShell } from "@/components/ui";

export const metadata: Metadata = {
  title: "Eventos",
  description: "Próximos encuentros, talleres, bootcamps y archivo de actividades de la comunidad cryptocoders.",
};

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
    <div className="relative z-[2]">
      <section className="wrap py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
          <h2 className="display flex items-baseline gap-4 text-[clamp(32px,5vw,72px)]">
            <span className="mono text-sm text-red">01</span>Próximos eventos
          </h2>
          <span className="micro max-w-xs text-steel">Convocatorias y próximamente</span>
        </div>
        {upcoming.length ? (
          <ul className="mt-8 space-y-6">
            {upcoming.map((event, index) => (
              <li key={event.slug}>
                <EventFeatureCard
                  event={event}
                  status={getEffectiveEventStatus(event, now)}
                  index={index}
                  tone="light"
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 border border-ink/15 bg-paper/85 p-8 md:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="micro bg-blue px-2.5 py-1 text-white">Próximamente</span>
              <span className="micro text-steel">Estado · En preparación</span>
            </div>
            <p className="display mt-6 text-[clamp(34px,5vw,64px)]">Próximas convocatorias en camino</p>
            <p className="event-meta mt-5 max-w-2xl text-ink/75">
              Estamos preparando los próximos talleres, meetups y bootcamps de la comunidad. Cuando se abra una nueva
              convocatoria, aparecerán aquí su fecha, lugar, modalidad y enlace de registro.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {ORG.community.slice(0, 2).map((channel) => (
                <a key={channel.label} href={channel.href} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  Avisos en {channel.label} <span aria-hidden>↗</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="bg-ink py-16 text-cloud md:py-24">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-cloud pb-4">
            <h2 className="display flex items-baseline gap-4 text-[clamp(32px,5vw,72px)]">
              <span className="mono text-sm text-red">02</span>Eventos pasados
            </h2>
            <span className="micro max-w-xs text-cloud/60">Archivo y actividades realizadas</span>
          </div>

          {past.length > 0 && (
            <ul className="mt-8 space-y-6">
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
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cloud/20 pb-4">
              <div>
                <p className="micro text-red">Registro histórico</p>
                <p className="event-meta mt-1 text-cloud/70">
                  Actividades de la comunidad desde {TIMELINE[0]?.year ?? "2023"} hasta hoy.
                </p>
              </div>
              <Link href="/trayectoria" className="btn border border-cloud/40 text-cloud [--btn-hover:var(--red)] hover:border-red">
                Ver trayectoria completa <span aria-hidden>→</span>
              </Link>
            </div>

            <ul className="mt-6 grid gap-px border border-cloud/15 bg-cloud/15 md:grid-cols-2 lg:grid-cols-3">
              {ARCHIVE_ITEMS.map((item) => (
                <li key={item.id} className="flex flex-col justify-between gap-4 bg-ink p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="micro border border-cloud/25 px-2 py-0.5 text-cloud/80">
                      {KIND_LABEL[item.kind]}
                    </span>
                    <span className="mono text-xs text-cloud/50">{item.year}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold leading-snug text-white">{item.title}</h3>
                    <p className="micro mt-2 text-cloud/55">
                      {item.when ? `${item.when} · ` : ""}
                      {item.phase}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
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
