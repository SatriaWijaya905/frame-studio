import assert from 'node:assert/strict';
import test from 'node:test';
import { createSettlementHandler } from './settlementHandler.ts';
import {
  calculateVerifiedPaymentTotals,
  isSuccessfulPaymentStatus,
} from '../../../../utils/paymentTransactions.ts';

function createMockDependencies({
  user = { id: 'user-1' },
  booking = {
    id: 'booking-1',
    user_id: 'user-1',
    booking_code: 'BK-1001',
    booking_status: 'Dikonfirmasi',
    payment_status: 'DP Dibayar',
    payment_method: 'midtrans',
    total_price: 300000,
    dp_amount: 150000,
    remaining_amount: 150000,
    payment_deadline: '2026-12-01T00:00:00Z',
    location_type: 'Studio',
    schedule_status: null,
    booking_details: null,
    customer_name: 'Customer 1',
    email: 'cust1@example.com',
    phone: '08123456789',
    package_id: 'pkg-1',
  },
  payments = [
    {
      id: 'pay-1',
      payment_code: 'PAY-BK-1001-1',
      amount: 150000,
      payment_status: 'settlement',
      paid_at: '2026-11-20T10:00:00Z',
      snap_token: 'token-dp',
    },
  ],
  readiness = { ready: true },
  serverKey = 'SB-Mid-server-test-key',
  siteUrl = 'http://localhost:3000',
  insertError = null,
  updateError = null,
  midtransError = null,
} = {}) {
  const calls = [];
  const insertedRows = [];
  const updatedRows = [];
  const deletedRows = [];
  let midtransCalledWith = null;

  const userClient = {
    auth: {
      async getUser(token) {
        calls.push({ op: 'getUser', token });
        if (token === 'invalid-token') {
          return { data: { user: null }, error: { message: 'invalid token' } };
        }
        return { data: { user }, error: null };
      },
    },
  };

  const databaseClient = {
    from(table) {
      const filters = {};
      const query = {
        select(columns) {
          calls.push({ op: 'select', table, columns });
          return query;
        },
        eq(col, val) {
          filters[col] = val;
          calls.push({ op: 'eq', table, col, val });
          return query;
        },
        order(col, opts) {
          calls.push({ op: 'order', table, col, opts });
          return query;
        },
        async maybeSingle() {
          calls.push({ op: 'maybeSingle', table, filters });
          if (table === 'bookings') {
            if (!booking || (booking.user_id !== filters.user_id)) {
              return { data: null, error: null };
            }
            if (booking.id !== filters.id) {
              return { data: null, error: null };
            }
            return { data: booking, error: null };
          }
          return { data: null, error: null };
        },
        insert(data) {
          calls.push({ op: 'insert', table, data });
          insertedRows.push(data);
          return {
            select(cols) {
              return {
                async single() {
                  if (insertError) {
                    return { data: null, error: insertError };
                  }
                  return { data: { id: 'new-settlement-id', ...data }, error: null };
                },
              };
            },
          };
        },
        update(data) {
          calls.push({ op: 'update', table, data });
          updatedRows.push(data);
          return {
            eq(col, val) {
              calls.push({ op: 'update-eq', table, col, val });
              return Promise.resolve({ error: updateError });
            },
          };
        },
        delete() {
          calls.push({ op: 'delete', table });
          return {
            eq(col, val) {
              calls.push({ op: 'delete-eq', table, col, val });
              deletedRows.push({ col, val });
              return Promise.resolve({ error: null });
            },
          };
        },
        then(resolve) {
          if (table === 'payments') {
            resolve({ data: payments, error: null });
          } else {
            resolve({ data: null, error: null });
          }
        },
      };
      return query;
    },
  };

  const createSnapTransaction = async (params, key) => {
    calls.push({ op: 'createSnapTransaction', params, key });
    midtransCalledWith = { params, key };
    if (midtransError) {
      throw midtransError;
    }
    return { token: 'mock-snap-token-settlement-123', transaction_id: 'trx-123' };
  };

  const handler = createSettlementHandler({
    createSupabaseClients: () => ({ userClient, databaseClient }),
    calculateVerifiedPaymentTotals,
    isSuccessfulPaymentStatus,
    resolveBookingPaymentReadiness: () => readiness,
    calculatePaymentBreakdown: (total) => ({ dpAmount: Math.round(total * 0.5) }),
    createSnapTransaction,
    getServerKey: () => serverKey,
    getSiteUrl: () => siteUrl,
    isCashPaymentMethod: (m) => m?.toLowerCase() === 'cash',
  });

  return { handler, calls, insertedRows, updatedRows, deletedRows, getMidtransCall: () => midtransCalledWith };
}

