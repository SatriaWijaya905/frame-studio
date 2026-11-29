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
    if (request === "@/services/packageService") {
      return { formatIDR: (value) => `Rp ${value}` };
    }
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

const { getPackageSubjectLimit, getSubjectLabel } = loadSource("src/utils/packageDetails.ts");
const {
  calculateBookingPrice,
  getAvailableBookingAddons,
  resolveBookingAddons,
  resolveSubjectPricing,
} = loadSource("src/utils/bookingPricing.ts");
const { BOOKING_ADDONS, CONSULTATION_ADDONS } = loadSource("src/data/bookingAddons.ts");
const { isMissingBookingDetailsColumn } = loadSource("src/utils/bookingDetails.ts");
const { mapDbBookingToBooking } = loadSource("src/utils/bookingMapper.ts");

test("quantity labels are service-specific and unspecified package limits default to one", () => {
  const serviceLabels = {
    wedding: "Orang/Peserta",
    prewedding: "Orang/Peserta",
    wisuda: "Orang/Peserta",
    keluarga: "Anggota Keluarga",
    "personal-branding": "Orang",
    korporat: "Peserta",
    event: "Peserta",
    "produk-umkm": "Produk",
    "pas-foto": "Orang",
  };
  for (const [service, label] of Object.entries(serviceLabels)) {
    assert.equal(getSubjectLabel(service), label);
  }

  assert.equal(getPackageSubjectLimit(["Maksimal 5 orang"], "keluarga"), 5);
  assert.equal(getPackageSubjectLimit(["Maksimal 10 orang"], "korporat"), 10);
  assert.equal(getPackageSubjectLimit(["Maksimal 3 jenis produk"], "produk-umkm"), 3);
  assert.equal(getPackageSubjectLimit(["Maksimal 3 jenis produk"], "keluarga"), 1);
  assert.equal(getPackageSubjectLimit(["Sesi foto keluarga"], "keluarga"), 1);
  assert.equal(getPackageSubjectLimit(["Sesi pemotretan satu orang."], "pas-foto"), 1);
  for (const service of ["wedding", "prewedding", "wisuda", "personal-branding", "event"]) {
    assert.equal(getPackageSubjectLimit(["1 fotografer dan tim pendukung"], service), 1);
  }
});

test("draft catalog prices drive server subtotal, DP, and remaining amount", () => {
  assert.deepEqual(
    BOOKING_ADDONS.map(({ id, price }) => [id, price]),
    [
      ["additional_person", 20000],
      ["extra_edited_photo", 50000],
      ["regular_makeup", 250000],
      ["passport_makeup", 110000],
      ["hairdo_hijabdo", 50000],
      ["print_16r_frame", 300000],
      ["canvas_20r", 200000],
    ],
  );
  const addons = resolveBookingAddons("keluarga", "family-basic", [
    { id: "extra_edited_photo", quantity: 2, unitPrice: 1 },
  ], {
    packageFeatures: ["Maksimal 5 orang"],
    subjectCount: 7,
  });
  assert.equal(addons.ok, true);
  if (!addons.ok) return;
  assert.equal(addons.subjectPricing.status, "priced");
  assert.equal(addons.subjectPricing.includedCount, 5);
  assert.equal(addons.subjectPricing.extraCount, 2);
  assert.deepEqual(
    addons.addons.map(({ id, quantity, unitPrice, subtotal }) => [id, quantity, unitPrice, subtotal]),
    [
      ["extra_edited_photo", 2, 50000, 100000],
      ["additional_person", 2, 20000, 40000],
    ],
  );

  const breakdown = calculateBookingPrice(600000, addons.subtotal);
  assert.deepEqual(
    {
      packageSubtotal: breakdown.packageSubtotal,
      addonSubtotal: breakdown.addonSubtotal,
      totalAmount: breakdown.totalAmount,
      dpAmount: breakdown.dpAmount,
      remainingAmount: breakdown.remainingAmount,
    },
    {
      packageSubtotal: 600000,
      addonSubtotal: 140000,
      totalAmount: 740000,
      dpAmount: 370000,
      remainingAmount: 370000,
    },
  );
});

