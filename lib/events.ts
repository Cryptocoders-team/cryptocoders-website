export type EventStatus = "draft" | "open" | "closed" | "past";
export type EventModality = "Presencial" | "Virtual" | "Híbrida";

export type CommunityEvent = {
  slug: string;
  title: string;
  summary: string;
  status: EventStatus;
  startsAt?: string;
  endsAt?: string;
  modality?: EventModality;
  location?: string;
  registrationUrl?: string;
  capacity?: number;
};

// No hay cliente ni esquema de base de datos en este repositorio todavía.
// Publica aquí eventos con fecha verificada; al conectar la BD, las lecturas
// compartidas deben usar `use cache` + `cacheTag("events")` y las escrituras
// invalidar con `updateTag("events")`.
export const EVENTS: CommunityEvent[] = [];

export function getPublicEvent(slug: string) {
  return EVENTS.find((event) => event.slug === slug && event.status !== "draft") ?? null;
}

export function getPublicEvents() {
  return EVENTS.filter((event) => event.status !== "draft");
}

function parseEventTime(value?: string, dayEnd = false) {
  if (!value) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T${dayEnd ? "23:59:59" : "12:00:00"}-04:00`
    : value;
  const time = Date.parse(normalized);
  return Number.isFinite(time) ? time : null;
}

function endTime(event: CommunityEvent) {
  const value = event.endsAt ?? event.startsAt;
  return parseEventTime(value, true);
}

function compareStartTime(a: CommunityEvent, b: CommunityEvent) {
  const aStart = parseEventTime(a.startsAt);
  const bStart = parseEventTime(b.startsAt);
  if (aStart == null) return bStart == null ? 0 : 1;
  if (bStart == null) return -1;
  return aStart - bStart;
}

export function getUpcomingEvents(now: number) {
  return getPublicEvents()
    .filter((event) => event.status !== "past" && (endTime(event) ?? -Infinity) > now)
    .sort(compareStartTime);
}

export function getPastEvents(now: number) {
  return getPublicEvents()
    .filter((event) => event.status === "past" || (endTime(event) ?? Infinity) <= now)
    .sort((a, b) => compareStartTime(b, a));
}

export function getNextOpenEvent(now: number) {
  return getUpcomingEvents(now).find((event) => event.status === "open") ?? null;
}

export function formatEventDate(value?: string) {
  if (!value) return "Fecha por confirmar";
  const includesTime = /T\d{2}:\d{2}/.test(value);
  const options: Intl.DateTimeFormatOptions = includesTime
    ? { dateStyle: "long", timeStyle: "short", timeZone: "America/La_Paz" }
    : { dateStyle: "long", timeZone: "America/La_Paz" };
  const date = includesTime ? new Date(value) : new Date(`${value}T12:00:00-04:00`);
  if (!Number.isFinite(date.getTime())) return "Fecha por confirmar";
  return new Intl.DateTimeFormat("es-BO", options).format(date);
}

export function eventStatusLabel(status: EventStatus) {
  switch (status) {
    case "open":
      return "Inscripción abierta";
    case "closed":
      return "Inscripción cerrada";
    case "past":
      return "Realizado";
    default:
      return "Próximamente";
  }
}
