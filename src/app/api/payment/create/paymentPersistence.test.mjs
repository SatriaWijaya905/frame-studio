import assert from 'node:assert/strict';
import test from 'node:test';
import { persistPaymentBeforeReturningToken } from './paymentPersistence.ts';

const payment = {
  booking_id: 'booking-1',
  payment_code: 'PAY-booking-1-123',
  amount: 50000,
  payment_method: null,
  payment_status: 'pending',
  transaction_id: 'transaction-1',
  paid_at: null,
};

function createWriter({ insertError = null, updateError = null } = {}) {
  const calls = [];
  return {
    calls,
    writer: {
      async insert(record) {
        calls.push({ operation: 'insert', record });
        return { error: insertError };
      },
      async update(id, record) {
        calls.push({ operation: 'update', id, record });
        return { error: updateError };
      },
    },
  };
}

test('returns the Snap token after a successful insert', async () => {
  const { calls, writer } = createWriter();

  const result = await persistPaymentBeforeReturningToken(
    'snap-token',
    payment,
    null,
    writer
  );

  assert.deepEqual(result, {
    success: true,
    token: 'snap-token',
    operation: 'insert',
  });
  assert.deepEqual(calls, [{ operation: 'insert', record: payment }]);
});

test('does not return the Snap token when insert fails', async () => {
  const databaseError = { code: 'insert-failed' };
  const { calls, writer } = createWriter({ insertError: databaseError });

  const result = await persistPaymentBeforeReturningToken(
    'snap-token',
    payment,
    null,
    writer
  );

  assert.equal(result.success, false);
  assert.equal(result.operation, 'insert');
  assert.equal(result.error, databaseError);
  assert.equal('token' in result, false);
  assert.equal(calls[0].operation, 'insert');
});

test('does not return the Snap token when updating an existing payment fails', async () => {
  const databaseError = { code: 'update-failed' };
  const { calls, writer } = createWriter({ updateError: databaseError });

  const result = await persistPaymentBeforeReturningToken(
    'snap-token',
    payment,
    'payment-1',
    writer
  );

  assert.equal(result.success, false);
  assert.equal(result.operation, 'update');
  assert.equal(result.error, databaseError);
  assert.equal('token' in result, false);
  assert.deepEqual(calls, [{
    operation: 'update',
    id: 'payment-1',
    record: {
      payment_code: payment.payment_code,
      amount: payment.amount,
      payment_method: payment.payment_method,
      payment_status: payment.payment_status,
      transaction_id: payment.transaction_id,
      paid_at: payment.paid_at,
    },
  }]);
});

test('does not return the Snap token when the payment writer throws', async () => {
  const writer = {
    async insert() {
      throw new Error('database unavailable');
    },
    async update() {
      throw new Error('database unavailable');
    },
  };

  const result = await persistPaymentBeforeReturningToken(
    'snap-token',
    payment,
    null,
    writer
  );

  assert.equal(result.success, false);
  assert.equal('token' in result, false);
});
