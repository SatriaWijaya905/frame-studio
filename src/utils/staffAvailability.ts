/**
 * ============================================================
 * Helper: Daily Staff Capacity & Operating Hours Availability
 * File: src/utils/staffAvailability.ts
 *
 * Aturan Bisnis Final (Requirement 1):
 * - TOTAL_OPERATIONAL_STAFF = 6
 * - Jam Operasional: 08:00 - 17:00 (Senin - Sabtu)
 * - Hari Minggu: Libur operasional (0 staf)
 * - 1 Staf operasional HANYA boleh mengerjakan 1 job/booking per hari.
 * - Jam booking TIDAK membuat staf tersedia kembali di hari yang sama.
 * - Ketersediaan staf dihitung per HARI:
 *   existingStaffUsage(date) = SUM(required_staff seluruh booking aktif pada tanggal tersebut)
 * - Booking baru diperbolehkan jika:
 *   existingStaffUsage(date) + newBookingRequiredStaff <= 6
 * - Validasi jam operasional:
 *   startMinutes >= 08:00 dan endMinutes <= 17:00
 * ============================================================
 */

import type { BookedSlotAvailabilityRow } from '@/services/bookingSlotService';
import { parseDuration } from './bookingDuration';
import { isStaffCapacityAvailable } from './staffCapacity';

export * from './staffCapacity';

export const OPERATIONAL_START_HOUR = 8;  // 08:00
export const OPERATIONAL_END_HOUR = 17;   // 17:00
export const OPERATIONAL_START_MINUTES = OPERATIONAL_START_HOUR * 60; // 480 menit
export const OPERATIONAL_END_MINUTES = OPERATIONAL_END_HOUR * 60;     // 1020 menit

/**
 * Mengonversi format jam 'HH:mm' ke total menit dari 00:00.
 * Contoh: '08:00' -> 480, '17:00' -> 1020.
 */
export function parseBookingStartTime(time: string | null | undefined): number | null {
  if (!time || typeof time !== 'string') return null;
  const clean = time.trim().slice(0, 5);
  const [hourStr, minuteStr] = clean.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr ?? 0);
  if (isNaN(hour) || isNaN(minute)) return null;
  return hour * 60 + minute;
}

/**
 * Mem-parsing string durasi paket menjadi angka jam.
 * Contoh: '30 Menit' -> 0.5, '1 Jam' -> 1, '2 Jam' -> 2, '4 Jam' -> 4.
 * Default fallback = 1 jam.
 */
export function parseBookingDurationHours(duration: string | null | undefined): number {
  if (!duration || typeof duration !== 'string') return 1;
  const parsed = parseDuration(duration);
  return parsed ? parsed.hours : 1;
}

/**
 * Mengecek apakah slot jam + durasi berada dalam rentang jam operasional (08:00 - 17:00).
 */
export function isWithinOperatingHours(slotTime: string, durationHours: number): boolean {
  const startMinutes = parseBookingStartTime(slotTime);
  if (startMinutes === null) return false;
  const endMinutes = startMinutes + (durationHours ?? 1) * 60;
  return startMinutes >= OPERATIONAL_START_MINUTES && endMinutes <= OPERATIONAL_END_MINUTES;
}

/**
 * Helper ketersediaan slot hourly:
 * Memeriksa ketersediaan kapasitas staf harian DAN jam operasional.
 */
export function isHourlySlotAvailable(
  date: string,
  slotTime: string,
  durationHours: number,
  requiredStaff: number,
  existingBookings: BookedSlotAvailabilityRow[]
): boolean {
  // Cek jam operasional terlebih dahulu
  if (!isWithinOperatingHours(slotTime, durationHours)) {
    return false;
  }

  // Cek kapasitas staf harian
  return isStaffCapacityAvailable({
    date,
    requiredStaff,
    existingBookings,
  });
}