test("all services price additional subjects at Rp20,000 without admin confirmation", () => {
  const cases = [
    { service: "wedding", features: [], count: 2, expectedExtras: 1 },
    { service: "prewedding", features: [], count: 2, expectedExtras: 1 },
    { service: "wisuda", features: ["Sesi foto wisuda individu"], count: 3, expectedExtras: 2 },
    { service: "keluarga", features: ["Maksimal 5 orang"], count: 6, expectedExtras: 1 },
    { service: "personal-branding", features: [], count: 2, expectedExtras: 1 },
    { service: "produk-umkm", features: ["Maksimal 3 jenis produk"], count: 4, expectedExtras: 1 },
    { service: "pas-foto", features: ["Sesi pemotretan satu orang."], count: 2, expectedExtras: 1 },
    { service: "korporat", features: ["Maksimal 2 orang"], count: 3, expectedExtras: 1 },
    { service: "event", features: [], count: 25, expectedExtras: 24 },
  ];

  for (const { service, features, count, expectedExtras } of cases) {
    const resolution = resolveBookingAddons(service, "pkg", [], {
      packageFeatures: features,
      subjectCount: count,
    });
    assert.equal(resolution.ok, true, service);
    if (!resolution.ok) continue;
    assert.equal(resolution.subjectPricing.status, expectedExtras > 0 ? "priced" : "included", service);
    assert.equal(resolution.subjectPricing.requestedCount, count, service);
    assert.equal(resolution.subjectPricing.extraCount, expectedExtras, service);
    assert.equal(resolution.subjectPricing.extraSubtotal, expectedExtras * 20000, service);
    assert.equal(resolution.subtotal, expectedExtras * 20000, service);
  }

  for (const service of [
    "wedding", "prewedding", "wisuda", "keluarga", "personal-branding",
    "produk-umkm", "pas-foto", "korporat", "event",
  ]) {
    assert.equal(
      getAvailableBookingAddons(service, "pkg").some(({ id }) => id === "additional_person"),
      true,
      service,
    );
  }

  const explicitlyIncluded = resolveSubjectPricing(
    "produk-umkm",
    "produk-basic",
    ["Maksimal 3 jenis produk"],
    3,
  );
  assert.equal(explicitlyIncluded.ok, true);
  if (explicitlyIncluded.ok) {
    assert.equal(explicitlyIncluded.pricing.status, "included");
    assert.equal(explicitlyIncluded.pricing.includedCount, 3);
  }
});

test("included people are free and photo-edit add-ons combine with automatic extras", () => {
  const packageFeatures = ["Sesi pemotretan satu orang."];
  for (const [subjectCount, expectedExtras] of [[1, 0], [2, 1], [3, 2]]) {
    const resolution = resolveBookingAddons("pas-foto", "pas-foto-cetak", [], {
      packageFeatures,
      subjectCount,
    });
    assert.equal(resolution.ok, true);
    if (!resolution.ok) continue;
    assert.equal(resolution.subjectPricing.extraCount, expectedExtras);
    assert.equal(resolution.subtotal, expectedExtras * 20000);
  }

  const twoIncluded = resolveBookingAddons("keluarga", "family-basic", [], {
    packageFeatures: ["Maksimal 2 orang"],
    subjectCount: 3,
  });
  assert.equal(twoIncluded.ok, true);
  if (twoIncluded.ok) {
    assert.equal(twoIncluded.subjectPricing.extraCount, 1);
    assert.equal(twoIncluded.subtotal, 20000);
  }

  const combined = resolveBookingAddons("pas-foto", "pas-foto-cetak", [
    { id: "extra_edited_photo", quantity: 2 },
  ], {
    packageFeatures,
    subjectCount: 3,
  });
  assert.equal(combined.ok, true);
  if (!combined.ok) return;
  assert.deepEqual(combined.addons.map(({ id, quantity, subtotal }) => [id, quantity, subtotal]), [
    ["extra_edited_photo", 2, 100000],
    ["additional_person", 2, 40000],
  ]);
  const breakdown = calculateBookingPrice(60000, combined.subtotal);
  assert.deepEqual(
    [breakdown.totalAmount, breakdown.dpAmount, breakdown.remainingAmount],
    [200000, 100000, 100000],
  );
});

