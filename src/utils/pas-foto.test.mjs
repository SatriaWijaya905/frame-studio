import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const moduleCache = new Map();
let apiState;

function resolveSource(request, parentFile) {
  const base = request.startsWith("@/")
    ? path.join(projectRoot, "src", request.slice(2))
    : path.resolve(path.dirname(parentFile), request);
  const candidates = path.extname(base)
    ? [base]
    : [`${base}.ts`, `${base}.tsx`, `${base}.js`];
  return candidates.find((candidate) => existsSync(candidate));
}

function loadSource(sourcePath) {
  const resolvedPath = path.resolve(projectRoot, sourcePath);
  if (moduleCache.has(resolvedPath)) return moduleCache.get(resolvedPath).exports;

  const moduleRecord = { exports: {} };
  moduleCache.set(resolvedPath, moduleRecord);
  const source = readFileSync(resolvedPath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;

  const localRequire = (request) => {
    if (request === "@supabase/supabase-js") {
      return { createClient: () => createMockClient() };
    }
    if (request === "@/services/packageService") {
      return { formatIDR: (value) => `Rp ${new Intl.NumberFormat("id-ID").format(value)}` };
    }
    const dependencyPath = resolveSource(request, resolvedPath);
    return dependencyPath ? loadSource(dependencyPath) : require(request);
  };

  new Function("require", "module", "exports", output)(
    localRequire,
    moduleRecord,
    moduleRecord.exports,
  );
  return moduleRecord.exports;
}

function createMockClient() {
  return {
    auth: {
      async getUser() {
        return { data: { user: { id: "customer-1" } }, error: null };
      },
    },
    from(table) {
      const query = {
        select() {
          return query;
        },
        eq() {
          return query;
        },
        async maybeSingle() {
          if (table === "packages") return { data: apiState.packageData, error: null };
          if (table === "service_staff_requirements") {
            return { data: { required_staff: 1 }, error: null };
          }
          if (table === "website_settings") {
            return { data: { operating_hours: apiState.operatingHours }, error: null };
          }
          throw new Error(`Unexpected maybeSingle query: ${table}`);
        },
        insert(record) {
          apiState.insertedBooking = record;
          apiState.insertAttempts.push(record);
          return {
            select() {
              return this;
            },
            async single() {
              if (
                apiState.bookingDetailsColumnMissing &&
                Object.prototype.hasOwnProperty.call(record, "booking_details")
              ) {
                return {
                  data: null,
                  error: { code: "PGRST204", message: "booking_details column is missing" },
                };
              }
              return { data: { id: "booking-1" }, error: null };
            },
          };
        },
      };
      return query;
    },
    async rpc() {
      return { data: apiState.existingBookings, error: null };
    },
  };
}

const { SERVICES, SERVICE_BY_SLUG } = loadSource("src/data/layanan.ts");
const { resolveBookingDuration } = loadSource("src/utils/bookingDuration.ts");
const {
  SERVICE_STAFF_REQUIREMENTS,
  TOTAL_OPERATIONAL_STAFF,
  isStaffCapacityAvailable,
} = loadSource("src/utils/staffCapacity.ts");
const { hasBookingTimeConflict } = loadSource("src/utils/bookingTimeAvailability.ts");
const { getOperatingTimeSlots } = loadSource("src/utils/operatingHours.ts");
const { mapDbBookingToBooking } = loadSource("src/utils/bookingMapper.ts");

test("Pas Foto is part of the service catalog with fixed 20-minute booking duration", () => {
  const service = SERVICE_BY_SLUG["pas-foto"];
  assert.ok(service);
  assert.ok(SERVICES.includes(service));
  assert.equal(service.duration, "20 menit");
  assert.equal(existsSync(path.join(projectRoot, "public/images/pas-foto-placeholder.svg")), true);
  assert.equal(resolveBookingDuration(service, { duration: "8 jam" }).minutes, 20);
  assert.equal(resolveBookingDuration(service, { duration: "5 menit" }).value, 1 / 3);
  assert.equal(resolveBookingDuration(SERVICE_BY_SLUG.wisuda, { duration: "30 menit" }).minutes, 30);
  assert.equal(resolveBookingDuration(SERVICE_BY_SLUG.wedding, { duration: "8 jam" }).unit, "day");
  assert.equal(resolveBookingDuration(SERVICE_BY_SLUG.event, { duration: "2 jam" }).minutes, 120);
  assert.equal(SERVICE_STAFF_REQUIREMENTS["pas-foto"], 1);
  assert.equal(SERVICE_STAFF_REQUIREMENTS.wedding, 3);
  assert.equal(SERVICE_STAFF_REQUIREMENTS.wisuda, 2);
  assert.equal(SERVICE_STAFF_REQUIREMENTS.event, 3);
  assert.equal(TOTAL_OPERATIONAL_STAFF, 6);
});

test("Pas Foto detail renders its packages, prices, options, and booking URL", async () => {
  const { default: ServiceDetailPage } = loadSource("src/app/(public)/layanan/[slug]/page.tsx");
  const ReactDOMServer = require("react-dom/server");
  const page = await ServiceDetailPage({ params: Promise.resolve({ slug: "pas-foto" }) });
  const markup = ReactDOMServer.renderToStaticMarkup(page);

  assert.match(markup, /href="\/booking\?service=pas-foto"/);
  assert.match(markup, /Pas Foto Digital/);
  assert.match(markup, /Pas Foto Cetak/);
  assert.match(markup, /Pas Foto Lengkap/);
  assert.match(markup, /Rp45\.000/);
  assert.match(markup, /Rp60\.000/);
  assert.match(markup, /Rp80\.000/);
  assert.match(markup, /Merah, Biru, Putih/);
  assert.match(markup, /2x3, 3x4, 4x6/);
});

test("homepage service cards include a link to Pas Foto", () => {
  const { default: HomeServices } = loadSource("src/components/sections/Services.tsx");
  const React = require("react");
  const ReactDOMServer = require("react-dom/server");
  const markup = ReactDOMServer.renderToStaticMarkup(React.createElement(HomeServices));
  assert.match(markup, /Pas Foto/);
  assert.match(markup, /href="\/layanan\/pas-foto"/);
});

test("Pas Foto slots follow 20-minute intervals and preserve daily staff capacity", () => {
  const slots = getOperatingTimeSlots(20 / 60, {
    label: "Rabu",
    open: "08:00",
    close: "17:00",
    isOpen: true,
  }, 20);
  assert.equal(slots[0], "08:00");
  assert.equal(slots[1], "08:20");
  assert.equal(slots.at(-1), "16:40");
  assert.equal(slots.includes("17:00"), false);
  assert.equal(isStaffCapacityAvailable({
    date: "2026-11-25",
    requiredStaff: 1,
    existingBookings: Array.from({ length: 5 }, () => ({
      service_type: "pas-foto",
      required_staff: 1,
    })),
  }), true);
  assert.equal(isStaffCapacityAvailable({
    date: "2026-11-25",
    requiredStaff: 1,
    existingBookings: Array.from({ length: 6 }, () => ({
      service_type: "pas-foto",
      required_staff: 1,
    })),
  }), false);
});

test("customer and admin booking mapping displays the Pas Foto service name", () => {
  const booking = mapDbBookingToBooking({
    id: "booking-1",
    service_type: "pas-foto",
    total_price: 45000,
    booking_date: "2026-11-25",
    booking_status: "Menunggu",
  });
  assert.equal(booking.serviceType, "Pas Foto");
});

test("20-minute slots allow back-to-back bookings and reject overlaps", () => {
  const existing = [{ booking_time: "08:00:00", package_duration: "20 menit" }];
  assert.equal(hasBookingTimeConflict("08:20", 20, existing), false);
  assert.equal(hasBookingTimeConflict("08:19", 20, existing), true);
  assert.equal(hasBookingTimeConflict("08:00", 20, existing), true);
});

function makeBookingRequest(overrides = {}) {
  return new Request("http://localhost/api/bookings", {
    method: "POST",
    headers: {
      Authorization: "Bearer mock-token",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customer_name: "Test Customer",
      email: "customer@example.test",
      phone: "08123456789",
      package_id: "2e980830-82e9-4c7f-9f7d-8b22d4974ab1",
      service_type: "pas-foto",
      location_type: "Studio",
      booking_date: "2026-11-25",
      booking_time: "08:20",
      payment_method: "Pembayaran Online",
      price: 1,
      duration: "8 jam",
      total_price: 1,
      ...overrides,
    }),
  });
}

