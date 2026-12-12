import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { ORG } from "@/lib/content";
import { eventStatusLabel, formatEventDate, getPastEvents, getUpcomingEvents } from "@/lib/events";
import { PageHero, PageShell } from "@/components/ui";

export const metadata: Metadata = {
  title: "Eventos",
  description: "Próximos encuentros, bootcamps y actividades de la comunidad cryptocoders.",
};

export default function Eventos() {
  return (
    <PageShell>
      <PageHero
        label="Agenda:"
        lines={["Eventos", "& talleres"]}
        tail=".meetup"
        intro="Encuentros, bootcamps y actividades de la comunidad. Las convocatorias abiertas muestran aquí su fecha, modalidad y enlace de inscripción."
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
          <span className="micro max-w-xs text-steel">Convocatorias y encuentros</span>
        </div>
        {upcoming.length ? (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {upcoming.map((event, index) => (
              <li key={event.slug}>
                <Link
                  href={`/eventos/${event.slug}`}
                  className="group flex min-h-64 flex-col justify-between border border-ink/15 bg-paper/80 p-6 transition-colors hover:border-ink"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="event-meta font-semibold text-red">{eventStatusLabel(event.status)}</span>
                    <span className="mono text-xs text-steel">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="py-8">
                    <h3 className="display text-4xl md:text-5xl">{event.title}</h3>
                    <p className="event-meta mt-4 text-steel">
                      {formatEventDate(event.startsAt)} · {event.modality ?? "Modalidad por confirmar"}
                    </p>
                    {event.location && <p className="event-meta mt-1 text-steel">{event.location}</p>}
                  </div>
                  <span className="mono flex items-center justify-between border-t border-ink/15 pt-4 text-xs">
                    <span>Ver detalles</span>
                    <span aria-hidden className="text-xl transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 border border-ink/15 bg-paper/80 p-8 md:p-12">
            <p className="display text-4xl md:text-6xl">Aún no hay eventos publicados</p>
            <p className="event-meta mt-5 max-w-2xl text-ink/75">
              Cuando se abra una convocatoria, aparecerán aquí su fecha, modalidad y detalles de inscripción. Mientras tanto,
              puedes seguir los avisos en nuestros canales de comunidad.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {ORG.community.slice(0, 2).map((channel) => (
                <a key={channel.label} href={channel.href} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  {channel.label} <span aria-hidden>↗</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="bg-ink py-16 text-cloud md:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-cloud pb-4">
              <h2 className="display flex items-baseline gap-4 text-[clamp(32px,5vw,72px)]">
                <span className="mono text-sm text-red">02</span>Archivo
              </h2>
              <span className="micro max-w-xs text-cloud/60">Actividades anteriores</span>
            </div>
            <ul className="mt-8 divide-y divide-cloud/15 border-y border-cloud/15">
              {past.map((event) => (
                <li key={event.slug}>
                  <Link
                    href={`/eventos/${event.slug}`}
                    className="grid gap-2 py-5 transition-colors hover:text-white md:grid-cols-[1fr_auto] md:items-center"
                  >
                    <span className="text-xl font-semibold">{event.title}</span>
                    <span className="event-meta text-cloud/60">
                      {formatEventDate(event.startsAt)} · {eventStatusLabel(event.status)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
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
