export interface OperatingDay {
  label: string;
  open: string;
  close: string;
  isOpen: boolean;
}

const DAY_LABELS = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function parseOperatingHours(value: unknown): OperatingDay[] {
  if (!Array.isArray(value)) return [];

  return value.filter((item): item is OperatingDay => {
    if (!item || typeof item !== "object") return false;
    const day = item as Partial<OperatingDay>;
    return (
      typeof day.label === "string" &&
      typeof day.open === "string" &&
      typeof day.close === "string" &&
      typeof day.isOpen === "boolean"
    );
  });
}

export function getOperatingHoursForDate(
  date: string,
  operatingHours: OperatingDay[],
): OperatingDay | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Date(year, month - 1, day).getDay();
  const label = DAY_LABELS[weekday];
  return operatingHours.find((item) => item.label === label) ?? null;
}

export function isWithinOperatingWindow(
  time: string,
  durationHours: number,
  operatingDay: OperatingDay,
): boolean {
  const timeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  const openMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(operatingDay.open);
  const closeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(operatingDay.close);
  if (!timeMatch || !openMatch || !closeMatch || !operatingDay.isOpen) return false;
  if (!Number.isFinite(durationHours) || durationHours <= 0) return false;

  const toMinutes = (match: RegExpExecArray) => Number(match[1]) * 60 + Number(match[2]);
  const start = toMinutes(timeMatch);
  return start >= toMinutes(openMatch) && start + durationHours * 60 <= toMinutes(closeMatch);
}

export function getOperatingTimeSlots(
  durationHours: number,
  operatingDay: OperatingDay,
  intervalMinutes = 60,
): string[] {
  const openMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(operatingDay.open);
  const closeMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(operatingDay.close);
  if (
    !openMatch ||
    !closeMatch ||
    !operatingDay.isOpen ||
    !Number.isFinite(durationHours) ||
    durationHours <= 0 ||
    !Number.isFinite(intervalMinutes) ||
    intervalMinutes <= 0
  ) return [];

  const openMinutes = Number(openMatch[1]) * 60 + Number(openMatch[2]);
  const closeMinutes = Number(closeMatch[1]) * 60 + Number(closeMatch[2]);
  const slots: string[] = [];
  for (let minutes = openMinutes; minutes + durationHours * 60 <= closeMinutes; minutes += intervalMinutes) {
    slots.push(`${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`);
  }
  return slots;
}
