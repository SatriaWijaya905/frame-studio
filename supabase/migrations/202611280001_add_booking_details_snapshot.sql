-- Structured booking snapshots are optional to keep historical rows readable.
-- Do not run until the studio has reviewed and approved this schema change.
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS booking_details JSONB NULL;
