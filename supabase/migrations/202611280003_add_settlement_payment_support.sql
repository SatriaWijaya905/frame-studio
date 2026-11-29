-- Add idempotent settlement transaction support without changing existing payment rows.
-- Review and apply to a staging database before production.
ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS snap_token TEXT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS payments_one_active_settlement_per_booking_idx
  ON public.payments (booking_id)
  WHERE payment_code LIKE 'SET-%'
    AND payment_status IN ('pending', 'settlement', 'capture');
