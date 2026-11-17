# Frame Studio: Supabase Payment Access Security Review

## Scope and evidence

This is a read-only source review. No production database was accessed, no SQL was run, and no files or database rows were changed as part of the audit.

The following production facts were supplied by the project owner and were not independently verified:

- RLS is disabled on `public.bookings` and `public.payments`, with no policies.
- `anon` and `authenticated` have `SELECT`, `INSERT`, `UPDATE`, `DELETE`, and `TRUNCATE` privileges on both tables.
- `payments.booking_id` references `bookings` with `ON DELETE CASCADE`.

The repository source uses the public Supabase publishable key. That key is expected to be public and is not an authorization boundary. No Supabase service-role key use was found in the reviewed TypeScript/JavaScript source. This does not establish which secrets exist in deployment configuration.

## Findings

| # | Severity | File | Lines | Finding | Confidence |
|---|----------|------|-------|---------|------------|
| 1 | 🟠 HIGH | `src/lib/supabase.ts`; `src/components/admin/booking/BookingManager.tsx`; `src/components/dashboard/booking/BookingCard.tsx` | 1-6; 127-137, 252-268, 373-421; 140-160, 184-219 | With the supplied grants and RLS disabled, direct PostgREST access is not scoped by owner or role. Browser filters and client-side admin checks can be bypassed. The supplied `TRUNCATE` grant is also not controlled by RLS. | 10/10 |
| 2 | 🟠 HIGH | `src/app/api/payment/create/route.ts`; `src/app/api/payment/notification/route.ts` | 181-183, 293-328; 40-106, 149-184 | The create route can return a Snap token after a payment insert/update error. The webhook verifies Midtrans signature but does not compare the signed amount and currency with the stored payment before accepting success. | 9/10 |
| 3 | 🟠 HIGH | `src/components/admin/booking/BookingManager.tsx`; `src/components/dashboard/booking/BookingCard.tsx` | 373-421; 184-219 | Both delete paths explicitly delete payment rows before deleting the booking. Combined with the supplied `ON DELETE CASCADE`, booking deletion can erase payment history. | 10/10 |
| 4 | 🟡 MEDIUM | `src/app/api/payment/status/route.ts` | 53-76, 130-142, 170-180 | Authentication is optional; when a token is supplied, ownership of the requested order is not checked. The route fetches status from Midtrans, so this is not arbitrary status injection, but an unauthenticated caller can trigger a read/update for an order ID. | 9/10 |
| 5 | 🟡 MEDIUM | `src/app/api/payment/notification/route.ts` | 136-200 | Payment and booking updates are separate writes. The duplicate-notification early return can skip booking reconciliation if the payment update succeeded but the booking update previously failed. RLS-denied writes can also break this sequence. | 9/10 |

## Access inventory

All browser-side Supabase calls below use the shared client in `src/lib/supabase.ts`, which is created with `createBrowserClient` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

| File | Tables / operation |
|------|--------------------|
| `src/app/api/bookings/route.ts` | `INSERT bookings`. This API constructs a client with the caller's bearer JWT in the PostgREST `Authorization` header and validates the user. It does not write `payments`. |
| `src/app/api/payment/create/route.ts` | `SELECT bookings`; may `UPDATE bookings` to expired; `SELECT`, `UPDATE`, and `INSERT payments`. The Supabase client is constructed with the publishable key only; verifying a token with `auth.getUser(token)` does not itself bind subsequent PostgREST calls to that token. |
| `src/app/api/payment/notification/route.ts` | `SELECT` and `UPDATE payments`; `UPDATE bookings`. This unauthenticated provider callback verifies a Midtrans signature, but its database client uses the publishable key. |
| `src/app/api/payment/status/route.ts` | `SELECT` and `UPDATE payments`; `UPDATE bookings`. Bearer authentication is optional and there is no payment-owner comparison. The database client uses the publishable key without an explicitly attached request JWT. |
| `src/app/api/booking/expire/route.ts` | `SELECT` and `UPDATE bookings`. The handler verifies a user token and filters by the resulting user ID, but the database client is not explicitly bound to that JWT. |
| `src/app/api/admin/bookings/schedule/route.ts` | Calls the outdoor schedule-review RPC. It attaches the bearer JWT, verifies the user and admin profile role. The matching database function is `SECURITY DEFINER`, checks `profiles.role`, and has restricted execute grants in the checked-in migration. |
| `src/app/admin/page.tsx`; `src/app/admin/super-admin/page.tsx` | `SELECT bookings` counts and `SELECT payments` for revenue/recent-payment data. These async server pages import the shared browser client; no request-scoped server auth client is evident. |
| `src/components/admin/booking/BookingManager.tsx` | `SELECT bookings` for admin views; `UPDATE bookings.booking_status`; `DELETE payments` and `DELETE bookings`. Role checking for deletion is in client code. |
| `src/components/admin/schedule/ScheduleManager.tsx` | `SELECT bookings` for the schedule view. |
| `src/components/admin/report/ReportDashboard.tsx` | `SELECT bookings` and `SELECT payments` for reporting. |
| `src/app/dashboard/page.tsx` | `SELECT bookings` filtered by `user_id` for the customer dashboard. |
| `src/app/dashboard/booking/page.tsx` | `SELECT bookings` with related `payments`, filtered by `user_id`; it calls the payment-status endpoint for reconciliation. |
| `src/app/dashboard/booking/[id]/page.tsx` | `SELECT payments` by booking ID and `SELECT bookings`; the final booking fetch checks `user_id`, but the earlier payment lookup relies on database RLS for ownership protection. |
| `src/components/dashboard/booking/BookingActions.tsx` | `UPDATE bookings` to cancel, with a client-supplied user session and `user_id` filter. |
| `src/components/dashboard/booking/BookingCard.tsx` | `UPDATE bookings` to cancel; `DELETE payments` and `DELETE bookings` for deletion. Ownership checks are in browser code. |
| `src/services/galleryService.ts` | `SELECT bookings` for customer gallery/favorite lookup using a passed `userId`; admin gallery functions also select booking details after a client-side admin-profile check. |

