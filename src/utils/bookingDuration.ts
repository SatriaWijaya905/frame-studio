import type { ServiceItem } from "@/data/layanan";

export type ResolvedBookingDuration = {
  unit: "hour" | "half_day" | "day";
  value: number; // nilai numerik: jam untuk 'hour', atau 1 untuk 'day'
  label: string; // teks label tampilan (e.g. "30 Menit", "1 Jam", "1 Hari (4 Jam)")
  minutes: number; // total durasi dalam menit
  hours: number; // total durasi dalam jam
};

export interface ParsedDuration {
  minutes: number;
  hours: number;
  label: string;
}

/**
 * Mem-parsing string durasi paket menjadi menit, jam, dan label tampilan.
 * Mendukung format:
 * - "<angka> menit" (contoh: "30 menit", "45 menit")
 * - "<angka> jam" (contoh: "1 jam", "2 jam", "1.5 jam")
 * - "<angka>-<angka> jam" (contoh: "1-2 jam", mengambil batas atas 2 jam)
 * Menolak format yang tidak valid / <= 0.
 */
export function parseDuration(value: string | null | undefined): ParsedDuration | null {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Format: "<angka> menit" (contoh: "30 menit", "45 menit")
  const menitMatch = trimmed.match(/^(\d+(?:[.,]\d+)?)\s*(?:menit|mins?|minutes?|m)$/i);
  if (menitMatch) {
    const minutes = Number(menitMatch[1].replace(",", "."));
    if (!Number.isFinite(minutes) || minutes <= 0) return null;
    return {
      minutes,
      hours: minutes / 60,
      label: `${minutes} Menit`,
    };
  }

  // Format: "<angka> jam" (contoh: "1 jam", "2 Jam", "1.5 jam", "4 hours")
  const jamMatch = trimmed.match(/^(\d+(?:[.,]\d+)?)\s*(?:jam|hours?|hrs?|h)$/i);
  if (jamMatch) {
    const hours = Number(jamMatch[1].replace(",", "."));
    if (!Number.isFinite(hours) || hours <= 0) return null;
    const minutes = Math.round(hours * 60);
    return {
      minutes,
      hours,
      label: Number.isInteger(hours)
        ? `${hours} Jam`
        : `${hours.toLocaleString("id-ID")} Jam`,
    };
  }

  // Format range / fallback legacy: "<angka>-<angka> jam" (contoh: "1-2 jam")
  const rangeMatch = trimmed.match(/^(\d+)\s*[-–]\s*(\d+)\s*(?:jam|hours?|h)$/i);
  if (rangeMatch) {
    const hours = Number(rangeMatch[2]);
    if (!Number.isFinite(hours) || hours <= 0) return null;
    return {
      minutes: hours * 60,
      hours,
      label: `${hours} Jam`,
    };
  }

  return null;
}

/**
 * Mengonversi string durasi langsung menjadi total menit.
 * Mengembalikan null jika format durasi tidak valid.
 */
export function parseDurationToMinutes(value: string | null | undefined): number | null {
  const parsed = parseDuration(value);
  return parsed ? parsed.minutes : null;
}

/**
 * Mengonversi string durasi langsung menjadi total jam (desimal).
 * Mengembalikan null jika format durasi tidak valid.
 */
export function parseDurationToHours(value: string | null | undefined): number | null {
  const parsed = parseDuration(value);
  return parsed ? parsed.hours : null;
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

  if (config.fixedDurationMinutes !== undefined) {
    if (!Number.isSafeInteger(config.fixedDurationMinutes) || config.fixedDurationMinutes <= 0) {
      return null;
    }
    const hours = config.fixedDurationMinutes / 60;
    return {
      unit: "hour",
      value: hours,
      minutes: config.fixedDurationMinutes,
      hours,
      label: `${config.fixedDurationMinutes} Menit`,
    };
  }

  const parsed = parseDuration(selectedPackage?.duration);

  // Layanan berbasis hari (Wedding):
  // Menjaga alokasi staf harian (1 hari acara penuh),
  // sekaligus merekam jam kerja fotografer yang spesifik mengikuti paket (4 jam, 8 jam, 12 jam).
  if (config.unit === "day") {
    if (parsed) {
      return {
        unit: "day",
        value: 1,
        minutes: parsed.minutes,
        hours: parsed.hours,
        label: `1 Hari (${parsed.label})`,
      };
    }
    const days = config.duration ?? 1;
    return {
      unit: "day",
      value: days,
      minutes: days * 24 * 60,
      hours: days * 24,
      label: `${days} Hari`,
    };
  }

  if (config.unit === "half_day") {
    if (parsed) {
      return {
        unit: "half_day",
        value: parsed.hours,
        minutes: parsed.minutes,
        hours: parsed.hours,
        label: `Setengah Hari (${parsed.label})`,
      };
    }
    return {
      unit: "half_day",
      value: config.duration ?? 0.5,
      minutes: 4 * 60,
      hours: 4,
      label: "Setengah Hari",
    };
  }

  // Layanan berbasis jam (Wisuda, Event, Prewedding, Keluarga, Korporat, Personal Branding, Produk & UMKM):
  // Durasi mengikuti paket yang dipilih; fallback ke konfigurasi layanan jika tidak ada durasi paket.
  if (parsed) {
    return {
      unit: "hour",
      value: parsed.hours,
      minutes: parsed.minutes,
      hours: parsed.hours,
      label: parsed.label,
    };
  }

  if (typeof config.duration === "number" && config.duration > 0) {
    return {
      unit: "hour",
      value: config.duration,
      minutes: config.duration * 60,
      hours: config.duration,
      label: `${config.duration} Jam`,
    };
  }

  return null;
}

export function addHours(time: string, hours: number): string {
  const [hour, minute] = time.split(":").map(Number);
  const totalMinutes = Math.round(hour * 60 + (minute || 0) + hours * 60);
  const endHour = Math.floor(totalMinutes / 60) % 24;
  const endMinute = totalMinutes % 60;
  return `${String(endHour).padStart(2, "0")}:${String(endMinute).padStart(2, "0")}`;
}