function resetApiState(existingBookings = []) {
  apiState = {
    existingBookings,
    insertedBooking: null,
    insertAttempts: [],
    bookingDetailsColumnMissing: false,
    packageData: {
      id: "2e980830-82e9-4c7f-9f7d-8b22d4974ab1",
      title: "Pas Foto Digital",
      price: 45000,
      duration: "20 menit",
      features: ["Sesi pemotretan satu orang."],
      is_active: true,
    },
    operatingHours: [
      "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu",
    ].map((label) => ({ label, open: "08:00", close: "17:00", isOpen: true })),
  };
}

test("booking API takes price and duration from the package record, not browser values", async () => {
  resetApiState();
  const { POST } = loadSource("src/app/api/bookings/route.ts");
  const response = await POST(makeBookingRequest());
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.success, true);
  assert.equal(apiState.insertedBooking.total_price, 45000);
  assert.equal(apiState.insertedBooking.dp_amount, 22500);
  assert.equal(apiState.insertedBooking.booking_time, "08:20");
});

test("booking API rejects overlapping Pas Foto bookings and non-studio locations", async () => {
  resetApiState([{
    booking_time: "08:10:00",
    package_duration: "20 menit",
    required_staff: 1,
    service_type: "pas-foto",
  }]);
  const { POST } = loadSource("src/app/api/bookings/route.ts");
  const conflictResponse = await POST(makeBookingRequest({ booking_time: "08:20" }));
  assert.equal(conflictResponse.status, 409);
  assert.equal(apiState.insertedBooking, null);

  resetApiState();
  const offIntervalResponse = await POST(makeBookingRequest({ booking_time: "08:10" }));
  assert.equal(offIntervalResponse.status, 422);
  assert.equal(apiState.insertedBooking, null);

  resetApiState();
  const homeResponse = await POST(makeBookingRequest({
    location_type: "Home Service",
    payment_method: "Cash",
  }));
  assert.equal(homeResponse.status, 422);
  assert.equal(apiState.insertedBooking, null);

  const outdoorResponse = await POST(makeBookingRequest({ location_type: "Outdoor" }));
  assert.equal(outdoorResponse.status, 422);
  assert.equal(apiState.insertedBooking, null);
});