async function sendRequest(handler, { token = 'valid-token', body = { bookingId: 'booking-1' } } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return handler(
    new Request('http://localhost/api/payment/settlement', {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    }),
  );
}

test('rejects request without Bearer token with 401', async () => {
  const { handler } = createMockDependencies();
  const res = await sendRequest(handler, { token: null });
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.error, 'Anda harus login terlebih dahulu.');
});

test('rejects invalid or expired token with 401', async () => {
  const { handler } = createMockDependencies();
  const res = await sendRequest(handler, { token: 'invalid-token' });
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.error, 'Anda harus login terlebih dahulu.');
});

test('rejects missing or empty bookingId with 400', async () => {
  const { handler } = createMockDependencies();
  const res = await sendRequest(handler, { body: { bookingId: '   ' } });
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error, 'bookingId wajib diisi.');
});

test('rejects booking that does not exist or belongs to another user with 404', async () => {
  const { handler } = createMockDependencies({ booking: null });
  const res = await sendRequest(handler);
  assert.equal(res.status, 404);
  const data = await res.json();
  assert.equal(data.error, 'Booking tidak ditemukan atau bukan milik Anda.');
});

test('rejects inactive booking (selesai, dibatalkan, ditolak, expired) with 422', async () => {
  for (const status of ['Selesai', 'Dibatalkan', 'Ditolak', 'expired']) {
    const { handler } = createMockDependencies({
      booking: {
        id: 'booking-1',
        user_id: 'user-1',
        booking_status: status,
        payment_status: 'DP Dibayar',
        payment_method: 'midtrans',
        total_price: 300000,
        dp_amount: 150000,
      },
    });
    const res = await sendRequest(handler);
    assert.equal(res.status, 422);
    const data = await res.json();
    assert.equal(data.error, 'Booking ini tidak dapat dilunasi.');
  }
});

