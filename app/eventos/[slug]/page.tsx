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
import {
  EventFactsGrid,
  EventRegistrationEmbed,
  EventStatusBadge,
  EventTalksList,
} from "@/components/event-view";
import { PageHero, PageShell } from "@/components/ui";
import EventCountdown from "@/components/fx/event-countdown";
import Reveal from "@/components/fx/reveal";
import SpinCross from "@/components/fx/spin-cross";
import Scramble from "@/components/fx/scramble";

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
  const noteText = event.detailNote ?? event.registrationNote;
  const noteTitle = event.detailNoteTitle ?? event.registrationNoteTitle ?? "Información";

  return (
    <Reveal className="relative z-[2]">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 pt-6 md:pt-8">
        <Link href="/eventos" transitionTypes={["nav-back"]} className="btn btn-ghost group/btn !py-2.5">
          <span aria-hidden className="inline-block transition-transform duration-300 group-hover/btn:-translate-x-1">
            ←
          </span>{" "}
          Volver a eventos
        </Link>
        <div className="flex items-center gap-3">
          <Scramble text={`N3 · EVENTOS / ${event.slug.toUpperCase()}`} className="micro text-steel" every={8000} />
          <SpinCross className="!size-4 text-red" />
        </div>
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
          <div
            data-reveal
            className="brackets group/poster border border-ink/15 bg-paper transition-[border-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:border-ink hover:shadow-[8px_8px_0_0_var(--ink)] lg:sticky lg:top-[calc(var(--header-h)+28px)]"
          >
            <div className="overflow-hidden">
              <Image
                src={event.poster}
                alt={event.posterAlt ?? event.title}
                width={event.posterWidth ?? 1024}
                height={event.posterHeight ?? 1280}
                sizes="(max-width: 1024px) 100vw, 380px"
                className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover/poster:scale-[1.03]"
                priority
              />
            </div>
            <div className="flex items-center justify-between border-t border-ink/15 px-4 py-2.5 transition-colors duration-300 group-hover/poster:bg-red group-hover/poster:text-white">
              <span className="micro text-steel transition-colors duration-300 group-hover/poster:text-white">
                Afiche oficial
              </span>
              <span className="micro text-red transition-colors duration-300 group-hover/poster:text-white">
                {event.modality ?? "Evento"}
              </span>
            </div>
          </div>
        ) : (
          <div data-reveal className="border-t-2 border-ink pt-6 lg:sticky lg:top-[calc(var(--header-h)+28px)]">
            <p className="micro text-red">Convocatoria</p>
            <p className="display mt-4 text-[clamp(36px,5vw,64px)]">{event.title}</p>
          </div>
        )}

        <div className="border-t-2 border-ink pt-6">
          <div data-reveal>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="micro text-red">{event.subtitle ?? "Detalles del evento"}</p>
              <EventStatusBadge status={effectiveStatus} tone="light" />
            </div>

            <h2 className="display mt-4 text-[clamp(34px,5vw,64px)]">{event.title}</h2>
            <p className="event-meta mt-5 max-w-2xl leading-relaxed text-ink/80">{event.summary}</p>
          </div>

          {effectiveStatus !== "past" && event.startsAt && (
            <div data-reveal className="mt-8">
              <EventCountdown
                startsAt={event.startsAt}
                endsAt={event.endsAt}
                initialNow={now}
                tone="light"
              />
            </div>
          )}

          <div className="mt-8">
            <EventFactsGrid event={event} tone="light" revealStagger />
          </div>

          {event.talks?.length ? (
            <div className="mt-8">
              <EventTalksList talks={event.talks} tone="light" revealStagger />
            </div>
          ) : null}

          {effectiveStatus !== "past" && event.registrationEmbedUrl && (
            <div data-reveal className="mt-8">
              <EventRegistrationEmbed
                embedUrl={event.registrationEmbedUrl}
                fallbackUrl={event.registrationUrl}
                title={event.title}
              />
            </div>
          )}

          {noteText && (
            <div
              data-reveal
              className="mt-6 border-l-2 border-red bg-paper/85 px-4 py-3 transition-colors duration-300 hover:bg-ink/[0.04]"
            >
              <p className="micro text-red">{noteTitle}</p>
              <p className="event-meta mt-1 text-ink/80">{noteText}</p>
            </div>
          )}
        </div>
      </section>

      <section className="bg-ink py-12 text-cloud md:py-16">
        <div className="wrap flex flex-wrap items-center justify-between gap-6" data-reveal>
          <div>
            <p className="event-meta font-semibold text-cloud/85">{eventStatusLabel(effectiveStatus)}</p>
            {effectiveStatus === "open" && !event.registrationUrl && telegram && (
              <p className="event-meta mt-2 text-cloud/70">Consulta el enlace de inscripción en el canal de Telegram.</p>
            )}
            {noteText && <p className="event-meta mt-2 text-cloud/65">{noteText}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            {event.registrationUrl && (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noreferrer"
                className="btn group/btn bg-white text-ink [--btn-hover:var(--red)] hover:text-white"
              >
                {effectiveStatus === "open"
                  ? (event.registrationOpenLabel ?? "Solicita tu cupo")
                  : (event.registrationLabel ?? "Ver registro")}{" "}
                <span
                  aria-hidden
                  className="inline-block transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            )}
            {event.communityUrl && (
              <a
                href={event.communityUrl}
                target="_blank"
                rel="noreferrer"
                className="btn group/btn border border-cloud/50 text-cloud [--btn-hover:var(--red)] hover:border-red"
              >
                {event.communityLabel ?? "Grupo de comunidad"}{" "}
                <span
                  aria-hidden
                  className="inline-block transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            )}
            {effectiveStatus === "open" && !event.registrationUrl && telegram && (
              <a href={telegram.href} target="_blank" rel="noreferrer" className="btn group/btn bg-white text-ink">
                Consultar en Telegram{" "}
                <span
                  aria-hidden
                  className="inline-block transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            )}
            <Link
              href="/eventos"
              transitionTypes={["nav-back"]}
              className="btn group/btn border border-cloud/50 text-cloud [--btn-hover:var(--blue)] hover:border-blue"
            >
              <span aria-hidden className="inline-block transition-transform duration-300 group-hover/btn:-translate-x-1">
                ←
              </span>{" "}
              Volver a eventos
            </Link>
          </div>
        </div>
      </section>
    </Reveal>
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
