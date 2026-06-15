import { format, parseISO } from "date-fns";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours}h ${rest}m`;
}

export function pad2(n: number) {
  return n.toString().padStart(2, "0");
}

/** Format a Date as `YYYY-MM-DD` in local time (Supabase date column). */
export function toDateString(d: Date) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** Format a Date as `HH:MM:SS` in local time (Supabase time column). */
export function toTimeString(d: Date) {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

/** Combine `YYYY-MM-DD` + `HH:MM(:SS)?` into a real Date object (local). */
export function combineDateAndTime(dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [h, mi, s] = timeStr.split(":").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1, h ?? 0, mi ?? 0, s ?? 0, 0);
}

export function formatTimeLabel(d: Date) {
  return format(d, "h:mm a");
}

export function formatLongDate(dateStr: string) {
  return format(parseISO(dateStr), "EEEE, MMMM d, yyyy");
}

export function formatShortDate(dateStr: string) {
  return format(parseISO(dateStr), "MMM d, yyyy");
}

export function formatTimeRangeLabel(startStr: string, endStr: string) {
  const today = "2000-01-01";
  const s = combineDateAndTime(today, startStr);
  const e = combineDateAndTime(today, endStr);
  return `${format(s, "h:mm a")} – ${format(e, "h:mm a")}`;
}

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
