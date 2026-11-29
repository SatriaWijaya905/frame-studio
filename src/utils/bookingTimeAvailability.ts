import type { BookedSlotAvailabilityRow } from "../services/bookingSlotService";
import { parseDuration } from "./bookingDuration";

function toMinutes(time: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.slice(0, 5));
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function hasBookingTimeConflict(
  time: string,
  durationMinutes: number,
  existingBookings: Pick<BookedSlotAvailabilityRow, "booking_time" | "package_duration">[],
): boolean {
  const start = toMinutes(time);
  if (start === null || !Number.isFinite(durationMinutes) || durationMinutes <= 0) return true;
  const end = start + durationMinutes;

  return existingBookings.some((booking) => {
    if (!booking.booking_time) return false;

    const bookedStart = toMinutes(booking.booking_time);
    if (bookedStart === null) return true;

    const bookedDuration = parseDuration(booking.package_duration)?.minutes ?? 60;
    const bookedEnd = bookedStart + bookedDuration;
    return start < bookedEnd && bookedStart < end;
  });
}
