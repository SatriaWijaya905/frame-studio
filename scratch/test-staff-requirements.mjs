import assert from "node:assert/strict";
import {
  calculateDailyStaffUsage,
  isStaffCapacityAvailable,
  resolveStaffRequirement,
  SERVICE_STAFF_REQUIREMENTS,
} from "../src/utils/staffCapacity.ts";

const queryFailure = new Error("simulated relation query failure");
const monday = "2026-11-16";

console.log("[staff] successful relation query uses the database value");
assert.deepEqual(resolveStaffRequirement("wedding", 4, null), {
  requiredStaff: 4,
  source: "database",
});

console.log("[staff] failed relation query uses per-service fallback");
for (const [service, expected] of Object.entries(SERVICE_STAFF_REQUIREMENTS)) {
  assert.deepEqual(resolveStaffRequirement(service, null, queryFailure), {
    requiredStaff: expected,
    source: "fallback",
  });
}
assert.equal(resolveStaffRequirement("wedding", null, queryFailure).requiredStaff, 3);
assert.equal(resolveStaffRequirement("event", null, queryFailure).requiredStaff, 3);
assert.equal(resolveStaffRequirement("wisuda", null, queryFailure).requiredStaff, 2);
assert.equal(resolveStaffRequirement("personal-branding", null, queryFailure).requiredStaff, 1);

console.log("[staff] missing, invalid, and unknown requirements are not guessed as one");
assert.deepEqual(resolveStaffRequirement("wedding", null, null), {
  requiredStaff: null,
  reason: "missing",
});
assert.deepEqual(resolveStaffRequirement("wedding", 0, null), {
  requiredStaff: null,
  reason: "invalid",
});
assert.deepEqual(resolveStaffRequirement("unknown-service", null, queryFailure), {
  requiredStaff: null,
  reason: "query_failed",
});

console.log("[staff] two weddings consume all six staff; another booking is rejected");
const twoWeddings = [
  { required_staff: 3, service_type: "wedding" },
  { required_staff: 3, service_type: "wedding" },
];
assert.equal(calculateDailyStaffUsage(twoWeddings), 6);
assert.equal(isStaffCapacityAvailable({
  date: monday,
  requiredStaff: 3,
  existingBookings: [twoWeddings[0]],
}), true);
assert.equal(isStaffCapacityAvailable({
  date: monday,
  requiredStaff: 3,
  existingBookings: twoWeddings,
}), false);

console.log("[staff] fallback capacity matches every configured service");
for (const [service, requiredStaff] of Object.entries(SERVICE_STAFF_REQUIREMENTS)) {
  const resolved = resolveStaffRequirement(service, null, queryFailure);
  assert.equal(resolved.requiredStaff, requiredStaff);
  assert.equal(calculateDailyStaffUsage([
    { required_staff: null, service_type: service },
  ]), requiredStaff);
  assert.equal(isStaffCapacityAvailable({
    date: monday,
    requiredStaff,
    existingBookings: [],
  }), true);
}
assert.equal(calculateDailyStaffUsage([
  { required_staff: null, service_type: "unknown-service" },
]), 6);
assert.equal(isStaffCapacityAvailable({
  date: monday,
  requiredStaff: 1,
  existingBookings: [{ required_staff: null, service_type: "unknown-service" }],
}), false);

console.log("All staff requirement and capacity scenarios passed.");
