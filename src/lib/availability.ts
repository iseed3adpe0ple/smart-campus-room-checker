export interface Interval {
  start: number;
  end: number;
}

export interface Booking extends Interval {
  id: string;
}

export interface AvailabilityCheck {
  available: boolean;
  reason?: string;
}

const MINUTES_PER_DAY = 1440;
const MAX_DURATION = 120;
// Human-readable form of the limit, derived from MAX_DURATION (e.g. " (2 hours)").
const maxHours = MAX_DURATION / 60;
const MAX_DURATION_HOURS = Number.isInteger(maxHours)
  ? ` (${maxHours} hour${maxHours === 1 ? "" : "s"})`
  : "";

export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}

export function checkAvailability(
  candidate: Interval,
  existingBookings: Booking[],
  currentTime: number,
  roomBlocked: boolean,
): AvailabilityCheck {
  const { start, end } = candidate;

  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return { available: false, reason: "Times must be whole minutes." };
  }

  if (start < 0 || end > MINUTES_PER_DAY) {
    return { available: false, reason: `Time must be within 0–${MINUTES_PER_DAY} (12:00 AM–11:59 PM).` };
  }

  if (start >= end) {
    return { available: false, reason: "Start time must be earlier than end time." };
  }

  if (start <= currentTime) {
    const fmt = minutesToLabel(currentTime);
    return { available: false, reason: `Start time must be strictly after the current time (${fmt}).` };
  }

  const duration = end - start;
  if (duration > MAX_DURATION) {
    const excess = duration - MAX_DURATION;
    return {
      available: false,
      reason: `Booking is too long: ${duration} minutes requested, the maximum is ${MAX_DURATION} minutes${MAX_DURATION_HOURS}. Shorten it by ${excess} minute${excess === 1 ? "" : "s"}.`,
    };
  }

  if (roomBlocked) {
    return { available: false, reason: "This room is currently blocked and cannot be booked." };
  }

  const conflicting = existingBookings.find((b) => overlaps(candidate, b));
  if (conflicting) {
    return {
      available: false,
      reason: `Overlaps existing booking (${minutesToLabel(conflicting.start)}–${minutesToLabel(conflicting.end)}). Touching endpoints are allowed.`,
    };
  }

  return { available: true };
}

export function minutesToLabel(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const period = h < 12 ? "AM" : "PM";
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, "0")} ${period}`;
}

export function labelToMinutes(label: string): number {
  const match = label.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return NaN;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "AM" && h === 12) h = 0;
  if (period === "PM" && h !== 12) h += 12;
  return h * 60 + m;
}