test("Outdoor booking keeps its existing schedule approval and prices extra people", async () => {
  resetApiState();
  const { POST } = loadSource("src/app/api/bookings/route.ts");
  const response = await POST(makeBookingRequest({
    service_type: "wisuda",
    location_type: "Outdoor",
    location_name: "Alun-Alun",
    location_address: "Kota Malang",
    subject_count: 3,
  }));
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.success, true);
  assert.equal(apiState.insertedBooking.schedule_status, "pending");
  assert.equal(apiState.insertedBooking.payment_deadline, null);
  assert.equal(apiState.insertedBooking.total_price, 85000);
  assert.equal(apiState.insertedBooking.dp_amount, 42500);
  assert.equal(apiState.insertedBooking.remaining_amount, 42500);
  assert.equal(apiState.insertedBooking.booking_details.subjectPricingStatus, "priced");
  assert.equal(apiState.insertedBooking.booking_details.dpAmount, 42500);
  assert.equal(apiState.insertedBooking.booking_details.remainingAmount, 42500);
});

test("booking API ignores browser pricing and rejects add-ons not configured by the studio", async () => {
  resetApiState();
  const { POST } = loadSource("src/app/api/bookings/route.ts");
  const response = await POST(makeBookingRequest({
    addon_selections: [{ id: "unknown-addon", quantity: 1, price: 1 }],
  }));
  assert.equal(response.status, 422);
  assert.equal(apiState.insertedBooking, null);

  resetApiState();
  const validResponse = await POST(makeBookingRequest({
    price: 999999999,
    total_price: 1,
  }));
  assert.equal(validResponse.status, 200);
  assert.equal(apiState.insertedBooking.total_price, 45000);
});

