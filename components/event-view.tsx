import Image from "next/image";
import Link from "next/link";
import {
  CommunityEvent,
  EventStatus,
  eventStatusLabel,
  formatEventSchedule,
} from "@/lib/events";

type Tone = "light" | "dark";

type EventFactItem = {
  label: string;
  value: string;
};

const listFormatter = new Intl.ListFormat("es", { style: "long", type: "conjunction" });

export function buildEventFacts(event: CommunityEvent): EventFactItem[] {
  const facts: EventFactItem[] = [
    { label: "Fecha y hora", value: formatEventSchedule(event) },
    { label: "Modalidad", value: event.modality ?? "Por confirmar" },
    { label: "Lugar", value: event.location ?? "Por confirmar" },
  ];

  if (event.admission) {
    facts.push({ label: "Acceso", value: event.admission });
  }
  if (event.capacity != null) {
    facts.push({ label: "Cupo total", value: String(event.capacity) });
  }
  if (event.organizers?.length) {
    facts.push({
      label: event.organizers.length === 1 ? "Organiza" : "Organizan",
      value: listFormatter.format(event.organizers),
    });
  }
  if (event.supporters?.length) {
    facts.push({
      label: event.supporters.length === 1 ? "Apoya" : "Apoyan",
      value: listFormatter.format(event.supporters),
    });
  }

  return facts;
}

export function EventFactsGrid({
  event,
  tone = "light",
}: {
  event: CommunityEvent;
  tone?: Tone;
}) {
  const facts = buildEventFacts(event);
  const borderClass = tone === "dark" ? "border-cloud/15 bg-cloud/15" : "border-ink/15 bg-ink/15";
  const cellClass = tone === "dark" ? "bg-ink" : "bg-paper";
  const labelClass = tone === "dark" ? "text-cloud/60" : "text-steel";
  const valueClass = tone === "dark" ? "text-cloud" : "text-ink";

  return (
    <dl className={`grid gap-px border ${borderClass} sm:grid-cols-2`}>
      {facts.map((fact) => (
        <div key={fact.label} className={`${cellClass} p-4 md:p-5`}>
          <dt className={`form-label ${labelClass}`}>{fact.label}</dt>
          <dd className={`event-meta mt-1.5 font-semibold ${valueClass}`}>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EventStatusBadge({
  status,
  tone = "light",
}: {
  status: EventStatus;
  tone?: Tone;
}) {
  const label = eventStatusLabel(status);
  const badgeStyle =
    status === "open"
      ? "bg-red text-white"
      : status === "past"
        ? tone === "dark"
          ? "border border-cloud/35 text-cloud/85"
          : "border border-ink/30 text-ink"
        : "bg-blue text-white";

  return <span className={`micro px-2.5 py-1 ${badgeStyle}`}>{label}</span>;
}

export function EventFeatureCard({
  event,
  status,
  index,
  tone = "light",
}: {
  event: CommunityEvent;
  status: EventStatus;
  index: number;
  tone?: Tone;
}) {
  const isDark = tone === "dark";
  const shellClass = isDark
    ? "border border-cloud/20 bg-ink text-cloud"
    : "border border-ink/15 bg-paper/85 text-ink";
  const subTextClass = isDark ? "text-cloud/75" : "text-ink/75";
  const mutedClass = isDark ? "text-cloud/55" : "text-steel";
  const dividerClass = isDark ? "border-cloud/15" : "border-ink/15";
  const primaryBtnClass = isDark
    ? "btn bg-white text-ink [--btn-hover:var(--red)] hover:text-white"
    : "btn btn-solid";
  const secondaryBtnClass = isDark
    ? "btn border border-cloud/40 text-cloud [--btn-hover:var(--blue)] hover:border-blue hover:text-white"
    : "btn btn-ghost";

  return (
    <article
      className={`grid gap-8 p-6 md:p-8 ${
        event.poster ? "lg:grid-cols-[minmax(0,340px)_1fr]" : ""
      } ${shellClass}`}
    >
      {event.poster && (
        <Link
          href={`/eventos/${event.slug}`}
          transitionTypes={["nav-forward"]}
          className={`group block self-start overflow-hidden border ${dividerClass}`}
        >
          <Image
            src={event.poster}
            alt={event.posterAlt ?? event.title}
            width={1024}
            height={1280}
            sizes="(max-width: 1024px) 100vw, 340px"
            className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className={`flex items-center justify-between border-t px-3 py-2 ${dividerClass}`}>
            <span className={`micro ${mutedClass}`}>Afiche oficial</span>
            <span className="micro text-red">{event.modality ?? "Evento"}</span>
          </div>
        </Link>
      )}

      <div className="flex min-w-0 flex-col justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <EventStatusBadge status={status} tone={tone} />
              {event.modality && <span className={`micro ${mutedClass}`}>{event.modality}</span>}
            </div>
            <span className={`mono text-xs ${mutedClass}`}>
              EV-{String(index + 1).padStart(2, "0")}
            </span>
          </div>

          {event.subtitle && (
            <p className="micro mt-5 text-red">{event.subtitle}</p>
          )}
          <h3 className="display mt-2 text-[clamp(30px,4.4vw,56px)]">{event.title}</h3>
          <p className={`event-meta mt-4 max-w-2xl leading-relaxed ${subTextClass}`}>
            {event.summary}
          </p>
        </div>

        <EventFactsGrid event={event} tone={tone} />

        {event.registrationNote && (
          <p className={`event-meta border-l-2 border-red pl-4 ${subTextClass}`}>
            {event.registrationNote}
          </p>
        )}

        <div className={`flex flex-wrap items-center justify-between gap-4 border-t pt-5 ${dividerClass}`}>
          <div className="flex flex-wrap gap-3">
            <Link href={`/eventos/${event.slug}`} transitionTypes={["nav-forward"]} className={primaryBtnClass}>
              Ver ficha del evento <span aria-hidden>→</span>
            </Link>
            {event.registrationUrl && (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noreferrer"
                className={secondaryBtnClass}
              >
                {status === "open" ? "Solicita tu cupo" : "Registro en Luma"}{" "}
                <span aria-hidden>↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
