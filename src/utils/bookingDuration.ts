import type { ServiceItem } from "@/data/layanan";

export type ResolvedBookingDuration = {
  unit: "hour" | "half_day" | "day";
  value: number;
  label: string;
};

const EXACT_HOUR_PATTERN = /^\s*(\d+(?:[.,]\d+)?)\s*(?:jam|hours?|h)\s*$/i;

function parseExactHours(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = value.match(EXACT_HOUR_PATTERN);
  if (!match) return null;
  const hours = Number(match[1].replace(",", "."));
  return Number.isFinite(hours) && hours > 0 ? hours : null;
}

function formatHours(hours: number): string {
  return `${Number.isInteger(hours) ? hours : hours.toLocaleString("id-ID")} Jam`;
}

export function getServiceBookingConfig(service: ServiceItem) {
  return service.bookingConfig ?? null;
}

export function resolveBookingDuration(
  service: ServiceItem,
  selectedPackage?: { duration?: string | null },
): ResolvedBookingDuration | null {
  const config = getServiceBookingConfig(service);
  if (!config) return null;

  if (config.unit === "day") {
    return { unit: "day", value: config.duration ?? 1, label: "1 Hari" };
  }

  if (config.unit === "half_day") {
    return { unit: "half_day", value: config.duration ?? 0.5, label: "Setengah Hari" };
  }

  const hours = config.duration ?? parseExactHours(selectedPackage?.duration);
  return hours ? { unit: "hour", value: hours, label: formatHours(hours) } : null;
}

export function addHours(time: string, hours: number): string {
  const [hour, minute] = time.split(":").map(Number);
  const totalMinutes = hour * 60 + minute + hours * 60;
  const endHour = Math.floor(totalMinutes / 60) % 24;
  const endMinute = totalMinutes % 60;
  return `${String(endHour).padStart(2, "0")}:${String(endMinute).padStart(2, "0")}`;
}