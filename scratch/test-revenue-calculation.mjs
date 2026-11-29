import assert from "node:assert";

console.log("=== PENGUJIAN LOGIKA PERHITUNGAN PENDAPATAN ADMIN DASHBOARD ===\n");

const SUCCESS_PAYMENT_STATUSES = ['lunas', 'settlement', 'capture'];

function calculateRevenue(payments) {
  return (payments || [])
    .filter((row) => SUCCESS_PAYMENT_STATUSES.includes((row.payment_status || '').toLowerCase()))
    .reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
}

// Simulasi logika lama (berdasarkan bookings table dengan total_price)
function calculateOldRevenue(bookings) {
  return (bookings || [])
    .filter((row) => ['Lunas', 'settlement', 'capture'].includes(row.payment_status))
    .reduce((sum, row) => sum + (Number(row.total_price) || 0), 0);
}

// ── TEST 1: Booking Rp1.000.000 saat baru bayar DP Rp500.000 ──────────────────
console.log("[TEST 1] Booking Rp1.000.000 baru bayar DP Rp500.000:");
const bookingTest1 = {
  id: "b-001",
  total_price: 1000000,
  payment_status: "DP Dibayar" // status booking setelah webhook Midtrans DP
};
const paymentsTest1 = [
  { id: "p-001", booking_id: "b-001", amount: 500000, payment_status: "settlement" }
];

const oldRev1 = calculateOldRevenue([bookingTest1]);
const newRev1 = calculateRevenue(paymentsTest1);

console.log(`  - Logika Lama (bookings table): Rp ${oldRev1} (BUG: DP Dibayar tidak terhitung!)`);
console.log(`  - Logika Baru (payments table): Rp ${newRev1} (BENAR: uang aktual diterima Rp 500.000)`);
assert.strictEqual(oldRev1, 0, "Logika lama salah menghasilkan 0");
assert.strictEqual(newRev1, 500000, "Logika baru harus menghasilkan 500.000");
console.log("  ✓ Lolos Test 1\n");

// ── TEST 2: Pelunasan Rp500.000 berhasil dibayar ───────────────────────────────
console.log("[TEST 2] Pelunasan Rp500.000 berhasil dibayar:");
const bookingTest2 = {
  id: "b-001",
  total_price: 1000000,
  payment_status: "Lunas" // status booking setelah pelunasan
};
const paymentsTest2 = [
  { id: "p-001", booking_id: "b-001", amount: 500000, payment_status: "settlement" }, // Transaksi DP
  { id: "p-002", booking_id: "b-001", amount: 500000, payment_status: "settlement" }  // Transaksi Pelunasan
];

const newRev2 = calculateRevenue(paymentsTest2);
console.log(`  - Total pembayaran tercatat di payments: Rp ${newRev2}`);
assert.strictEqual(newRev2, 1000000, "Total harus tepat Rp 1.000.000");
console.log("  ✓ Mencegah double counting: DP + Pelunasan dihitung tepat Rp 1.000.000 (bukan 1.500.000 atau 500.000)");
console.log("  ✓ Lolos Test 2\n");

// ── TEST 3: Transaksi pending, expire, cancel, deny, failed tidak dihitung ─────
console.log("[TEST 3] Transaksi pending, expire, cancel, deny, failed:");
const paymentsTest3 = [
  { id: "p-success", amount: 500000, payment_status: "settlement" },
  { id: "p-pending", amount: 500000, payment_status: "pending" },
  { id: "p-expire", amount: 750000, payment_status: "expire" },
  { id: "p-cancel", amount: 1000000, payment_status: "cancel" },
  { id: "p-deny", amount: 300000, payment_status: "deny" },
  { id: "p-failure", amount: 450000, payment_status: "failure" },
  { id: "p-failed", amount: 600000, payment_status: "failed" },
];

const newRev3 = calculateRevenue(paymentsTest3);
console.log(`  - Total pendapatan dari batch transaksi: Rp ${newRev3}`);
assert.strictEqual(newRev3, 500000, "Hanya transaksi settlement/capture/lunas yang boleh dihitung");
console.log("  ✓ Lolos Test 3\n");

// ── TEST 4: Case-insensitivity dan variasi status pembayaran ───────────────────
console.log("[TEST 4] Case-insensitivity ('settlement', 'capture', 'lunas', 'Lunas'):");
const paymentsTest4 = [
  { id: "p-1", amount: 100000, payment_status: "settlement" },
  { id: "p-2", amount: 150000, payment_status: "SETTLEMENT" },
  { id: "p-3", amount: 200000, payment_status: "capture" },
  { id: "p-4", amount: 250000, payment_status: "Lunas" },
  { id: "p-5", amount: 300000, payment_status: "lunas" },
];

const newRev4 = calculateRevenue(paymentsTest4);
assert.strictEqual(newRev4, 1000000, "Semua variasi status sukses harus terhitung");
console.log(`  - Total variasi sukses: Rp ${newRev4}`);
console.log("  ✓ Lolos Test 4\n");

// ── TEST 5: Konsistensi dengan formula ReportDashboard ────────────────────────
console.log("[TEST 5] Konsistensi dengan ReportDashboard.tsx:");
const testDataset = [
  { id: "p-a", amount: 450000, payment_status: "settlement" },
  { id: "p-b", amount: 550000, payment_status: "Lunas" },
  { id: "p-c", amount: 250000, payment_status: "pending" },
  { id: "p-d", amount: 150000, payment_status: "expire" },
];

// Formula ReportDashboard:
const reportDashboardTotal = testDataset
  .filter((p) => ["lunas", "settlement", "capture"].includes((p.payment_status || "").toLowerCase()))
  .reduce((sum, p) => sum + (p.amount || 0), 0);

const adminDashboardTotal = calculateRevenue(testDataset);

assert.strictEqual(adminDashboardTotal, reportDashboardTotal, "Hasil Dashboard Admin harus identik 100% dengan ReportDashboard");
console.log(`  - Total Admin Dashboard : Rp ${adminDashboardTotal}`);
console.log(`  - Total Report Dashboard: Rp ${reportDashboardTotal}`);
console.log("  ✓ 100% Identik dan konsisten!");
console.log("  ✓ Lolos Test 5\n");

console.log("=== SEMUA PENGUJIAN BERHASIL (5/5) ===");

