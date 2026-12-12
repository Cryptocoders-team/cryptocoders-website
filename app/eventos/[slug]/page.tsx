import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { ORG } from "@/lib/content";
import { eventStatusLabel, formatEventDate, getPublicEvent, getPublicEvents } from "@/lib/events";
import { PageHero, PageShell } from "@/components/ui";

type EventRouteProps = { params: Promise<{ slug: string }> };

export const dynamicParams = true;

export function generateStaticParams() {
  return getPublicEvents().map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: EventRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const event = getPublicEvent(slug);
  if (!event) return { title: "Evento no encontrado", robots: { index: false, follow: false } };

  const eventDate = event.startsAt ? formatEventDate(event.startsAt) : "Fecha por confirmar";
  const modality = event.modality ?? "Modalidad por confirmar";
  const description = `${event.summary} Fecha: ${eventDate}. Modalidad: ${modality}.`;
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
  const { slug } = await params;
  const event = getPublicEvent(slug);
  if (!event) notFound();

  const telegram = ORG.community.find((channel) => channel.label === "Telegram");

  return (
    <div className="relative z-[2]">
      <PageHero
        label="Convocatoria:"
        lines={[event.title, "Crypto Coders"]}
        tail={`.${event.slug}`}
        intro={event.summary}
        code={`EVENTO: ${event.slug.toUpperCase()}`}
      />

      <section className="wrap grid gap-10 pb-24 md:grid-cols-[1.2fr_1fr] md:pb-32">
        <div className="border-t-2 border-ink pt-6">
          <p className="micro text-red">Detalles del evento</p>
          <p className="display mt-5 text-[clamp(38px,6vw,76px)]">{event.title}</p>
          <p className="event-meta mt-6 max-w-2xl leading-relaxed text-ink/75">{event.summary}</p>
        </div>

        <dl className="grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2">
          <EventFact label="Fecha y hora" value={formatEventDate(event.startsAt)} />
          <EventFact label="Modalidad" value={event.modality ?? "Por confirmar"} />
          <EventFact label="Lugar" value={event.location ?? "Por confirmar"} />
          {event.capacity != null && <EventFact label="Cupo total" value={String(event.capacity)} />}
        </dl>
      </section>

      <section className="bg-ink py-12 text-cloud md:py-16">
        <div className="wrap flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="event-meta font-semibold text-cloud/80">{eventStatusLabel(event.status)}</p>
            {event.status === "open" && !event.registrationUrl && telegram && (
              <p className="event-meta mt-2 text-cloud/70">Consulta el enlace de inscripción en el canal de Telegram.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {event.status === "open" && event.registrationUrl && (
              <a href={event.registrationUrl} target="_blank" rel="noreferrer" className="btn bg-white text-ink">
                Inscribirme <span aria-hidden>↗</span>
              </a>
            )}
            {event.status === "open" && !event.registrationUrl && telegram && (
              <a href={telegram.href} target="_blank" rel="noreferrer" className="btn bg-white text-ink">
                Consultar en Telegram <span aria-hidden>↗</span>
              </a>
            )}
            <Link href="/eventos" className="btn border border-cloud/50 text-cloud">
              Volver a eventos <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function EventFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-paper p-5 md:p-6">
      <dt className="form-label text-steel">{label}</dt>
      <dd className="event-meta mt-2 font-semibold text-ink">{value}</dd>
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
