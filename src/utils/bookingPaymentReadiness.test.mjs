import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cache = new Map();

function resolveSource(request, parentFile) {
  const base = request.startsWith("@/")
    ? path.join(projectRoot, "src", request.slice(2))
    : path.resolve(path.dirname(parentFile), request);
  const candidates = path.extname(base) ? [base] : [`${base}.ts`, `${base}.tsx`, `${base}.js`];
  return candidates.find((candidate) => existsSync(candidate));
}

function loadSource(sourcePath) {
  const resolvedPath = path.resolve(projectRoot, sourcePath);
  if (cache.has(resolvedPath)) return cache.get(resolvedPath).exports;
  const moduleRecord = { exports: {} };
  cache.set(resolvedPath, moduleRecord);
  const output = ts.transpileModule(readFileSync(resolvedPath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const localRequire = (request) => {
    const dependency = resolveSource(request, resolvedPath);
    return dependency ? loadSource(path.relative(projectRoot, dependency)) : require(request);
  };
  new Function("require", "module", "exports", output)(
    localRequire,
    moduleRecord,
    moduleRecord.exports,
  );
  return moduleRecord.exports;
}

const { resolveBookingPaymentReadiness } = loadSource("src/utils/bookingPaymentReadiness.ts");

function snapshot(subjectPricingStatus, dpAmount, remainingAmount) {
  return {
    version: 1,
    subjectCount: 6,
    subjectLabel: "Orang/Peserta",
    subjectPricingStatus,
    subjectPricingNote: "Harga perlu dikonfirmasi.",
    adminConfirmedSubjectAmount: subjectPricingStatus === "confirmed" ? 100000 : 0,
    package: {
      id: "package-1",
      name: "Paket",
      price: 500000,
      duration: "1 jam",
      features: [],
    },
    addons: [],
    packageSubtotal: 600000,
    addonSubtotal: 0,
    total: 600000,
    dpAmount,
    remainingAmount,
  };
}

test("pending price blocks payment regardless of provisional amounts", () => {
  const result = resolveBookingPaymentReadiness({
    booking_details: snapshot("admin_confirmation", 0, 0),
    total_price: 600000,
    dp_amount: 0,
    remaining_amount: 0,
    payment_deadline: null,
  });

  assert.equal(result.ready, false);
  assert.equal(result.waitingForPriceConfirmation, true);
  assert.match(result.reason, /Menunggu Konfirmasi Harga/);
});

test("confirmed price is payable only when persisted totals and deadline agree", () => {
  const details = snapshot("confirmed", 350000, 350000);
  details.total = 700000;
  const booking = {
    booking_details: details,
    total_price: 700000,
    dp_amount: 350000,
    remaining_amount: 350000,
    payment_deadline: new Date(Date.now() + 60_000).toISOString(),
  };

  assert.deepEqual(resolveBookingPaymentReadiness(booking), { ready: true });
  assert.equal(
    resolveBookingPaymentReadiness({ ...booking, dp_amount: 1 }).ready,
    false,
  );
  assert.equal(
    resolveBookingPaymentReadiness({ ...booking, payment_deadline: null }).ready,
    false,
  );
});

test("legacy bookings without a pricing snapshot keep their existing payment flow", () => {
  assert.deepEqual(
    resolveBookingPaymentReadiness({ total_price: 300000, dp_amount: 150000 }),
    { ready: true },
  );
});
