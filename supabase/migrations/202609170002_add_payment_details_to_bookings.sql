-- Payment details for DP and payment method.
-- Nullable fields preserve compatibility with existing bookings.
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS dp_percentage NUMERIC(5, 2) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS dp_amount NUMERIC(14, 2) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS remaining_amount NUMERIC(14, 2) DEFAULT NULL;
