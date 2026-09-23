// ── Tipe data untuk tabel `payments` di Supabase ────────────────────────────

export type MidtransTransactionStatus =
  | 'pending'
  | 'settlement'
  | 'capture'
  | 'expire'
  | 'cancel'
  | 'deny'
  | 'failure'
  | 'failed';

// Status yang disimpan di kolom payments.payment_status
export type PaymentStatus = MidtransTransactionStatus;

// Status yang ditampilkan di UI customer (booking.payment_status)
export type BookingPaymentStatus = 'Belum Bayar' | 'DP Dibayar' | 'Lunas' | 'Gagal';

export interface DbPayment {
  id: string;
  booking_id: string;
  payment_code: string;
  amount: number;
  payment_method: string | null;
  payment_status: PaymentStatus;
  transaction_id: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

// ── Payload dari webhook/notification Midtrans ────────────────────────────────

export interface MidtransNotification {
  transaction_time: string;
  transaction_status: MidtransTransactionStatus;
  transaction_id: string;
  status_message: string;
  status_code: string;
  signature_key: string;
  payment_type: string;
  order_id: string;
  merchant_id: string;
  gross_amount: string;
  fraud_status?: string;
  currency: string;
}

// ── Helper: mapping status Midtrans → status booking customer ─────────────────

export function midtransStatusToBookingPaymentStatus(
  status: MidtransTransactionStatus
): BookingPaymentStatus {
  if (status === 'settlement' || status === 'capture') return 'Lunas';
  if (
    status === 'expire' ||
    status === 'cancel' ||
    status === 'deny' ||
    status === 'failure' ||
    status === 'failed'
  )
    return 'Gagal';
  return 'Belum Bayar'; // pending tetap Belum Bayar
}

// ── Helper: label UI dari payment_status booking ──────────────────────────────

export const PAYMENT_STATUS_UI: Record<
  BookingPaymentStatus,
  { label: string; className: string }
> = {
  'Belum Bayar': {
    label: 'Belum Dibayar',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  Lunas: {
    label: 'Lunas',
    className: 'bg-green-50 text-green-700 border border-green-200',
  },
  'DP Dibayar': {
    label: 'DP Dibayar',
    className: 'bg-blue-50 text-blue-700 border border-blue-200',
  },
  Gagal: {
    label: 'Pembayaran Gagal',
    className: 'bg-red-50 text-red-700 border border-red-200',
  },
};
