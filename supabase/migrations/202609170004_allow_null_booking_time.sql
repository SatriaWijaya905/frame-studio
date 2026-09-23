-- Allow daily bookings, such as Wedding, to omit a time slot.
-- Existing booking data and the booking_time data type are unchanged.
ALTER TABLE public.bookings
  ALTER COLUMN booking_time DROP NOT NULL;
