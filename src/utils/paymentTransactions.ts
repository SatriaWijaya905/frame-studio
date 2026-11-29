export interface PaymentTransactionRecord {
  amount: number | string | null;
  payment_code: string | null;
  payment_status: string | null;
  paid_at: string | null;
}

export interface VerifiedPaymentTotals {
  dpPaid: number;
  settlementPaid: number;
  totalPaid: number;
  remaining: number;
}

export function isSuccessfulPaymentStatus(status: string | null | undefined): boolean {
  const normalized = (status || "").toLowerCase();
  return normalized === "settlement" || normalized === "capture";
}

export function isSettlementPaymentCode(paymentCode: string | null | undefined): boolean {
  return paymentCode?.startsWith("SET-") ?? false;
}

export function calculateVerifiedPaymentTotals(
  total: number,
  payments: PaymentTransactionRecord[],
): VerifiedPaymentTotals {
  let dpPaid = 0;
  let settlementPaid = 0;

  for (const payment of payments) {
    if (!payment.paid_at || !isSuccessfulPaymentStatus(payment.payment_status)) continue;

    const amount = Number(payment.amount);
    if (!Number.isSafeInteger(amount) || amount <= 0) continue;

    if (isSettlementPaymentCode(payment.payment_code)) {
      settlementPaid += amount;
    } else {
      dpPaid += amount;
    }
  }

  const totalPaid = dpPaid + settlementPaid;
  return {
    dpPaid,
    settlementPaid,
    totalPaid,
    remaining: Math.max(0, Math.round(total) - totalPaid),
  };
}
