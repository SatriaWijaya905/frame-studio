import assert from "node:assert/strict";
import test from "node:test";
import { createBookingDeletionHandler } from "./bookingDeletionHandler.ts";
import { COMPLETED_BOOKING_DELETE_ERROR } from "../../../../utils/bookingDeletion.ts";

function createSupabaseMock({
  bookingStatus = "Menunggu",
  userId = "customer-1",
  role = "customer",
  trustedRole,
} = {}) {
  const calls = [];
  const client = {
    auth: {
      async getUser() {
        return {
          data: {
            user: {
              id: role === "customer" ? userId : "admin-1",
              app_metadata: trustedRole ? { role: trustedRole } : {},
            },
          },
          error: null,
        };
      },
    },
    from(table) {
      let action = "select";
      const query = {
        select() {
          action = action === "delete" ? "delete-select" : "select";
          return query;
        },
        delete() {
          action = "delete";
          return query;
        },
        eq() {
          return query;
        },
        is() {
          return query;
        },
        async maybeSingle() {
          calls.push({ table, action });
          if (table === "profiles") return { data: { role }, error: null };
          if (table === "bookings" && action === "select") {
            return {
              data: { id: "booking-1", user_id: userId, booking_status: bookingStatus },
              error: null,
            };
          }
          if (table === "bookings" && action === "delete-select") {
            return { data: { id: "booking-1" }, error: null };
          }
          return { data: null, error: null };
        },
        then(resolve, reject) {
          calls.push({ table, action });
          return Promise.resolve({ error: null }).then(resolve, reject);
        },
      };
      return query;
    },
  };
  return { calls, client };
}

async function post(handler, bookingId = "booking-1") {
  return handler(new Request("http://localhost/api/bookings/delete", {
    method: "POST",
    headers: {
      Authorization: "Bearer valid-token",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ bookingId }),
  }));
}

test("completed booking deletion is rejected before deleting payments", async () => {
  const { calls, client } = createSupabaseMock({
    bookingStatus: "Selesai",
    role: "super_admin",
    trustedRole: "super_admin",
  });
  const handler = createBookingDeletionHandler(() => client);

  const response = await post(handler);
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { error: COMPLETED_BOOKING_DELETE_ERROR });
  assert.equal(calls.some((call) => call.table === "payments"), false);
  assert.equal(calls.some((call) => call.action === "delete-select"), false);
});

for (const status of ["Menunggu", "Dikonfirmasi"]) {
  test(`booking with status ${status} keeps existing delete behavior`, async () => {
    const { calls, client } = createSupabaseMock({ bookingStatus: status });
    const handler = createBookingDeletionHandler(() => client);

    const response = await post(handler);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });
    assert.ok(calls.some((call) => call.table === "payments" && call.action === "delete"));
    assert.ok(calls.some((call) => call.table === "bookings" && call.action === "delete-select"));
  });
}
