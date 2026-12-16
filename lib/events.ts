export type EventStatus = "draft" | "open" | "closed" | "past";
export type EventModality = "Presencial" | "Virtual" | "Híbrida";

export type CommunityEvent = {
  slug: string;
  title: string;
  heroLines?: [string, string];
  subtitle?: string;
  summary: string;
  talks?: string[];
  status: EventStatus;
  startsAt?: string;
  endsAt?: string;
  scheduleLabel?: string;
  modality?: EventModality;
  location?: string;
  admission?: string;
  registrationUrl?: string;
  registrationEmbedUrl?: string;
  registrationOpenLabel?: string;
  registrationLabel?: string;
  registrationNote?: string;
  registrationNoteTitle?: string;
  detailNote?: string;
  detailNoteTitle?: string;
  communityUrl?: string;
  communityLabel?: string;
  organizers?: string[];
  supporters?: string[];
  poster?: string;
  posterAlt?: string;
  posterWidth?: number;
  posterHeight?: number;
  capacity?: number;
};

// No hay cliente ni esquema de base de datos en este repositorio todavía.
// Publica aquí eventos con fecha verificada; al conectar la BD, las lecturas
// compartidas deben usar `use cache` + `cacheTag("events")` y las escrituras
// invalidar con `updateTag("events")`.
export const EVENTS: CommunityEvent[] = [
  {
    slug: "del-prompt-al-bloque",
    title: "Del Prompt al Bloque",
    heroLines: ["Del Prompt", "al Bloque"],
    subtitle: "De la idea al impacto · Agentes de IA + Blockchain",
    summary:
      "La IA ya no solo responde: trabaja, se conecta a tus herramientas y pronto pagará por ti. Una tarde de charlas y demos en vivo sobre agentes de IA y blockchain con Stellar. No necesitas saber nada antes.",
    talks: [
      "La IA dejó de responder y empezó a trabajar",
      "Dinero programable: blockchain explicada con una transferencia",
      "Tu equipo de agentes, conectado a todo",
      "¿Le darías tu billetera a una IA?",
      "Cierre con TilcAI",
    ],
    status: "open",
    startsAt: "2026-12-17T15:00:00-04:00",
    endsAt: "2026-12-17T18:00:00-04:00",
    scheduleLabel: "Jueves 17 de diciembre · 15:00 a 18:00",
    modality: "Presencial",
    location: "Auditorio de Informática, UMSA · Piso 6 · La Paz",
    admission: "Registro previo en Luma",
    registrationUrl: "https://luma.com/xzvgbewd",
    registrationEmbedUrl: "https://luma.com/embed/event/evt-NEEQIzmojrCV18p/simple",
    registrationOpenLabel: "Regístrate aquí",
    registrationLabel: "Registro en Luma",
    detailNoteTitle: "Invitación",
    detailNote: "Comparte la invitación con quien le interese la IA y la tecnología blockchain.",
    organizers: ["Crypto Coders", "BAF", "Stellar", "TilcAI"],
    poster: "/events/del-prompt-al-bloque.jpg",
    posterAlt:
      "Afiche de Del Prompt al Bloque: Agentes de IA + Blockchain, organizado por Crypto Coders, BAF, Stellar y TilcAI",
    posterWidth: 1200,
    posterHeight: 1600,
  },
  {
    slug: "dev3pack-hackathon-2026-hub-la-paz",
    title: "Dev3pack Hackathon 2026 · Hub La Paz",
    heroLines: ["Dev3pack", "Build Station"],
    subtitle: "Build Station La Paz · Proyectos sobre Solana",
    summary:
      "Espacio presencial desde Crypto Coders (UMSA) para conectar con builders de La Paz, formar equipos y desarrollar proyectos innovadores sobre Solana.",
    status: "past",
    startsAt: "2026-11-27T14:00:00-04:00",
    endsAt: "2026-11-29T23:59:59-04:00",
    scheduleLabel: "27 al 29 de nov de 2026 · Vie 14:00–17:00 · Sáb 09:00–16:00",
    modality: "Presencial",
    location: "Crypto Coders (UMSA) · La Paz, Bolivia",
    admission: "Participación gratuita · Cupos limitados",
    registrationUrl: "https://app.dev3pack.xyz/s/LAPAZ",
    registrationLabel: "Hub La Paz · Dev3pack",
    registrationNoteTitle: "Jornada global",
    registrationNote:
      "Hackathon global del 27 al 29 de noviembre (hora de Bolivia). Código, ideas, comunidad y refrigerios para construir en equipo.",
    communityUrl: "https://chat.whatsapp.com/E3xQhSwE2djD15m4liMgBL?s=cl&p=a&iam=2",
    communityLabel: "Grupo de WhatsApp",
    organizers: ["Crypto Coders · La Paz"],
    supporters: ["Dev3pack", "Solana"],
    poster: "/events/dev3pack-build-station-la-paz.jpg",
    posterAlt:
      "Afiche de Dev3pack Build Station La Paz sobre Solana con Crypto Coders como host del 27 al 29 de noviembre",
    posterWidth: 1600,
    posterHeight: 1600,
  },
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
    registrationLabel: "Registro en Luma",
    registrationNoteTitle: "Confirmación por correo",
    registrationNote: "Revisa tu correo: allí recibirás el enlace al grupo de WhatsApp.",
    organizers: ["Crypto Coders"],
    supporters: ["BAF", "Stellar", "ADC"],
    poster: "/events/el-despertar-de-los-agentes.jpg",
    posterAlt:
      "Afiche de Agentes IA + Blockchain: El despertar de los agentes, organizado por Crypto Coders con apoyo de BAF, Stellar y ADC",
    posterWidth: 1024,
    posterHeight: 1280,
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
