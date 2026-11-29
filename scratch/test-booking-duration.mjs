import assert from "node:assert";
import { parseDuration, parseDurationToMinutes, parseDurationToHours, resolveBookingDuration, addHours } from "../src/utils/bookingDuration.ts";
import { SERVICES, SERVICE_BY_SLUG } from "../src/data/layanan.ts";
import { isStaffCapacityAvailable, isSunday, calculateDailyStaffUsage } from "../src/utils/staffCapacity.ts";

console.log("=== MEMULAI TEST PENGUJIAN WAJIB TAHAP 2 ===");

// ── TEST A: Parser Durasi ────────────────────────────────────────────────────
console.log("\n[TEST A] Parser Durasi:");

// 1. "30 menit" menghasilkan 30 menit & 0.5 jam
const res30m = parseDuration("30 menit");
assert(res30m !== null, "30 menit harus berhasil di-parse");
assert.strictEqual(res30m.minutes, 30, "30 menit harus menghasilkan 30 menit");
assert.strictEqual(res30m.hours, 0.5, "30 menit harus menghasilkan 0.5 jam");
assert.strictEqual(parseDurationToMinutes("30 menit"), 30);
assert.strictEqual(parseDurationToHours("30 menit"), 0.5);
console.log("  ✓ '30 menit' -> 30 menit, 0.5 jam");

// 2. "1 jam" menghasilkan 60 menit & 1 jam
const res1h = parseDuration("1 jam");
assert(res1h !== null, "1 jam harus berhasil di-parse");
assert.strictEqual(res1h.minutes, 60, "1 jam harus menghasilkan 60 menit");
assert.strictEqual(res1h.hours, 1, "1 jam harus menghasilkan 1 jam");
assert.strictEqual(parseDurationToMinutes("1 jam"), 60);
console.log("  ✓ '1 jam' -> 60 menit, 1 jam");

// 3. "2 jam" menghasilkan 120 menit & 2 jam
const res2h = parseDuration("2 jam");
assert(res2h !== null, "2 jam harus berhasil di-parse");
assert.strictEqual(res2h.minutes, 120, "2 jam harus menghasilkan 120 menit");
assert.strictEqual(res2h.hours, 2, "2 jam harus menghasilkan 2 jam");
assert.strictEqual(parseDurationToMinutes("2 jam"), 120);
console.log("  ✓ '2 jam' -> 120 menit, 2 jam");

// 4. Format durasi tidak valid harus ditolak
assert.strictEqual(parseDuration("abc"), null, "'abc' harus null");
assert.strictEqual(parseDuration(""), null, "empty string harus null");
assert.strictEqual(parseDuration(null), null, "null harus null");
assert.strictEqual(parseDuration(undefined), null, "undefined harus null");
assert.strictEqual(parseDuration("-1 jam"), null, "durasi negatif harus null");
assert.strictEqual(parseDuration("0 jam"), null, "durasi 0 jam harus null");
assert.strictEqual(parseDuration("0 menit"), null, "durasi 0 menit harus null");
console.log("  ✓ Format tidak valid berhasil ditolak (menghasilkan null)");

// ── TEST B: Delapan Layanan Memiliki Konfigurasi Booking Valid ────────────────
console.log("\n[TEST B] Verifikasi 8 Layanan & bookingConfig:");
const expectedSlugs = [
  "wedding",
  "event",
  "prewedding",
  "wisuda",
  "keluarga",
  "korporat",
  "personal-branding",
  "produk-umkm",
];

assert.strictEqual(SERVICES.length, 8, "Harus ada tepat 8 layanan");

for (const slug of expectedSlugs) {
  const service = SERVICE_BY_SLUG[slug];
  assert(service, `Layanan '${slug}' harus terdaftar`);
  assert(service.bookingConfig, `Layanan '${slug}' harus memiliki bookingConfig`);
  assert(["hour", "day", "half_day"].includes(service.bookingConfig.unit), `Unit booking '${slug}' harus valid`);
  console.log(`  ✓ Layanan '${slug}': unit = ${service.bookingConfig.unit}`);
}

// Khusus Event: tidak boleh lagi kosong
const eventService = SERVICE_BY_SLUG["event"];
assert(eventService.bookingConfig !== undefined, "Event wajib memiliki bookingConfig");
assert.strictEqual(eventService.bookingConfig.unit, "hour", "Event harus berunit 'hour'");
console.log("  ✓ Event bookingConfig terverifikasi lengkap (unit: 'hour')");

// ── TEST C: Resolusi Durasi Per Paket ─────────────────────────────────────────
console.log("\n[TEST C] Resolusi Durasi Paket Sesuai Katalog:");

const catalogMatrix = [
  { service: "wedding", basic: "4 jam", premium: "8 jam", exclusive: "12 jam", unit: "day" },
  { service: "event", basic: "2 jam", premium: "4 jam", exclusive: "8 jam", unit: "hour" },
  { service: "prewedding", basic: "2 jam", premium: "4 jam", exclusive: "6 jam", unit: "hour" },
  { service: "wisuda", basic: "30 menit", premium: "1 jam", exclusive: "2 jam", unit: "hour" },
  { service: "keluarga", basic: "1 jam", premium: "2 jam", exclusive: "3 jam", unit: "hour" },
  { service: "korporat", basic: "2 jam", premium: "4 jam", exclusive: "8 jam", unit: "hour" },
  { service: "personal-branding", basic: "1 jam", premium: "2 jam", exclusive: "3 jam", unit: "hour" },
  { service: "produk-umkm", basic: "1 jam", premium: "2 jam", exclusive: "4 jam", unit: "hour" },
];

