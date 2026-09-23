-- ============================================================
-- Migration: Add service_type & location_type to bookings table
-- Tanggal: 2026-09-16
-- Deskripsi:
--   Menambahkan dua kolom nullable ke tabel bookings agar setiap
--   booking baru dapat menyimpan jenis layanan fotografi dan lokasi
--   pemotretan yang dipilih customer.
--
--   Kolom bersifat NULLABLE agar booking lama yang dibuat sebelum
--   fitur ini tersedia tidak rusak dan tetap dapat dibaca.
--
--   Daftar layanan:
--     wisuda, prewedding, wedding, keluarga, personal-branding,
--     produk-umkm, korporat, event
--
--   Pilihan lokasi (bergantung layanan):
--     Studio, Outdoor, Venue pilihan Anda,
--     Kantor, Lokasi Acara
-- ============================================================

-- 1. Tambah kolom service_type
--    Menyimpan slug layanan fotografi yang dipilih customer.
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS service_type TEXT DEFAULT NULL;

-- 2. Tambah kolom location_type
--    Menyimpan lokasi pemotretan yang dipilih customer.
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS location_type TEXT DEFAULT NULL;

-- Tidak ada perubahan pada RPC get_booked_slot_availability
-- karena availability tetap berdasarkan booking_date + booking_time,
-- tidak bergantung pada service_type maupun location_type.
