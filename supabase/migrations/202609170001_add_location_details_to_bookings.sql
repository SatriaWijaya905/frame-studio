-- Migration: add detailed location columns to bookings
-- Deskripsi:
--   Menambahkan kolom nullable untuk menyimpan detail lokasi booking
--   sesuai kebutuhan layanan Outdoor, Wedding, Kantor, dan Event.

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS location_name TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS location_address TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS location_note TEXT DEFAULT NULL;