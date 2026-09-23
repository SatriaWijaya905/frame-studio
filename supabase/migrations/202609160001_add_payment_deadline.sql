-- ============================================================
-- Migration: Add payment_deadline to bookings table
-- Tanggal: 2026-09-16
-- Deskripsi:
--   1. Tambah kolom payment_deadline (TIMESTAMPTZ) di tabel bookings
--   2. Update RPC get_booked_slot_availability agar:
--      - Booking dianggap menahan slot HANYA JIKA:
--        a. booking_status IN ('Menunggu', 'Dikonfirmasi')
--        DAN
--        b. payment_deadline IS NULL OR payment_deadline > now()
--        ATAU payment_status = 'Lunas'
--      - Booking dengan status 'expired' TIDAK dianggap menahan slot
--      - Booking pending_payment yang sudah lewat deadline TIDAK
--        dianggap menahan slot
-- ============================================================

-- 1. Tambah kolom payment_deadline ke tabel bookings
-- Kolom ini menyimpan WAKTU ABSOLUT batas pembayaran (bukan countdown)
-- Frontend menghitung: payment_deadline - current_time untuk countdown
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS payment_deadline TIMESTAMPTZ DEFAULT NULL;

-- 2. Update RPC get_booked_slot_availability
-- Logika baru: slot dianggap "terisi" (tidak tersedia) jika:
--   - booking_status = 'Dikonfirmasi' (sudah dikonfirmasi admin, pasti terisi)
--   - ATAU booking_status = 'Menunggu' DAN (
--       payment_deadline IS NULL (booking lama tanpa deadline, backward compat)
--       ATAU payment_deadline > now() (masih dalam batas waktu)
--       ATAU payment_status = 'Lunas' (sudah bayar, slot tetap terisi)
--     )
-- Slot TIDAK terisi jika:
--   - booking_status = 'expired'
--   - booking_status = 'Menunggu' DAN payment_deadline <= now() DAN payment_status != 'Lunas'
create or replace function public.get_booked_slot_availability(p_date date)
returns table (
  booking_date date,
  booking_time text
)
language sql
security definer
set search_path = public
as $$
  select
    b.booking_date,
    b.booking_time
  from public.bookings b
  where b.booking_date = p_date
    and (
      -- Booking yang sudah dikonfirmasi selalu menahan slot
      b.booking_status = 'Dikonfirmasi'
      OR
      -- Booking menunggu: hanya menahan slot jika deadline masih aktif
      -- atau sudah bayar (backward compatible untuk data lama tanpa deadline)
      (
        b.booking_status = 'Menunggu'
        AND (
          -- Data lama tanpa payment_deadline: tetap dianggap menahan slot
          b.payment_deadline IS NULL
          OR
          -- Deadline masih aktif (belum lewat)
          b.payment_deadline > now()
          OR
          -- Sudah bayar meski mungkin deadline sudah lewat
          b.payment_status = 'Lunas'
        )
      )
    );
$$;

-- 3. Pertahankan permissions yang sudah ada
revoke all on function public.get_booked_slot_availability(date) from public;
grant execute on function public.get_booked_slot_availability(date) to authenticated;
