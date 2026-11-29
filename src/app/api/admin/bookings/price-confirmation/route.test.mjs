import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const require = createRequire(import.meta.url);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../..");
const cache = new Map();
let state;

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
    if (request === "@supabase/supabase-js") {
      return { createClient: () => createMockClient() };
    }
    if (request === "next/server") {
      return {
        NextResponse: {
          json(body, options = {}) {
            return {
              status: options.status ?? 200,
              async json() {
                return body;
              },
            };
          },
        },
      };
    }
    if (request === "@/services/notificationService") {
      return { createNotification: async () => ({ success: true }) };
    }
    if (request === "./paymentPersistence") {
      return {
        persistPaymentBeforeReturningToken: async (token) => ({
          success: true,
          token,
          operation: "insert",
        }),
      };
    }
    if (request === "midtrans-client") {
      state.midtransCalls += 1;
      return {
        Snap: class {
          async createTransaction() {
            return { token: "mock-snap-token" };
          }
        },
      };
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

function makeDetails(status = "admin_confirmation") {
  return {
    version: 1,
    subjectCount: 6,
    subjectLabel: "Orang/Peserta",
    subjectPricingStatus: status,
    subjectPricingNote: "Jumlah dan biaya perlu dikonfirmasi admin.",
    adminConfirmedSubjectAmount: 0,
    package: {
      id: "package-1",
      name: "Paket",
      price: 500000,
      duration: "1 jam",
      features: [],
    },
    addons: [],
    packageSubtotal: 500000,
    addonSubtotal: 100000,
    total: 600000,
    dpAmount: 0,
    remainingAmount: 0,
  };
}

function resetState(overrides = {}) {
  state = {
    role: "admin_transaksi",
    appMetadata: { role: "admin_transaksi" },
    userMetadata: {},
    authUser: { id: "admin-1" },
    authError: null,
    booking: {
      id: "booking-1",
      booking_status: "Menunggu",
      payment_status: "Belum Bayar",
      location_type: "Studio",
      schedule_status: null,
      payment_deadline: null,
      total_price: 600000,
      dp_amount: 0,
      remaining_amount: 0,
      booking_details: makeDetails(),
    },
    payments: [],
    updatePayload: null,
    updateMatches: true,
    midtransCalls: 0,
    ...overrides,
  };
}

function createMockClient() {
  return {
    auth: {
      async getUser() {
        if (state.authError || !state.authUser) {
          return { data: { user: null }, error: state.authError ?? { message: "Invalid JWT" } };
        }
        return {
          data: {
            user: {
              ...state.authUser,
              app_metadata: state.appMetadata,
              user_metadata: state.userMetadata,
            },
          },
          error: null,
        };
      },
    },
    from(table) {
      let operation = "select";
      const query = {
        select() {
          return query;
        },
        eq() {
          return query;
        },
        contains() {
          return query;
        },
        update(payload) {
          operation = "update";
          state.updatePayload = payload;
          return query;
        },
        async maybeSingle() {
          if (table === "profiles") return { data: { role: state.role }, error: null };
          if (table === "payments") return { data: null, error: null };
          if (table === "bookings" && operation === "update") {
            return { data: state.updateMatches ? { id: state.booking.id } : null, error: null };
          }
          if (table === "bookings") return { data: state.booking, error: null };
          throw new Error(`Unexpected maybeSingle query: ${table}`);
        },
        async single() {
          if (table === "bookings") return { data: state.booking, error: null };
          throw new Error(`Unexpected single query: ${table}`);
        },
        order() {
          return query;
        },
        limit() {
          return query;
        },
        then(resolve, reject) {
          const result = { data: state.payments, error: null };
          return Promise.resolve(result).then(resolve, reject);
        },
      };
      return query;
    },
    async rpc(name, args) {
      if (name !== "review_outdoor_booking_schedule") {
        throw new Error(`Unexpected RPC: ${name}`);
      }
      state.booking.schedule_status = args.p_approved ? "approved" : "rejected";
      if (args.p_approved && !state.booking.payment_deadline) {
        state.booking.payment_deadline = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      }
      return { data: true, error: null };
    },
  };
}

function request(body, token = "admin-token") {
  return {
    headers: { get: (name) => name === "Authorization" ? `Bearer ${token}` : null },
    async json() {
      return body;
    },
  };
}

const { POST: confirmPrice } = loadSource(
  "src/app/api/admin/bookings/price-confirmation/route.ts",
);
const { POST: createPayment } = loadSource(
  "src/app/api/payment/create/route.ts",
);
const { POST: reviewSchedule } = loadSource(
  "src/app/api/admin/bookings/schedule/route.ts",
);
const { POST: expireBooking } = loadSource(
  "src/app/api/booking/expire/route.ts",
);

test("payment API rejects a price-pending booking before invoking Midtrans", async () => {
  resetState({
    booking: {
      ...resetBooking(),
      payment_method: "Pembayaran Online",
    },
  });
  process.env.MIDTRANS_SERVER_KEY = "mock-server-key";

  const response = await createPayment(request({ bookingId: "booking-1" }, "customer-token"));
  const body = await response.json();

  assert.equal(response.status, 409);
  assert.equal(body.status, "Menunggu Konfirmasi Harga");
  assert.equal(state.midtransCalls, 0);
});

test("payment API can proceed after final totals and deadline are stored consistently", async () => {
  const booking = resetBooking();
  booking.total_price = 700000;
  booking.dp_amount = 350000;
  booking.remaining_amount = 350000;
  booking.payment_deadline = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  booking.booking_details = makeDetails("confirmed");
  booking.booking_details.total = booking.total_price;
  booking.booking_details.dpAmount = booking.dp_amount;
  booking.booking_details.remainingAmount = booking.remaining_amount;
  resetState({ booking });
  process.env.MIDTRANS_SERVER_KEY = "mock-server-key";

  const response = await createPayment(request({ bookingId: "booking-1" }, "customer-token"));
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.token, "mock-snap-token");
  assert.equal(state.midtransCalls, 1);
});