for (const item of catalogMatrix) {
  const svc = SERVICE_BY_SLUG[item.service];
  const b = resolveBookingDuration(svc, { duration: item.basic });
  const p = resolveBookingDuration(svc, { duration: item.premium });
  const e = resolveBookingDuration(svc, { duration: item.exclusive });

  assert(b !== null, `${item.service} Basic harus menghasilkan durasi valid`);
  assert(p !== null, `${item.service} Premium harus menghasilkan durasi valid`);
  assert(e !== null, `${item.service} Exclusive harus menghasilkan durasi valid`);

  assert.strictEqual(b.unit, item.unit, `Unit ${item.service} harus ${item.unit}`);
  assert.strictEqual(p.unit, item.unit, `Unit ${item.service} harus ${item.unit}`);
  assert.strictEqual(e.unit, item.unit, `Unit ${item.service} harus ${item.unit}`);

  // Pastikan durasi Basic, Premium, Exclusive berbeda
  assert.notStrictEqual(b.minutes, p.minutes, `${item.service} Basic dan Premium harus beda durasi`);
  assert.notStrictEqual(p.minutes, e.minutes, `${item.service} Premium dan Exclusive harus beda durasi`);

  console.log(`  ✓ ${item.service.padEnd(18)}: Basic=${b.label} (${b.minutes}m), Premium=${p.label} (${p.minutes}m), Exclusive=${e.label} (${e.minutes}m)`);
}

// Khusus Wedding:
const weddingBasic = resolveBookingDuration(SERVICE_BY_SLUG["wedding"], { duration: "4 jam" });
const weddingPremium = resolveBookingDuration(SERVICE_BY_SLUG["wedding"], { duration: "8 jam" });
const weddingExclusive = resolveBookingDuration(SERVICE_BY_SLUG["wedding"], { duration: "12 jam" });
assert.strictEqual(weddingBasic?.unit, "day");
assert.strictEqual(weddingBasic?.hours, 4);
assert.strictEqual(weddingPremium?.hours, 8);
assert.strictEqual(weddingExclusive?.hours, 12);
console.log("  ✓ Wedding mempertahankan unit 'day' dengan alokasi fotografer 4, 8, dan 12 jam");

// ── TEST D: Utility addHours ─────────────────────────────────────────────────
console.log("\n[TEST D] Perhitungan Slot Waktu (addHours):");
assert.strictEqual(addHours("08:00", 0.5), "08:30", "08:00 + 0.5 jam = 08:30");
assert.strictEqual(addHours("08:30", 0.5), "09:00", "08:30 + 0.5 jam = 09:00");
assert.strictEqual(addHours("09:00", 2), "11:00", "09:00 + 2 jam = 11:00");
assert.strictEqual(addHours("09:00", 4), "13:00", "09:00 + 4 jam = 13:00");
assert.strictEqual(addHours("08:00", 8), "16:00", "08:00 + 8 jam = 16:00");
console.log("  ✓ addHours terverifikasi untuk 0.5 jam (30 menit), 1 jam, 2 jam, 4 jam, 8 jam");

// ── TEST E: Kapasitas Staf & Aturan Bisnis ────────────────────────────────────
console.log("\n[TEST E] Kapasitas Staf Harian (Maks. 6 Staf):");

// 1. Hari Minggu ditolak
assert.strictEqual(isSunday("2026-11-15"), true, "2026-11-15 adalah hari Minggu");
assert.strictEqual(
  isStaffCapacityAvailable({
    date: "2026-11-15",
    requiredStaff: 1,
    existingBookings: [],
  }),
  false,
  "Hari Minggu harus ditolak untuk ketersediaan staf"
);
console.log("  ✓ Hari Minggu ditolak (libur operasional)");

// 2. Tanggal kerja: Senin 2026-11-16
const testMonday = "2026-11-16";
assert.strictEqual(isSunday(testMonday), false);

// Kapasitas kosong: 0 terpakai, butuh 3 staf (Wedding/Event) -> Tersedia
assert.strictEqual(
  isStaffCapacityAvailable({
    date: testMonday,
    requiredStaff: 3,
    existingBookings: [],
  }),
  true
);

// Terpakai 4 staf:
const mockExisting = [
  { required_staff: 2, service_type: "wisuda" },
  { required_staff: 2, service_type: "keluarga" },
];
assert.strictEqual(calculateDailyStaffUsage(mockExisting), 4);

// Tambah 2 staf (Total 4 + 2 = 6 <= 6) -> Masih Tersedia
assert.strictEqual(
  isStaffCapacityAvailable({
    date: testMonday,
    requiredStaff: 2,
    existingBookings: mockExisting,
  }),
  true
);

// Tambah 3 staf (Total 4 + 3 = 7 > 6) -> Ditolak / Penuh
assert.strictEqual(
  isStaffCapacityAvailable({
    date: testMonday,
    requiredStaff: 3,
    existingBookings: mockExisting,
  }),
  false
);
console.log("  ✓ Batas maksimal 6 staf per hari terverifikasi ketat (4 + 2 = 6 OK, 4 + 3 = 7 GAGAL)");

console.log("\n=== SELURUH PENGUJIAN WAJIB TAHAP 2 LOLOS 100% ===");