test("booking API saves server-priced extra people, DP, and add-on details", async () => {
  const { POST } = loadSource("src/app/api/bookings/route.ts");
  const packageConfig = {
    ...apiState.packageData,
    title: "Pas Foto Cetak",
    price: 60000,
    features: ["Sesi pemotretan satu orang."],
  };
  for (const [subjectCount, expectedTotal, expectedExtra] of [
    [1, 60000, 0],
    [2, 80000, 20000],
    [3, 100000, 40000],
  ]) {
    resetApiState();
    apiState.packageData = packageConfig;
    const response = await POST(makeBookingRequest({
      subject_count: subjectCount,
      total_price: 1,
    }));
    assert.equal(response.status, 200);
    const booking = apiState.insertedBooking;
    assert.equal(booking.total_price, expectedTotal);
    assert.equal(booking.dp_amount, expectedTotal / 2);
    assert.equal(booking.remaining_amount, expectedTotal / 2);
    assert.equal(booking.booking_details.subjectCount, subjectCount);
    assert.equal(booking.booking_details.includedSubjectCount, 1);
    assert.equal(booking.booking_details.additionalSubjectCount, subjectCount - 1);
    assert.equal(booking.booking_details.additionalSubjectUnitPrice, 20000);
    assert.equal(booking.booking_details.additionalSubjectSubtotal, expectedExtra);
    assert.equal(booking.booking_details.addonSubtotal, expectedExtra);
    assert.equal(booking.booking_details.subjectPricingStatus, subjectCount > 1 ? "priced" : "included");
  }

  resetApiState();
  apiState.packageData = {
    ...packageConfig,
    title: "Basic",
    price: 100000,
    features: ["Maksimal 2 orang"],
  };
  const twoIncluded = await POST(makeBookingRequest({
    service_type: "keluarga",
    subject_count: 3,
  }));
  assert.equal(twoIncluded.status, 200);
  assert.equal(apiState.insertedBooking.total_price, 120000);
  assert.equal(apiState.insertedBooking.dp_amount, 60000);
  assert.equal(apiState.insertedBooking.remaining_amount, 60000);
  assert.equal(apiState.insertedBooking.booking_details.includedSubjectCount, 2);
  assert.equal(apiState.insertedBooking.booking_details.additionalSubjectCount, 1);

  resetApiState();
  apiState.packageData = packageConfig;
  const photoEditAndExtraPerson = await POST(makeBookingRequest({
    subject_count: 3,
    addon_selections: [{ id: "extra_edited_photo", quantity: 1, price: 1 }],
  }));
  assert.equal(photoEditAndExtraPerson.status, 200);
  assert.equal(apiState.insertedBooking.total_price, 150000);
  assert.equal(apiState.insertedBooking.booking_details.addonSubtotal, 90000);
  assert.equal(apiState.insertedBooking.dp_amount, 75000);
  assert.equal(apiState.insertedBooking.remaining_amount, 75000);
  assert.deepEqual(
    apiState.insertedBooking.booking_details.addons.map(({ id, subtotal }) => [id, subtotal]),
    [["extra_edited_photo", 50000], ["additional_person", 40000]],
  );
});

test("booking API keeps legacy bookings working before migration, but blocks unsaved participant data", async () => {
  resetApiState();
  apiState.bookingDetailsColumnMissing = true;
  const { POST } = loadSource("src/app/api/bookings/route.ts");
  const legacyCompatible = await POST(makeBookingRequest());
  assert.equal(legacyCompatible.status, 200);
  assert.equal(apiState.insertAttempts.length, 2);
  assert.equal(Object.hasOwn(apiState.insertedBooking, "booking_details"), false);

  resetApiState();
  apiState.bookingDetailsColumnMissing = true;
  const customCount = await POST(makeBookingRequest({ subject_count: 2 }));
  assert.equal(customCount.status, 503);
  assert.equal(apiState.insertAttempts.length, 1);

  resetApiState();
});

