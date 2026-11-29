import assert from 'node:assert/strict';
import test from 'node:test';
import { createPaymentStatusHandler } from './paymentStatusHandler.ts';

function createSupabaseMock({
  user = { id: 'customer-1' },
  role = 'customer',
  bookingUserId = 'customer-1',
  payment = {
    id: 'payment-1',
    booking_id: 'booking-1',
    payment_code: 'PAY-booking-1-123',
    amount: 50000,
    payment_status: 'pending',
    transaction_id: null,
    bookings: { user_id: 'customer-1', payment_method: 'transfer', payment_status: 'Belum Bayar' },
  },
  errors = {},
} = {}) {
  const calls = [];
  const client = {
    auth: {
      async getUser(token) {
        calls.push({ operation: 'getUser', token });
        return errors.auth
          ? { data: { user: null }, error: errors.auth }
          : { data: { user }, error: null };
      },
    },
    from(table) {
      const filters = {};
      const query = {
        select(columns) {
          calls.push({ operation: 'select', table, columns });
          return query;
        },
        update(values) {
          calls.push({ operation: 'update', table, values });
          return query;
        },
        eq(column, value) {
          filters[column] = value;
          calls.push({ operation: 'eq', table, column, value });
          return query;
        },
        async maybeSingle() {
          if (errors[table]) return { data: null, error: errors[table] };
          if (table === 'profiles') return { data: { role }, error: null };
          if (table === 'payments') {
            const resolvedPayment = payment && {
              ...payment,
              bookings: payment.bookings && {
                ...payment.bookings,
                user_id: bookingUserId,
              },
            };
            return { data: resolvedPayment, error: null };
          }
          return { data: null, error: null };
        },
        then(resolve, reject) {
          return Promise.resolve({ error: errors[`${table}Update`] ?? null })
            .then(resolve, reject);
        },
      };
      return query;
    },
  };
  return { calls, client };
}

function createHandler(options = {}) {
  const { calls, client } = createSupabaseMock(options);
  const midtransCalls = [];
  const midtransStatus = options.midtransStatus ?? 'pending';
  const handler = createPaymentStatusHandler({
    createSupabaseClient(token) {
      calls.push({ operation: 'createClient', token });
      return client;
    },
    async verifyMidtransStatus(orderId) {
      midtransCalls.push(orderId);
      return {
        transaction_status: midtransStatus,
        transaction_id: 'midtrans-transaction-1',
        payment_type: 'bank_transfer',
        gross_amount: options.midtransAmount ?? '50000.00',
      };
    },
    isCashPaymentMethod(paymentMethod) {
      return paymentMethod?.trim().toLowerCase() === 'cash';
    },
  });
  return { calls, handler, midtransCalls };
}

async function post(handler, token = 'valid-token', orderId = 'PAY-booking-1-123') {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return handler(new Request('http://localhost/api/payment/status', {
    method: 'POST',
    headers,
    body: JSON.stringify({ order_id: orderId }),
  }));
}

test('rejects a request without a Bearer token', async () => {
  const { calls, handler } = createHandler();
  const response = await post(handler, null);

  assert.equal(response.status, 401);
  assert.equal(calls.length, 0);
});

test('rejects an invalid or expired token', async () => {
  const { calls, handler } = createHandler({ errors: { auth: { message: 'invalid token' } } });
  const response = await post(handler);

  assert.equal(response.status, 401);
  assert.equal(calls.some((call) => call.operation === 'select'), false);
});

test('allows an authenticated customer to reconcile their own booking', async () => {
  const { calls, handler, midtransCalls } = createHandler();
  const response = await post(handler);
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.success, true);
  assert.deepEqual(midtransCalls, ['PAY-booking-1-123']);
  assert.ok(calls.some((call) => call.operation === 'getUser' && call.token === 'valid-token'));
  assert.ok(calls.some((call) => call.operation === 'update' && call.table === 'payments'));
  assert.ok(calls.some((call) => call.operation === 'createClient' && call.token === 'valid-token'));
});

