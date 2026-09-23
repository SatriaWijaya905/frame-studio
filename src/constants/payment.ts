export const DP_PERCENTAGE = 50;

export type BookingPaymentMethod = 'Cash' | 'Pembayaran Online';

export function isCashPaymentMethod(paymentMethod: string | null | undefined): boolean {
  return paymentMethod?.trim().toLowerCase() === 'cash';
}

export function calculatePaymentBreakdown(total: number) {
  const safeTotal = Math.max(0, Math.round(total || 0));
  const dpAmount = Math.round((safeTotal * DP_PERCENTAGE) / 100);

  return {
    totalAmount: safeTotal,
    dpAmount,
    remainingAmount: safeTotal - dpAmount,
  };
}