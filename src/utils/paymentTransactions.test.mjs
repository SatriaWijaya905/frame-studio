import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateVerifiedPaymentTotals,
  isSettlementPaymentCode,
} from './paymentTransactions.ts';

test('calculates DP, settlement and remaining from verified transactions only', () => {
  const totals = calculateVerifiedPaymentTotals(100000, [
    { amount: 50000, payment_code: 'PAY-booking-1', payment_status: 'settlement', paid_at: '2026-01-01' },
    { amount: 50000, payment_code: 'SET-booking-1', payment_status: 'capture', paid_at: '2026-01-02' },
    { amount: 50000, payment_code: 'SET-pending', payment_status: 'pending', paid_at: null },
    { amount: 50000, payment_code: 'SET-unverified', payment_status: 'settlement', paid_at: null },
  ]);

  assert.deepEqual(totals, {
    dpPaid: 50000,
    settlementPaid: 50000,
    totalPaid: 100000,
    remaining: 0,
  });
});

test('classifies only settlement-prefixed payment codes as final payments', () => {
  assert.equal(isSettlementPaymentCode('SET-booking-1'), true);
  assert.equal(isSettlementPaymentCode('PAY-booking-1'), false);
  assert.equal(isSettlementPaymentCode(null), false);
});
