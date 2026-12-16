import Image from "next/image";
import Link from "next/link";
import {
  CommunityEvent,
  EventStatus,
  eventStatusLabel,
  formatEventSchedule,
} from "@/lib/events";
import EventCountdown from "@/components/fx/event-countdown";
import SpinCross from "@/components/fx/spin-cross";
import Scramble from "@/components/fx/scramble";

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
  revealStagger = false,
}: {
  event: CommunityEvent;
  tone?: Tone;
  revealStagger?: boolean;
}) {
  const facts = buildEventFacts(event);
  const borderClass = tone === "dark" ? "border-cloud/15 bg-cloud/15" : "border-ink/15 bg-ink/15";
  const cellClass =
    tone === "dark"
      ? "bg-ink hover:bg-blue hover:text-white"
      : "bg-paper hover:bg-blue hover:text-white";
  const labelClass =
    tone === "dark"
      ? "text-cloud/60 group-hover/fact:text-white/75"
      : "text-steel group-hover/fact:text-white/75";
  const valueClass =
    tone === "dark"
      ? "text-cloud group-hover/fact:text-white"
      : "text-ink group-hover/fact:text-white";

  return (
    <dl
      data-reveal={revealStagger ? "stagger" : undefined}
      className={`grid gap-px border ${borderClass} sm:grid-cols-2`}
    >
      {facts.map((fact) => (
        <div
          key={fact.label}
          className={`group/fact p-4 transition-colors duration-300 md:p-5 ${cellClass}`}
        >
          <dt className={`form-label transition-colors duration-300 ${labelClass}`}>{fact.label}</dt>
          <dd className={`event-meta mt-1.5 font-semibold transition-colors duration-300 ${valueClass}`}>
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function EventTalksList({
  talks,
  tone = "light",
  revealStagger = false,
}: {
  talks: string[];
  tone?: Tone;
  revealStagger?: boolean;
}) {
  const isDark = tone === "dark";
  const borderClass = isDark ? "border-cloud/15" : "border-ink/15";
  const rowBg = isDark ? "bg-ink hover:bg-blue hover:text-white" : "bg-paper hover:bg-blue hover:text-white";
  const mutedClass = isDark ? "text-cloud/55" : "text-steel";

  return (
    <div className={`border ${borderClass}`}>
      <div className={`flex items-center justify-between border-b px-4 py-2.5 ${borderClass}`}>
        <span className="micro text-red">Agenda · Charlas y demos</span>
        <span className={`micro ${mutedClass}`}>{String(talks.length).padStart(2, "0")} sesiones</span>
      </div>
      <ol
        data-reveal={revealStagger ? "stagger" : undefined}
        className={`divide-y ${isDark ? "divide-cloud/15" : "divide-ink/15"}`}
      >
        {talks.map((talk, idx) => (
          <li
            key={talk}
            className={`group/talk flex items-baseline gap-4 px-4 py-3 transition-colors duration-300 ${rowBg}`}
          >
            <span className="mono text-xs text-red transition-colors duration-300 group-hover/talk:text-white">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <span className="event-meta font-medium transition-transform duration-300 group-hover/talk:translate-x-1">
              {talk}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function EventRegistrationEmbed({
  embedUrl,
  fallbackUrl,
  title,
}: {
  embedUrl: string;
  fallbackUrl?: string;
  title: string;
}) {
  return (
    <div className="brackets group/embed border border-ink/20 bg-paper/95 transition-[border-color,box-shadow] duration-500 hover:border-ink hover:shadow-[8px_8px_0_0_var(--ink)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 px-4 py-3">
        <span className="micro flex items-center gap-2 text-red">
          <span className="blink inline-block size-2 bg-red" aria-hidden />
          Registro directo · Luma
        </span>
        <div className="flex items-center gap-4">
          {fallbackUrl && (
            <a
              href={fallbackUrl}
              target="_blank"
              rel="noreferrer"
              className="micro group/link flex items-center gap-1 text-steel transition-colors hover:text-ink"
            >
              Abrir en Luma
              <span
                aria-hidden
                className="inline-block transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
              >
                ↗
              </span>
            </a>
          )}
          <SpinCross className="!size-3.5 text-ink" />
        </div>
      </div>

      <div className="bg-white">
        <iframe
          src={embedUrl}
          title={`Registro en Luma · ${title}`}
          className="block h-[540px] w-full border-0 sm:h-[470px]"
          allow="fullscreen; payment"
          loading="lazy"
          tabIndex={0}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 px-4 py-2">
        <span className="micro text-steel">Formulario oficial · Luma</span>
        <span className="micro text-ink/70">{title}</span>
      </div>
    </div>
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
  now,
  tone = "light",
}: {
  event: CommunityEvent;
  status: EventStatus;
  index: number;
  now?: number;
  tone?: Tone;
}) {
  const isDark = tone === "dark";
  const shellClass = isDark
    ? "border border-cloud/20 bg-ink text-cloud hover:border-cloud/60 hover:shadow-[8px_8px_0_0_var(--red)]"
    : "border border-ink/15 bg-paper/85 text-ink hover:border-ink hover:shadow-[8px_8px_0_0_var(--ink)]";
  const subTextClass = isDark ? "text-cloud/75" : "text-ink/75";
  const mutedClass = isDark ? "text-cloud/55" : "text-steel";
  const dividerClass = isDark ? "border-cloud/15" : "border-ink/15";
  const noteSurfaceClass = isDark ? "bg-cloud/[0.04] hover:bg-cloud/[0.08]" : "bg-ink/[0.03] hover:bg-ink/[0.06]";
  const primaryBtnClass = isDark
    ? "btn group/btn bg-white text-ink [--btn-hover:var(--red)] hover:text-white"
    : "btn btn-solid group/btn";
  const secondaryBtnClass = isDark
    ? "btn group/btn border border-cloud/40 text-cloud [--btn-hover:var(--blue)] hover:border-blue hover:text-white"
    : "btn btn-ghost group/btn";
  const code = `EV-${String(index + 1).padStart(2, "0")}`;

  return (
    <article
      className={`group/card relative grid gap-8 p-6 transition-[border-color,transform,box-shadow] duration-500 hover:-translate-y-1 md:p-8 ${
        event.poster ? "lg:grid-cols-[minmax(0,340px)_1fr]" : ""
      } ${shellClass}`}
    >
      {event.poster && (
        <Link
          href={`/eventos/${event.slug}`}
          transitionTypes={["nav-forward"]}
          className={`brackets group/poster block self-start border transition-colors duration-300 hover:border-red ${dividerClass}`}
        >
          <div className="overflow-hidden">
            <Image
              src={event.poster}
              alt={event.posterAlt ?? event.title}
              width={event.posterWidth ?? 1024}
              height={event.posterHeight ?? 1280}
              sizes="(max-width: 1024px) 100vw, 340px"
              className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover/poster:scale-[1.04]"
            />
          </div>
          <div
            className={`flex items-center justify-between border-t px-3 py-2 transition-colors duration-300 group-hover/poster:bg-red group-hover/poster:text-white ${dividerClass}`}
          >
            <span className={`micro transition-colors duration-300 group-hover/poster:text-white ${mutedClass}`}>
              Afiche oficial
            </span>
            <span className="micro flex items-center gap-2 text-red transition-colors duration-300 group-hover/poster:text-white">
              {event.modality ?? "Evento"}
              <span aria-hidden className="inline-block transition-transform duration-300 group-hover/poster:translate-x-1">
                →
              </span>
            </span>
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
            <div className="flex items-center gap-3">
              <Scramble text={code} className={`mono text-xs ${mutedClass}`} every={7000} />
              <SpinCross className="!size-4 text-red" />
            </div>
          </div>

          {event.subtitle && <p className="micro mt-5 text-red">{event.subtitle}</p>}
          <h3 className="display mt-2 text-[clamp(30px,4.4vw,56px)] transition-transform duration-300 group-hover/card:translate-x-1">
            {event.title}
          </h3>
          <p className={`event-meta mt-4 max-w-2xl leading-relaxed ${subTextClass}`}>{event.summary}</p>
        </div>

        {status !== "past" && event.startsAt && now != null && (
          <EventCountdown
            startsAt={event.startsAt}
            endsAt={event.endsAt}
            initialNow={now}
            tone={tone}
          />
        )}

        <EventFactsGrid event={event} tone={tone} />

        {event.registrationNote && (
          <p className={`event-meta border-l-2 border-red px-4 py-2.5 transition-colors duration-300 ${noteSurfaceClass} ${subTextClass}`}>
            {event.registrationNote}
          </p>
        )}

        <div className={`flex flex-wrap items-center justify-between gap-4 border-t pt-5 ${dividerClass}`}>
          <div className="flex flex-wrap gap-3">
            <Link href={`/eventos/${event.slug}`} transitionTypes={["nav-forward"]} className={primaryBtnClass}>
              Ver ficha del evento{" "}
              <span aria-hidden className="inline-block transition-transform duration-300 group-hover/btn:translate-x-1">
                →
              </span>
            </Link>
            {event.registrationUrl && (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noreferrer"
                className={secondaryBtnClass}
              >
                {status === "open"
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
                className={secondaryBtnClass}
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
          </div>
        </div>
      </div>

      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-[3px] w-0 bg-red transition-[width] duration-500 group-hover/card:w-full"
      />
    </article>
  );
}