test('rejects cash booking with 422', async () => {
  const { handler } = createMockDependencies({
    booking: {
      id: 'booking-1',
      user_id: 'user-1',
      booking_status: 'Dikonfirmasi',
      payment_status: 'DP Dibayar',
      payment_method: 'cash',
      total_price: 300000,
      dp_amount: 150000,
    },
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 422);
  const data = await res.json();
  assert.equal(data.error, 'Booking Cash tidak menggunakan pembayaran Midtrans.');
});

test('rejects outdoor booking with pending or rejected schedule with 422', async () => {
  const { handler } = createMockDependencies({
    booking: {
      id: 'booking-1',
      user_id: 'user-1',
      booking_status: 'Dikonfirmasi',
      payment_status: 'DP Dibayar',
      payment_method: 'midtrans',
      total_price: 300000,
      dp_amount: 150000,
      location_type: 'Outdoor',
      schedule_status: 'pending',
    },
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 422);
  const data = await res.json();
  assert.equal(data.error, 'Pembayaran tersedia setelah jadwal outdoor disetujui Admin Transaksi.');
});

test('rejects when booking payment_status is not DP with 409', async () => {
  const { handler } = createMockDependencies({
    booking: {
      id: 'booking-1',
      user_id: 'user-1',
      booking_status: 'Dikonfirmasi',
      payment_status: 'Belum Bayar',
      payment_method: 'midtrans',
      total_price: 300000,
      dp_amount: 150000,
    },
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 409);
  const data = await res.json();
  assert.equal(data.error, 'DP harus terverifikasi sebelum pelunasan.');
});

test('rejects when readiness is not ready with 409', async () => {
  const { handler } = createMockDependencies({
    readiness: { ready: false, reason: 'Menunggu Konfirmasi Harga' },
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 409);
  const data = await res.json();
  assert.equal(data.error, 'Menunggu Konfirmasi Harga');
});

test('rejects when verified DP in payments is less than required DP amount with 409', async () => {
  const { handler } = createMockDependencies({
    payments: [
      {
        id: 'pay-1',
        payment_code: 'PAY-BK-1001-1',
        amount: 100000, // less than dp_amount 150000
        payment_status: 'settlement',
        paid_at: '2026-11-20T10:00:00Z',
      },
    ],
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 409);
  const data = await res.json();
  assert.equal(data.error, 'Pembayaran DP belum terverifikasi.');
});

test('rejects when remaining balance is 0 with 409', async () => {
  const { handler } = createMockDependencies({
    payments: [
      {
        id: 'pay-1',
        payment_code: 'PAY-BK-1001-1',
        amount: 300000, // fully paid
        payment_status: 'settlement',
        paid_at: '2026-11-20T10:00:00Z',
      },
    ],
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 409);
  const data = await res.json();
  assert.equal(data.error, 'Booking sudah tidak memiliki sisa pembayaran.');
});

test('reuses existing active pending settlement token without calling Midtrans again', async () => {
  const { handler, getMidtransCall } = createMockDependencies({
    payments: [
      {
        id: 'pay-dp',
        payment_code: 'PAY-BK-1001-1',
        amount: 150000,
        payment_status: 'settlement',
        paid_at: '2026-11-20T10:00:00Z',
      },
      {
        id: 'pay-set-existing',
        payment_code: 'SET-BK-1001-active',
        amount: 150000,
        payment_status: 'pending',
        paid_at: null,
        snap_token: 'existing-snap-token-xyz',
      },
    ],
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.token, 'existing-snap-token-xyz');
  assert.equal(data.paymentCode, 'SET-BK-1001-active');
  assert.equal(data.amount, 150000);
  assert.equal(getMidtransCall(), null); // Midtrans not called again!
});

test('rejects if existing settlement is already successfully paid with 409', async () => {
  const { handler } = createMockDependencies({
    payments: [
      {
        id: 'pay-dp',
        payment_code: 'PAY-BK-1001-1',
        amount: 150000,
        payment_status: 'settlement',
        paid_at: '2026-11-20T10:00:00Z',
      },
      {
        id: 'pay-set-paid',
        payment_code: 'SET-BK-1001-paid',
        amount: 150000,
        payment_status: 'settlement',
        paid_at: '2026-11-21T10:00:00Z',
        snap_token: 'token-xyz',
      },
    ],
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 409);
  const data = await res.json();
  assert.equal(data.error, 'Pelunasan booking ini sudah terbayar.');
});

test('handles concurrent creation race condition / duplicate error (code 23505) with 409', async () => {
  const { handler } = createMockDependencies({
    insertError: { code: '23505', message: 'duplicate key value violates unique constraint' },
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 409);
  const data = await res.json();
  assert.equal(data.error, 'Transaksi pelunasan sedang dibuat. Silakan coba kembali.');
});

test('cleans up reserved payment when Midtrans API fails and returns 502', async () => {
  const { handler, deletedRows } = createMockDependencies({
    midtransError: new Error('Midtrans gateway timeout'),
  });
  const res = await sendRequest(handler);
  assert.equal(res.status, 502);
  const data = await res.json();
  assert.equal(data.error, 'Layanan pembayaran gagal memproses transaksi. Silakan coba beberapa saat lagi.');
  assert.equal(deletedRows.length, 1);
  assert.equal(deletedRows[0].val, 'new-settlement-id');
});

test('successfully reserves payment, calls Midtrans, updates token, and returns 200', async () => {
  const { handler, insertedRows, updatedRows, getMidtransCall } = createMockDependencies();
  const res = await sendRequest(handler);
  assert.equal(res.status, 200);
  const data = await res.json();

  assert.equal(data.success, true);
  assert.equal(data.token, 'mock-snap-token-settlement-123');
  assert.equal(data.amount, 150000);
  assert.ok(data.paymentCode.startsWith('SET-BK-1001-'));

  assert.equal(insertedRows.length, 1);
  assert.equal(insertedRows[0].amount, 150000);
  assert.equal(insertedRows[0].payment_status, 'pending');

  const midtransCall = getMidtransCall();
  assert.equal(midtransCall.params.transaction_details.gross_amount, 150000);
  assert.equal(midtransCall.params.customer_details.first_name, 'Customer 1');
  assert.equal(midtransCall.params.item_details[0].price, 150000);

  assert.equal(updatedRows.length, 1);
  assert.equal(updatedRows[0].snap_token, 'mock-snap-token-settlement-123');
  assert.equal(updatedRows[0].transaction_id, 'trx-123');
});
