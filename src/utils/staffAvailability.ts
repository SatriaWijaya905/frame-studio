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

export const TOTAL_OPERATIONAL_STAFF = 6;
export const OPERATIONAL_START_HOUR = 8;  // 08:00
export const OPERATIONAL_END_HOUR = 17;   // 17:00
export const OPERATIONAL_START_MINUTES = OPERATIONAL_START_HOUR * 60; // 480 menit
export const OPERATIONAL_END_MINUTES = OPERATIONAL_END_HOUR * 60;     // 1020 menit

export interface StaffCapacityCheckParams {
  date: string;                     // Format 'YYYY-MM-DD'
  requiredStaff: number;            // Kebutuhan staf booking baru
  existingBookings: BookedSlotAvailabilityRow[];
}

const EXACT_HOUR_PATTERN = /^\s*(\d+(?:[.,]\d+)?)\s*(?:jam|hours?|h)\s*$/i;

/**
 * Mengecek apakah tanggal jatuh pada hari Minggu.
 * Konvensi JS: 0 = Minggu.
 */
export function isSunday(dateStr: string): boolean {
  if (!dateStr) return false;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return false;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.getDay() === 0;
}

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
 * Contoh: '1 Jam' -> 1, '2 Jam' -> 2, '4 Jam' -> 4.
 * Default fallback = 1 jam.
 */
export function parseBookingDurationHours(duration: string | null | undefined): number {
  if (!duration || typeof duration !== 'string') return 1;
  const match = duration.match(EXACT_HOUR_PATTERN);
  if (!match) return 1;
  const hours = Number(match[1].replace(',', '.'));
  return Number.isFinite(hours) && hours > 0 ? hours : 1;
}

/**
 * Menentukan jumlah required_staff dari sebuah booking existing.
 * Mengutamakan required_staff dari RPC; jika null/invalid, gunakan fallback:
 * - Wedding = 3
 * - Layanan lain / legacy = 1
 */
export function getExistingBookingRequiredStaff(booking: BookedSlotAvailabilityRow): number {
  if (typeof booking.required_staff === 'number' && booking.required_staff >= 1) {
    return booking.required_staff;
  }
  if (booking.service_type === 'wedding') {
    return 3;
  }
  return 1;
}

/**
 * Menghitung total required_staff seluruh booking aktif pada suatu tanggal.
 * Formula: SUM(required_staff seluruh booking aktif)
 */
export function calculateDailyStaffUsage(existingBookings: BookedSlotAvailabilityRow[]): number {
  if (!Array.isArray(existingBookings)) return 0;
  return existingBookings.reduce((total, booking) => {
    return total + getExistingBookingRequiredStaff(booking);
  }, 0);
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
 * Fungsi Utama Availability Staf Harian:
 * Mengecek apakah total staf terpakai + staf booking baru <= 6.
 */
export function isStaffCapacityAvailable(params: StaffCapacityCheckParams): boolean {
  const { date, requiredStaff, existingBookings } = params;

  // 1. Hari Minggu libur operasional
  if (isSunday(date)) {
    return false;
  }

  // 2. Kebutuhan staf harus minimal 1
  if (!requiredStaff || requiredStaff < 1) {
    return false;
  }

  // 3. Hitung total staf terpakai seluruh booking aktif di tanggal tersebut
  const currentUsage = calculateDailyStaffUsage(existingBookings);

  // 4. Syarat ketersediaan: currentUsage + requiredStaff <= 6
  return (currentUsage + requiredStaff) <= TOTAL_OPERATIONAL_STAFF;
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

/**
 * Helper ketersediaan booking harian (Wedding).
 */
export function isDailyBookingAvailable(
  date: string,
  requiredStaff: number,
  existingBookings: BookedSlotAvailabilityRow[]
): boolean {
  return isStaffCapacityAvailable({
    date,
    requiredStaff,
    existingBookings,
  });
}
