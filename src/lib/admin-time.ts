/**
 * Les dates de Express Gestion (ADR-104), toujours à l'heure de Paris : un rendez-vous
 * pris à 9 h 30 reste à 9 h 30, quel que soit le serveur ou le fuseau du téléphone.
 * Un jour s'écrit `AAAA-MM-JJ`, une heure `HH:MM`.
 */

export const PARIS = "Europe/Paris";

const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: PARIS });
const hourFormat = new Intl.DateTimeFormat("en-GB", { timeZone: PARIS, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** Le jour, à Paris, d'un instant. */
export const parisDay = (t: number | Date = Date.now()) => dayFormat.format(t);

/** L'heure, à Paris, d'un instant : `HH:MM`. */
export const parisTime = (t: number | Date = Date.now()) => hourFormat.format(t);

export const isDay = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T12:00:00Z`));

export const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

const noon = (day: string) => new Date(`${day}T12:00:00Z`);

export function addDays(day: string, n: number): string {
  const d = noon(day);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Le lundi de la semaine du jour. */
export const mondayOf = (day: string) => addDays(day, -((noon(day).getUTCDay() + 6) % 7));

/** Nombre de jours de `from` à `to`. */
export const daysBetween = (from: string, to: string) => Math.round((noon(to).getTime() - noon(from).getTime()) / 86_400_000);

const fmt = (day: string, options: Intl.DateTimeFormatOptions) =>
  noon(day).toLocaleDateString("fr-FR", { timeZone: "UTC", ...options });

/** « mardi 12 novembre » */
export const dayLabel = (day: string) => fmt(day, { weekday: "long", day: "numeric", month: "long" });

/** « mar. 12 nov. » */
export const dayShort = (day: string) => fmt(day, { weekday: "short", day: "numeric", month: "short" });

/** « mar. » et « 12 » : la bande de la semaine. */
export const dayParts = (day: string) => ({
  weekday: fmt(day, { weekday: "short" }).replace(".", ""),
  date: fmt(day, { day: "numeric" }),
  month: fmt(day, { month: "short" }),
});

/** « 9 h 30 », « 14 h » */
export function timeLabel(time: string): string {
  const [h, m] = time.split(":");
  return m === "00" ? `${Number(h)} h` : `${Number(h)} h ${m}`;
}

/** « Aujourd'hui », « Demain », « Hier », sinon le jour en toutes lettres. */
export function relativeDay(day: string, today: string): string {
  const diff = daysBetween(today, day);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Demain";
  if (diff === -1) return "Hier";
  const label = dayLabel(day);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** « le mardi 12 novembre à 9 h 30 » : la phrase d'un rendez-vous. */
export const appointmentPhrase = (a: { date: string; time?: string }) =>
  `le ${dayLabel(a.date)}${a.time ? ` à ${timeLabel(a.time)}` : ""}`;

/** « il y a 3 h », « il y a 2 j » */
export function ago(from: string, now: number): string {
  const m = Math.max(0, Math.round((now - new Date(from).getTime()) / 60_000));
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} h`;
  return `il y a ${Math.floor(h / 24)} j`;
}

/** « 3 h », « 2 j » : une attente. */
export function waited(from: string, now: number): string {
  const h = Math.floor(Math.max(0, now - new Date(from).getTime()) / 3_600_000);
  return h < 24 ? `${Math.max(h, 1)} h` : `${Math.floor(h / 24)} j`;
}
