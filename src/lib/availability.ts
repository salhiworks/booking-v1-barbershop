import type { Appointment, BlockedDate, BusinessHour, TimeSlot } from "./types";
import { combineDateAndTime, formatTimeLabel, toDateString } from "./utils";

interface BuildSlotsArgs {
  date: Date;
  serviceDurationMinutes: number;
  slotIntervalMinutes: number;
  bookingNoticeHours: number;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  // Busy times from get_booked_slots (pending and confirmed only).
  appointments: Pick<
    Appointment,
    "appointment_date" | "start_time" | "end_time"
  >[];
  // The business's wall-clock "now" (see lib/businessTime.ts).
  now?: Date;
}

/**
 * Generate selectable time slots for a given date.
 * Slots are normalised as { start: Date, end: Date, label: string }.
 */
export function buildAvailableSlots({
  date,
  serviceDurationMinutes,
  slotIntervalMinutes,
  bookingNoticeHours,
  businessHours,
  blockedDates,
  appointments,
  now = new Date(),
}: BuildSlotsArgs): TimeSlot[] {
  if (!serviceDurationMinutes || !slotIntervalMinutes) return [];

  const dateStr = toDateString(date);

  // Skip blocked dates
  if (blockedDates.some((b) => b.blocked_date === dateStr)) return [];

  const weekday = date.getDay();
  const day = businessHours.find((h) => h.weekday === weekday);
  if (!day || !day.is_open) return [];

  const dayStart = combineDateAndTime(dateStr, day.start_time);
  const dayEnd = combineDateAndTime(dateStr, day.end_time);

  // Busy intervals (get_booked_slots never returns cancelled rows).
  const taken = appointments
    .filter((a) => a.appointment_date === dateStr)
    .map((a) => ({
      start: combineDateAndTime(dateStr, a.start_time),
      end: combineDateAndTime(dateStr, a.end_time),
    }));

  const noticeCutoff = new Date(
    now.getTime() + bookingNoticeHours * 60 * 60 * 1000,
  );

  const slots: TimeSlot[] = [];
  const stepMs = slotIntervalMinutes * 60 * 1000;
  const durationMs = serviceDurationMinutes * 60 * 1000;

  for (
    let t = dayStart.getTime();
    t + durationMs <= dayEnd.getTime();
    t += stepMs
  ) {
    const start = new Date(t);
    const end = new Date(t + durationMs);

    // Respect booking notice
    if (start < noticeCutoff) continue;

    // Overlap rule:  newStart < existingEnd  AND  newEnd > existingStart
    const overlaps = taken.some(
      (b) => start < b.end && end > b.start,
    );
    if (overlaps) continue;

    slots.push({
      start,
      end,
      label: formatTimeLabel(start),
    });
  }

  return slots;
}

/** Total open hours for a weekday (used for stats). */
export function weeklyOpenHours(hours: BusinessHour[]) {
  return hours
    .filter((h) => h.is_open)
    .reduce((acc, h) => {
      const s = combineDateAndTime("2000-01-01", h.start_time);
      const e = combineDateAndTime("2000-01-01", h.end_time);
      return acc + (e.getTime() - s.getTime()) / 3_600_000;
    }, 0);
}
