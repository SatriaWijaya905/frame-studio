import type { BookedSlotAvailabilityRow } from "@/services/bookingSlotService";

export const TOTAL_OPERATIONAL_STAFF = 6;

export const SERVICE_STAFF_REQUIREMENTS: Readonly<Record<string, number>> = {
  wisuda: 2,
  prewedding: 2,
  wedding: 3,
  keluarga: 2,
  "personal-branding": 1,
  "produk-umkm": 1,
  "pas-foto": 1,
  korporat: 2,
  event: 3,
};

export type StaffRequirementResolution =
  | { requiredStaff: number; source: "database" | "fallback" }
  | { requiredStaff: null; reason: "query_failed" | "missing" | "invalid" };

export function isValidStaffRequirement(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
}

export function resolveStaffRequirement(
  serviceType: string,
  databaseValue: unknown,
  queryError: unknown
): StaffRequirementResolution {
  if (queryError) {
    const fallback = SERVICE_STAFF_REQUIREMENTS[serviceType];
    return isValidStaffRequirement(fallback)
      ? { requiredStaff: fallback, source: "fallback" }
      : { requiredStaff: null, reason: "query_failed" };
  }

  if (databaseValue === null || databaseValue === undefined) {
    return { requiredStaff: null, reason: "missing" };
  }
  if (!isValidStaffRequirement(databaseValue)) {
    return { requiredStaff: null, reason: "invalid" };
  }

  return { requiredStaff: databaseValue, source: "database" };
}

export interface StaffCapacityCheckParams {
  date: string;
  requiredStaff: number;
  existingBookings: BookedSlotAvailabilityRow[];
}

export function isSunday(dateStr: string): boolean {
  if (!dateStr) return false;
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return false;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.getDay() === 0;
}

export function getExistingBookingRequiredStaff(booking: BookedSlotAvailabilityRow): number {
  if (isValidStaffRequirement(booking.required_staff)) {
    return booking.required_staff;
  }
  const fallback = booking.service_type
    ? SERVICE_STAFF_REQUIREMENTS[booking.service_type]
    : undefined;
  return isValidStaffRequirement(fallback) ? fallback : TOTAL_OPERATIONAL_STAFF;
}

export function calculateDailyStaffUsage(existingBookings: BookedSlotAvailabilityRow[]): number {
  if (!Array.isArray(existingBookings)) return 0;
  return existingBookings.reduce((total, booking) => {
    return total + getExistingBookingRequiredStaff(booking);
  }, 0);
}

export function isStaffCapacityAvailable(params: StaffCapacityCheckParams): boolean {
  const { date, requiredStaff, existingBookings } = params;

  if (isSunday(date)) {
    return false;
  }
  if (!isValidStaffRequirement(requiredStaff)) {
    return false;
  }

  const currentUsage = calculateDailyStaffUsage(existingBookings);
  return currentUsage + requiredStaff <= TOTAL_OPERATIONAL_STAFF;
}

export function isDailyBookingAvailable(
  date: string,
  requiredStaff: number,
  existingBookings: BookedSlotAvailabilityRow[]
): boolean {
  return isStaffCapacityAvailable({ date, requiredStaff, existingBookings });
}