test("admin confirmation persists final total, DP, remainder, and a 24-hour deadline", async () => {
  resetState();
  const response = await confirmPrice(request({ bookingId: "booking-1", finalTotal: 700000 }));
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(state.updatePayload.total_price, 700000);
  assert.equal(state.updatePayload.dp_amount, 350000);
  assert.equal(state.updatePayload.remaining_amount, 350000);
  assert.ok(Date.parse(state.updatePayload.payment_deadline) > Date.now());
  assert.equal(body.bookingDetails.subjectPricingStatus, "confirmed");
  assert.equal(body.bookingDetails.adminConfirmedSubjectAmount, 100000);
  assert.equal(body.bookingDetails.total, state.updatePayload.total_price);
  assert.equal(body.bookingDetails.dpAmount, state.updatePayload.dp_amount);
  assert.equal(body.bookingDetails.remainingAmount, state.updatePayload.remaining_amount);
});

test("Outdoor price confirmation waits for schedule approval before starting the deadline", async () => {
  resetState({
    booking: {
      ...resetBooking(),
      location_type: "Outdoor",
      schedule_status: "pending",
    },
  });
  const response = await confirmPrice(request({ bookingId: "booking-1", finalTotal: 700000 }));

  assert.equal(response.status, 200);
  assert.equal(state.updatePayload.payment_deadline, null);
});

test("Outdoor schedule approval cannot start a payment deadline while price is pending", async () => {
  resetState({
    booking: {
      ...resetBooking(),
      location_type: "Outdoor",
      schedule_status: "pending",
      payment_deadline: new Date(Date.now() + 60_000).toISOString(),
    },
  });
  const response = await reviewSchedule(request({
    bookingId: "booking-1",
    decision: "approve",
  }));

  assert.equal(response.status, 200);
  assert.equal(state.updatePayload.payment_deadline, null);
});

test("expired-deadline requests do not expire bookings still awaiting final pricing", async () => {
  resetState({
    booking: {
      ...resetBooking(),
      payment_deadline: new Date(Date.now() - 60_000).toISOString(),
    },
  });
  const response = await expireBooking(request({ bookingId: "booking-1" }, "customer-token"));
  const body = await response.json();

  assert.equal(response.status, 409);
  assert.equal(body.status, "Menunggu Konfirmasi Harga");
  assert.equal(state.updatePayload, null);
});

test("invalid minimum totals, missing snapshots, and non-admin users cannot confirm", async () => {
  resetState();
  const tooLow = await confirmPrice(request({ bookingId: "booking-1", finalTotal: 599999 }));
  assert.equal(tooLow.status, 422);
  assert.equal(state.updatePayload, null);

  resetState({ role: "customer", appMetadata: {} });
  const forbidden = await confirmPrice(request({ bookingId: "booking-1", finalTotal: 700000 }));
  assert.equal(forbidden.status, 403);
  assert.equal(state.updatePayload, null);

  resetState({ booking: { ...resetBooking(), booking_details: null } });
  const missingSnapshot = await confirmPrice(request({ bookingId: "booking-1", finalTotal: 700000 }));
  assert.equal(missingSnapshot.status, 503);
  assert.equal(state.updatePayload, null);
});

test("unauthenticated requests are rejected with 401", async () => {
  resetState();
  const noHeaderReq = {
    headers: { get: () => null },
    async json() {
      return { bookingId: "booking-1", finalTotal: 700000 };
    },
  };
  const missingHeaderRes = await confirmPrice(noHeaderReq);
  assert.equal(missingHeaderRes.status, 401);
  assert.equal(state.updatePayload, null);

  resetState({ authUser: null, authError: { message: "JWT expired" } });
  const invalidTokenRes = await confirmPrice(
    request({ bookingId: "booking-1", finalTotal: 700000 }, "expired-token"),
  );
  assert.equal(invalidTokenRes.status, 401);
  assert.equal(state.updatePayload, null);
});

