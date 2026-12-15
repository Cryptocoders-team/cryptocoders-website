import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ORG } from "@/lib/content";
import {
  eventStatusLabel,
  formatEventSchedule,
  getEffectiveEventStatus,
  getPublicEvent,
} from "@/lib/events";
import { EventFactsGrid, EventStatusBadge } from "@/components/event-view";
import { PageHero, PageShell } from "@/components/ui";

type EventRouteProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: EventRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const event = getPublicEvent(slug);
  if (!event) return { title: "Evento no encontrado", robots: { index: false, follow: false } };

  const eventDate = event.startsAt || event.scheduleLabel ? formatEventSchedule(event) : "Fecha por confirmar";
  const modality = event.modality ?? "Modalidad por confirmar";
  const lead = event.subtitle ? `${event.subtitle}. ${event.summary}` : event.summary;
  const description = `${lead} Fecha: ${eventDate}. Modalidad: ${modality}.`;
  const image = `/eventos/${event.slug}/opengraph-image`;

  return {
    title: event.title,
    description,
    alternates: { canonical: `/eventos/${event.slug}` },
    openGraph: {
      title: event.title,
      description,
      type: "website",
      url: `/eventos/${event.slug}`,
      images: [{ url: image, width: 1200, height: 630, alt: `${event.title} · cryptocoders` }],
    },
    twitter: { card: "summary_large_image", title: event.title, description, images: [image] },
  };
}

export default function EventDetail({ params }: EventRouteProps) {
  return (
    <PageShell>
      <Suspense fallback={<EventDetailFallback />}>
        <EventDetails params={params} />
      </Suspense>
    </PageShell>
  );
}

async function EventDetails({ params }: EventRouteProps) {
  await connection();
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const { slug } = await params;
  const event = getPublicEvent(slug);
  if (!event) notFound();

  const effectiveStatus = getEffectiveEventStatus(event, now);
  const telegram = ORG.community.find((channel) => channel.label === "Telegram");
  const heroIntro = event.subtitle ? `${event.subtitle}. ${event.summary}` : event.summary;

  return (
    <div className="relative z-[2]">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 pt-6 md:pt-8">
        <Link href="/eventos" transitionTypes={["nav-back"]} className="btn btn-ghost !py-2.5">
          <span aria-hidden>←</span> Volver a eventos
        </Link>
        <span className="micro text-steel">N3 · Eventos / {event.slug}</span>
      </div>

      <PageHero
        label="Convocatoria:"
        lines={event.heroLines ?? [event.title, "Crypto Coders"]}
        tail={`.${event.slug}`}
        intro={heroIntro}
        code={`EVENTO: ${event.slug.toUpperCase()}`}
      />

      <section className="wrap grid gap-10 pb-24 lg:grid-cols-[minmax(0,380px)_1fr] lg:items-start md:pb-32">
        {event.poster ? (
          <div className="brackets border border-ink/15 bg-paper">
            <Image
              src={event.poster}
              alt={event.posterAlt ?? event.title}
              width={1024}
              height={1280}
              sizes="(max-width: 1024px) 100vw, 380px"
              className="h-auto w-full object-cover"
              priority
            />
          </div>
        ) : (
          <div className="border-t-2 border-ink pt-6">
            <p className="micro text-red">Convocatoria</p>
            <p className="display mt-4 text-[clamp(36px,5vw,64px)]">{event.title}</p>
          </div>
        )}

        <div className="border-t-2 border-ink pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="micro text-red">{event.subtitle ?? "Detalles del evento"}</p>
            <EventStatusBadge status={effectiveStatus} tone="light" />
          </div>

          <h2 className="display mt-4 text-[clamp(34px,5vw,64px)]">{event.title}</h2>
          <p className="event-meta mt-5 max-w-2xl leading-relaxed text-ink/80">{event.summary}</p>

          <div className="mt-8">
            <EventFactsGrid event={event} tone="light" />
          </div>

          {event.registrationNote && (
            <div className="mt-6 border-l-2 border-red bg-paper/80 px-4 py-3">
              <p className="micro text-red">Confirmación por correo</p>
              <p className="event-meta mt-1 text-ink/80">{event.registrationNote}</p>
            </div>
          )}
        </div>
      </section>

      <section className="bg-ink py-12 text-cloud md:py-16">
        <div className="wrap flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="event-meta font-semibold text-cloud/85">{eventStatusLabel(effectiveStatus)}</p>
            {effectiveStatus === "open" && !event.registrationUrl && telegram && (
              <p className="event-meta mt-2 text-cloud/70">Consulta el enlace de inscripción en el canal de Telegram.</p>
            )}
            {event.registrationNote && (
              <p className="event-meta mt-2 text-cloud/65">{event.registrationNote}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {event.registrationUrl && (
              <a href={event.registrationUrl} target="_blank" rel="noreferrer" className="btn bg-white text-ink [--btn-hover:var(--red)] hover:text-white">
                {effectiveStatus === "open" ? "Solicita tu cupo" : "Registro en Luma"} <span aria-hidden>↗</span>
              </a>
            )}
            {effectiveStatus === "open" && !event.registrationUrl && telegram && (
              <a href={telegram.href} target="_blank" rel="noreferrer" className="btn bg-white text-ink">
                Consultar en Telegram <span aria-hidden>↗</span>
              </a>
            )}
            <Link
              href="/eventos"
              transitionTypes={["nav-back"]}
              className="btn border border-cloud/50 text-cloud [--btn-hover:var(--blue)] hover:border-blue"
            >
              <span aria-hidden>←</span> Volver a eventos
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function EventDetailFallback() {
  return (
    <section className="relative z-[2] wrap py-16" aria-busy="true" aria-label="Cargando evento">
      <div className="h-10 max-w-lg animate-pulse bg-ink/10" />
      <div className="mt-6 h-40 animate-pulse bg-ink/[0.03]" />
    </section>
  );
}
