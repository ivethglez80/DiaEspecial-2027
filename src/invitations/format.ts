import type { FeatureContent, Invitation } from "@/contract/invitation";

/**
 * Tamaño de letra para que un nombre entre en una línea: `max` para los
 * cortos, y más chico a medida que se alarga. Los caracteres chinos ocupan el
 * doble que una letra latina. `letter` y `capital` son el ancho medio de las
 * minúsculas y las mayúsculas en la fuente del modelo.
 */
export function fitName(
  name: string,
  {
    max,
    width,
    letter,
    capital = letter,
  }: { max: number; width: number; letter: number; capital?: number },
) {
  let units = 0;
  for (const char of name) {
    if (/\p{Script=Han}/u.test(char)) units += 1.05;
    else units += /\p{Lu}/u.test(char) ? capital : letter;
  }
  return `min(${max}cqw, ${(width / Math.max(units, 1)).toFixed(2)}cqw)`;
}

/** Las fotos que subió la pareja ya vienen achicadas; las de ejemplo, no. */
export const isUploaded = (url: string) => /^(\/api\/|https:)/.test(url);

/** Día, mes y año del evento en el lugar donde se celebra. */
export function eventDay({ eventAt, timezone }: Invitation) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date(eventAt));
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** "17:30" como fecha, para mostrarla con el formato de cada idioma (en UTC). */
export function clockTime(time: string) {
  return new Date(`2000-01-01T${time}:00Z`);
}

export function mapLink({ venue }: Pick<Invitation, "venue">) {
  if (venue.mapUrl) return venue.mapUrl;
  const query = new URLSearchParams({
    api: "1",
    query: `${venue.name}, ${venue.address}`,
  });
  return `https://www.google.com/maps/search/?${query}`;
}

const stamp = (date: Date) =>
  date.toISOString().replace(/[-:]|\.\d{3}/g, "");

const escapeIcs = (value: string) =>
  value.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

export function calendarLinks(
  invitation: Invitation,
  { durationHours }: FeatureContent<"calendar">,
  title: string,
) {
  const start = new Date(invitation.eventAt);
  const from = stamp(start);
  const to = stamp(new Date(start.getTime() + durationHours * 3_600_000));
  const place = `${invitation.venue.name}, ${invitation.venue.address}`;

  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams(
    { action: "TEMPLATE", text: title, dates: `${from}/${to}`, location: place },
  )}`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dia Especial//ES",
    "BEGIN:VEVENT",
    `UID:${from}-${encodeURIComponent(invitation.hosts.map((h) => h.name).join("-"))}@diaespecial`,
    `DTSTAMP:${from}`,
    `DTSTART:${from}`,
    `DTEND:${to}`,
    `SUMMARY:${escapeIcs(title)}`,
    `LOCATION:${escapeIcs(place)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return { google, ics: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}` };
}
