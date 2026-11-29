export interface PaymentInsert {
  booking_id: string;
  payment_code: string;
  amount: number;
  payment_method: null;
  payment_status: 'pending';
  transaction_id: string | null;
  paid_at: null;
}

export type PaymentUpdate = Omit<PaymentInsert, 'booking_id'>;

interface PaymentWriteResult {
  error: unknown | null;
}

export interface PaymentWriter {
  insert(payment: PaymentInsert): Promise<PaymentWriteResult>;
  update(id: string, payment: PaymentUpdate): Promise<PaymentWriteResult>;
}

type PaymentPersistenceResult =
  | { success: true; token: string; operation: 'insert' | 'update' }
  | { success: false; error: unknown; operation: 'insert' | 'update' };

export async function persistPaymentBeforeReturningToken(
  token: string,
  paymentInsert: PaymentInsert,
  existingPaymentId: string | null,
  writer: PaymentWriter
): Promise<PaymentPersistenceResult> {
  const operation = existingPaymentId ? 'update' : 'insert';

  try {
    const result = existingPaymentId
      ? await writer.update(existingPaymentId, {
          payment_code: paymentInsert.payment_code,
          amount: paymentInsert.amount,
          payment_method: paymentInsert.payment_method,
          payment_status: paymentInsert.payment_status,
          transaction_id: paymentInsert.transaction_id,
          paid_at: paymentInsert.paid_at,
        })
      : await writer.insert(paymentInsert);

    if (result.error) {
      return { success: false, error: result.error, operation };
    }

    return { success: true, token, operation };
  } catch (error: unknown) {
    return { success: false, error, operation };
  }
}