test('hides another customer payment as not found', async () => {
  const { handler, midtransCalls } = createHandler({ bookingUserId: 'customer-2' });
  const response = await post(handler);

  assert.equal(response.status, 404);
  assert.deepEqual(midtransCalls, []);
});

test('allows a verified transaction admin to reconcile a customer payment', async () => {
  const { handler, midtransCalls } = createHandler({
    user: { id: 'admin-1' },
    role: 'admin_transaksi',
    bookingUserId: 'customer-2',
  });
  const response = await post(handler);

  assert.equal(response.status, 200);
  assert.deepEqual(midtransCalls, ['PAY-booking-1-123']);
});

test('preserves booking updates after successful Midtrans settlement', async () => {
  const { calls, handler } = createHandler({ midtransStatus: 'settlement' });
  const response = await post(handler);

  assert.equal(response.status, 200);
  assert.ok(calls.some((call) =>
    call.operation === 'update' &&
    call.table === 'bookings' &&
    call.values.payment_status === 'DP Dibayar'
  ));
});

test('marks a verified settlement transaction as fully paid', async () => {
  const { calls, handler } = createHandler({
    midtransStatus: 'settlement',
    payment: {
      id: 'settlement-1',
      booking_id: 'booking-1',
      payment_code: 'SET-booking-1-123',
      amount: 50000,
      payment_status: 'pending',
      transaction_id: null,
      bookings: {
        user_id: 'customer-1',
        payment_method: 'transfer',
        payment_status: 'DP Dibayar',
      },
    },
  });
  const response = await post(handler, 'valid-token', 'SET-booking-1-123');

  assert.equal(response.status, 200);
  assert.ok(calls.some((call) =>
    call.operation === 'update' &&
    call.table === 'bookings' &&
    call.values.payment_status === 'Lunas'
  ));
});

test('rejects a settlement status with a mismatched Midtrans amount', async () => {
  const { calls, handler } = createHandler({
    midtransStatus: 'settlement',
    midtransAmount: '50001.00',
    payment: {
      id: 'settlement-1',
      booking_id: 'booking-1',
      payment_code: 'SET-booking-1-123',
      amount: 50000,
      payment_status: 'pending',
      transaction_id: null,
      bookings: {
        user_id: 'customer-1',
        payment_method: 'transfer',
        payment_status: 'DP Dibayar',
      },
    },
  });
  const response = await post(handler, 'valid-token', 'SET-booking-1-123');

  assert.equal(response.status, 422);
  assert.equal(calls.some((call) => call.operation === 'update'), false);
});

test('rejects users with an unrecognized role', async () => {
  const { handler, midtransCalls } = createHandler({ role: 'staff' });
  const response = await post(handler);

  assert.equal(response.status, 403);
  assert.deepEqual(midtransCalls, []);
});

test('returns not found when the payment or its booking is missing', async (t) => {
  await t.test('payment missing', async () => {
    const { handler } = createHandler({ payment: null });
    const response = await post(handler);
    assert.equal(response.status, 404);
  });

  await t.test('booking missing', async () => {
    const { handler } = createHandler({
      payment: {
        id: 'payment-1',
        booking_id: 'booking-1',
        payment_code: 'PAY-booking-1-123',
        amount: 50000,
        payment_status: 'pending',
        transaction_id: null,
        bookings: null,
      },
    });
    const response = await post(handler);
    assert.equal(response.status, 404);
  });
});

test('returns a safe error when a database query fails', async () => {
  const { handler } = createHandler({
    errors: { payments: { message: 'sensitive database diagnostics' } },
  });
  const response = await post(handler);
  const result = await response.json();

  assert.equal(response.status, 500);
  assert.equal(result.error, 'Gagal membaca payment.');
  assert.equal(JSON.stringify(result).includes('sensitive database diagnostics'), false);
});