No application `TRUNCATE` call was found. The production grant is still hazardous because RLS does not govern `TRUNCATE`.

## Authentication and role enforcement

- There is no `middleware.ts`/`middleware.js` in the checked workspace.
- `AuthContext` obtains role from `profiles`; admin and customer layouts use client-side redirects and rendering checks. These improve navigation but do not protect PostgREST requests.
- The admin booking manager's delete-role check runs in the browser. The direct status update has no server-side role check.
- `POST /api/bookings` and the outdoor schedule API explicitly attach the JWT to their database requests. The latter also performs a server-side role check.
- Payment create/status/expiry handlers use the public key for database requests without explicitly attaching the verified user JWT. The webhook is expected to have no user JWT and therefore needs a server-only privileged mechanism or a narrowly authorized RPC after signature verification.
- No Supabase service-role key use was found in the source search. `MIDTRANS_SERVER_KEY` is a payment-provider secret and is not a Supabase service-role key.

## Role/access target

| Role | Recommended bookings access | Recommended payments access |
|------|-----------------------------|-----------------------------|
| `anon` | None | None |
| Authenticated customer | Read only owned bookings. Booking creation/cancellation must enforce owner and trusted fields server-side or through narrowly defined RPCs. | Read only payments related to owned bookings. No direct insert/update/delete. |
| `admin_transaksi` | Read operational bookings; allowed changes through server-authorized routes/RPCs. | Read operational payment history; no arbitrary amount/status edits or hard deletes. |
| `super_admin` | Explicitly authorized admin operations with audit. | Explicitly authorized, audited operations; successful payments remain protected from deletion. |
| `service_role` | Server only, if needed; never browser-exposed. | Server only, limited to verified webhook/payment operations. It bypasses RLS, so every caller must enforce authorization and validation. |

RLS policies should use a trusted database-side role check, not client-side route guards or user-editable metadata. Customer payment ownership should be derived through the related booking (`payments.booking_id -> bookings.user_id = auth.uid()`). Payment writes should be server/API/RPC-only. Revoke `TRUNCATE` separately; RLS policies do not restrict it.

## RLS activation impact

Turning on RLS with no policies will deny table access even if SQL privileges remain. Enabling it as-is is likely to break:

- payment creation, status reconciliation, expiry, and webhook writes because their database clients are not consistently bound to a user JWT or privileged server context;
- admin and super-admin booking/payment reads if the server-rendered pages do not carry the logged-in user context;
- browser-side booking status updates and deletion;
- customer booking/payment history unless ownership policies match the relation and query patterns.

Policies must not grant direct payment writes just to keep the current UI working. Direct browser deletion should be replaced or disabled; otherwise a booking delete may cascade to payment rows. The capacity-availability and outdoor-approval RPCs also need regression checks so hidden booking rows do not affect availability and the RPC's role check remains effective.

## Endpoint priorities

1. `src/app/api/payment/status/route.ts`: require authentication and verify booking ownership, or make it read-only; it must not be a public status-mutating route.
2. `src/app/api/payment/create/route.ts`: bind requests to the authenticated user for database access, ensure payment creation is persisted before returning a token, and return an error if persistence fails.
3. `src/app/api/payment/notification/route.ts`: use server-only credentials or a restricted RPC; compare order, amount, and currency; make payment/booking updates atomic and idempotent.
4. `src/app/api/booking/expire/route.ts`: bind the JWT to the database request or use a server-authorized operation with ownership validation.
5. `src/app/api/bookings/route.ts`: retain bearer-bound access and validate trusted fields under RLS/RPC constraints.
6. `src/app/api/admin/bookings/schedule/route.ts`: preserve its server-side role check and verify the function's execute grants and security-definer checks remain correct.
7. Admin/customer direct update/delete paths in `BookingManager.tsx`, `BookingCard.tsx`, and `BookingActions.tsx`: move sensitive mutations behind authorized server routes/RPCs; preserve the UI behavior while preventing payment-history deletion.

## Rollout and regression risks

There is only one production database and no staging environment per owner-provided context. A direct RLS cutover carries high regression risk. Use a disposable/local Supabase environment or a separate non-production project with a sanitized schema and fixtures before changing production access. Do not copy production personal/payment data into that environment.

Before any future cutover, test anonymous denial, customer cross-account denial, admin/super-admin boundaries, booking insert/cancel, capacity checks, Outdoor approval, payment/webhook idempotency, status endpoint ownership, dashboard/report reads, and booking deletion with payment history. Keep server-role credentials out of browser bundles; if service role is used, restrict it to server handlers that independently validate identity, role, amount, and transition.

This report does not authorize or perform RLS changes, privilege changes, SQL execution, code fixes, or production access.