test("included facilities are excluded from add-ons and consultations are never billed", () => {
  const available = getAvailableBookingAddons(
    "keluarga",
    "family-basic",
    ["Maksimal 5 orang", "Makeup termasuk", "Cetak foto 16R"],
  );
  assert.equal(available.some(({ id }) => id === "regular_makeup"), false);
  assert.equal(available.some(({ id }) => id === "print_16r_frame"), false);
  assert.equal(available.some(({ id }) => id === "additional_person"), true);

  assert.ok(CONSULTATION_ADDONS.length > 0);
  assert.equal(CONSULTATION_ADDONS.every((addon) => !("price" in addon)), true);
  assert.equal(
    resolveBookingAddons("keluarga", "family-basic", [
      { id: "extra_duration", quantity: 1 },
    ], { packageFeatures: ["Maksimal 5 orang"], subjectCount: 2 }).ok,
    false,
  );
});

test("invalid quantities, unsupported selections, and mutually exclusive add-ons are rejected", () => {
  const base = { packageFeatures: [], subjectCount: 1 };
  assert.equal(resolveBookingAddons("prewedding", "pkg", [{ id: "unknown", quantity: 1 }], base).ok, false);
  assert.equal(resolveBookingAddons("prewedding", "pkg", [{ id: "regular_makeup", quantity: 0 }], base).ok, false);
  assert.equal(resolveBookingAddons("prewedding", "pkg", [{ id: "regular_makeup", quantity: 1.5 }], base).ok, false);
  assert.equal(resolveBookingAddons("prewedding", "pkg", [
    { id: "regular_makeup", quantity: 1 },
    { id: "regular_makeup", quantity: 1 },
  ], base).ok, false);
  assert.equal(resolveBookingAddons("prewedding", "pkg", [
    { id: "regular_makeup", quantity: 1 },
    { id: "hairdo_hijabdo", quantity: 1 },
  ], base).ok, true);
  assert.equal(resolveBookingAddons("prewedding", "pkg", [
    { id: "regular_makeup", quantity: 2 },
  ], base).ok, false);
  const makeupChoices = [
    { id: "makeup-a", label: "Makeup A", serviceSlugs: ["prewedding"], unitLabel: "per orang", price: 100, quantityAllowed: false, exclusiveGroup: "makeup" },
    { id: "makeup-b", label: "Makeup B", serviceSlugs: ["prewedding"], unitLabel: "per orang", price: 200, quantityAllowed: false, exclusiveGroup: "makeup" },
  ];
  assert.equal(resolveBookingAddons("prewedding", "pkg", [
    { id: "makeup-a", quantity: 1 },
    { id: "makeup-b", quantity: 1 },
  ], { ...base, catalog: makeupChoices }).ok, false);
  assert.equal(calculateBookingPrice(500000, -1), null);
});

test("booking mapper reads snapshots and preserves legacy booking compatibility", () => {
  const legacy = mapDbBookingToBooking({ id: "legacy", total_price: 350000 });
  assert.equal(legacy.people, 1);
  assert.equal(legacy.peopleLabel, "Orang");
  assert.equal(legacy.bookingDetails, null);
  const legacyFamily = mapDbBookingToBooking({
    id: "legacy-family",
    service_type: "keluarga",
    total_price: 600000,
  });
  assert.equal(legacyFamily.people, 1);
  assert.equal(legacyFamily.peopleLabel, "Anggota Keluarga");

  const current = mapDbBookingToBooking({
    id: "current",
    total_price: 650000,
    booking_details: {
      version: 1,
      subjectCount: 6,
      subjectLabel: "Orang/peserta",
      subjectPricingStatus: "admin_confirmation",
      subjectPricingNote: "Jumlah dan biaya perlu dikonfirmasi admin.",
      package: {
        id: "family-basic",
        name: "Basic",
        price: 600000,
        duration: "1 jam",
        features: ["Maksimal 8 orang"],
      },
      addons: [],
      packageSubtotal: 600000,
      addonSubtotal: 50000,
      total: 650000,
      dpAmount: 325000,
      remainingAmount: 325000,
    },
  });
  assert.equal(current.people, 6);
  assert.equal(current.bookingDetails?.package.features[0], "Maksimal 8 orang");
  assert.equal(current.bookingDetails?.subjectPricingStatus, "admin_confirmation");
  assert.equal(isMissingBookingDetailsColumn({ code: "PGRST204", message: "booking_details missing" }), true);
  assert.equal(isMissingBookingDetailsColumn({ code: "23505", message: "duplicate" }), false);
});