test("customer self-escalating profiles.role or forging user_metadata is rejected (fail-closed 403)", async () => {
  // Customer memalsukan profiles.role menjadi admin_transaksi tanpa app_metadata admin
  resetState({
    authUser: { id: "customer-1" },
    role: "admin_transaksi",
    appMetadata: {},
    userMetadata: { role: "admin_transaksi" },
  });
  const escalatedProfileRes = await confirmPrice(
    request({ bookingId: "booking-1", finalTotal: 700000 }, "customer-token"),
  );
  assert.equal(escalatedProfileRes.status, 403);
  assert.equal(state.updatePayload, null);

  // Mismatch antara app_metadata.role dan profiles.role juga ditolak
  resetState({
    role: "customer",
    appMetadata: { role: "admin_transaksi" },
  });
  const mismatchRes = await confirmPrice(
    request({ bookingId: "booking-1", finalTotal: 700000 }, "customer-token"),
  );
  assert.equal(mismatchRes.status, 403);
  assert.equal(state.updatePayload, null);
});

test("customer cannot tamper dpAmount, remainingAmount, status, or paymentDeadline via request body", async () => {
  resetState();
  const response = await confirmPrice(
    request({
      bookingId: "booking-1",
      finalTotal: 800000,
      dpAmount: 1,
      remainingAmount: 1,
      total_price: 1,
      subjectPricingStatus: "confirmed",
      paymentDeadline: "2099-01-01T00:00:00.000Z",
    }),
  );
  assert.equal(response.status, 200);
  assert.equal(state.updatePayload.total_price, 800000);
  assert.equal(state.updatePayload.dp_amount, 400000);
  assert.equal(state.updatePayload.remaining_amount, 400000);
  assert.notEqual(state.updatePayload.payment_deadline, "2099-01-01T00:00:00.000Z");

  // Payment API juga menolak booking dengan nominal yang dimanipulasi / tidak konsisten
  const tamperedBooking = resetBooking();
  tamperedBooking.total_price = 1;
  tamperedBooking.dp_amount = 1;
  tamperedBooking.remaining_amount = 1;
  tamperedBooking.payment_deadline = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  tamperedBooking.booking_details = makeDetails("confirmed");
  resetState({ booking: tamperedBooking });
  process.env.MIDTRANS_SERVER_KEY = "mock-server-key";

  const payRes = await createPayment(request({ bookingId: "booking-1" }, "customer-token"));
  assert.equal(payRes.status, 409);
  assert.equal(state.midtransCalls, 0);
});

test("draft security migration locks profiles.role, booking financials, and uses app_metadata", () => {
  const migrationPath = path.join(
    projectRoot,
    "supabase/migrations/202611280002_lock_profiles_role_and_booking_financials.sql",
  );
  assert.ok(existsSync(migrationPath), "Draft migration file must exist");
  const sql = readFileSync(migrationPath, "utf8");

  assert.match(sql, /app_metadata/);
  assert.doesNotMatch(sql, /user_metadata/);
  assert.match(sql, /CREATE TRIGGER trg_protect_profiles_role/);
  assert.match(sql, /NEW\.role IS DISTINCT FROM OLD\.role/);
  assert.match(sql, /CREATE TRIGGER trg_protect_booking_financial_fields/);
  for (const protectedColumn of [
    "total_price",
    "dp_amount",
    "remaining_amount",
    "payment_deadline",
    "booking_details",
    "payment_status",
  ]) {
    assert.ok(
      sql.includes(`NEW.${protectedColumn} IS DISTINCT FROM OLD.${protectedColumn}`),
      `Migration must protect bookings.${protectedColumn}`,
    );
  }
});

test("price-confirmation never exposes NEXT_PUBLIC_ service role key", () => {
  const routeSource = readFileSync(
    path.join(projectRoot, "src/app/api/admin/bookings/price-confirmation/route.ts"),
    "utf8",
  );
  assert.doesNotMatch(routeSource, /NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY/);
  assert.match(routeSource, /process\.env\.SUPABASE_SERVICE_ROLE_KEY/);
});

function resetBooking() {
  return {
    id: "booking-1",
    booking_status: "Menunggu",
    payment_status: "Belum Bayar",
    location_type: "Studio",
    schedule_status: null,
    payment_deadline: null,
    total_price: 600000,
    dp_amount: 0,
    remaining_amount: 0,
    booking_details: makeDetails(),
    payment_method: "Pembayaran Online",
    booking_code: "BK-TEST",
    package_id: "package-1",
    customer_name: "Customer",
    email: "customer@example.test",
    phone: "08123456789",
    user_id: "customer-1",
    packages: { title: "Paket" },
  };
}
