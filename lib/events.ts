export type EventStatus = "draft" | "open" | "closed" | "past";
export type EventModality = "Presencial" | "Virtual" | "Híbrida";

export type CommunityEvent = {
  slug: string;
  title: string;
  heroLines?: [string, string];
  subtitle?: string;
  summary: string;
  status: EventStatus;
  startsAt?: string;
  endsAt?: string;
  scheduleLabel?: string;
  modality?: EventModality;
  location?: string;
  admission?: string;
  registrationUrl?: string;
  registrationNote?: string;
  organizers?: string[];
  supporters?: string[];
  poster?: string;
  posterAlt?: string;
  capacity?: number;
};

// No hay cliente ni esquema de base de datos en este repositorio todavía.
// Publica aquí eventos con fecha verificada; al conectar la BD, las lecturas
// compartidas deben usar `use cache` + `cacheTag("events")` y las escrituras
// invalidar con `updateTag("events")`.
export const EVENTS: CommunityEvent[] = [
  {
    slug: "el-despertar-de-los-agentes",
    title: "¡El despertar de los agentes!",
    heroLines: ["El despertar", "de los agentes"],
    subtitle: "Aprende sobre Agentes de IA + Blockchain",
    summary:
      "No necesitas experiencia previa. Pizza, refresco y networking para compartir ideas y conectar.",
    status: "open",
    startsAt: "2026-10-29T16:00:00-04:00",
    endsAt: "2026-10-29T18:00:00-04:00",
    scheduleLabel: "Jueves 29 de octubre · 16:00 a 18:00",
    modality: "Presencial",
    location: "Auditorio, piso 6 de la Carrera de Informática · UMSA",
    admission: "Entrada gratuita",
    registrationUrl: "https://luma.com/742fo5f8",
    registrationNote: "Revisa tu correo: allí recibirás el enlace al grupo de WhatsApp.",
    organizers: ["Crypto Coders"],
    supporters: ["BAF", "Stellar", "ADC"],
    poster: "/events/el-despertar-de-los-agentes.jpg",
    posterAlt:
      "Afiche de Agentes IA + Blockchain: El despertar de los agentes, organizado por Crypto Coders con apoyo de BAF, Stellar y ADC",
  },
];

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

export function getEffectiveEventStatus(event: CommunityEvent, now: number): EventStatus {
  if (event.status === "past") return "past";
  const end = endTime(event);
  if (end != null && end <= now) return "past";
  return event.status;
}

export function getUpcomingEvents(now: number) {
  return getPublicEvents()
    .filter((event) => getEffectiveEventStatus(event, now) !== "past" && (endTime(event) ?? -Infinity) > now)
    .sort(compareStartTime);
}

export function getPastEvents(now: number) {
  return getPublicEvents()
    .filter((event) => getEffectiveEventStatus(event, now) === "past")
    .sort((a, b) => compareStartTime(b, a));
}

export function getNextOpenEvent(now: number) {
  return getUpcomingEvents(now).find((event) => event.status === "open") ?? null;
}

export function formatEventSchedule(event: Pick<CommunityEvent, "scheduleLabel" | "startsAt">) {
  return event.scheduleLabel ?? formatEventDate(event.startsAt);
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
