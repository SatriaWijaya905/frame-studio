-- ============================================================
-- Migration: Update RPC get_booked_slot_availability for Staff Capacity
-- File: 202609220002_update_slot_availability_for_staff.sql
-- Tanggal: 2026-09-22
--
-- NON-DESTRUKTIF & BACKWARD COMPATIBLE:
-- - Mempertahankan RPC existing: public.get_booked_slot_availability(date)
-- - Mempertahankan urutan 4 kolom existing:
--     1. booking_date
--     2. booking_time
--     3. service_type
--     4. package_duration
-- - Menambahkan field baru setelahnya:
--     5. package_id
--     6. required_staff
-- - Mengambil required_staff dari public.service_staff_requirements (service_type + package_id)
-- - Fallback COALESCE(ssr.required_staff, 1) untuk data lama tanpa requirement
-- - Mempertahankan hak akses existing: HANYA untuk authenticated
-- - Mempertahankan filter booking aktif yang sama persis
-- ============================================================

DROP FUNCTION IF EXISTS public.get_booked_slot_availability(date);

CREATE OR REPLACE FUNCTION public.get_booked_slot_availability(p_date date)
RETURNS TABLE (
  booking_date      DATE,
  booking_time      TEXT,
  service_type      TEXT,
  package_duration  TEXT,
  package_id        UUID,
  required_staff    INTEGER
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    b.booking_date,
    b.booking_time,
    b.service_type,
    p.duration AS package_duration,
    b.package_id,
    COALESCE(ssr.required_staff, 1) AS required_staff
  FROM public.bookings b
  LEFT JOIN public.packages p 
    ON p.id = b.package_id
  LEFT JOIN public.service_staff_requirements ssr 
    ON ssr.service_type = b.service_type 
   AND ssr.package_id = b.package_id
  WHERE b.booking_date = p_date
    AND (
      b.booking_status = 'Dikonfirmasi'
      OR
      (
        b.booking_status = 'Menunggu'
        AND (
          b.payment_deadline IS NULL
          OR b.payment_deadline > now()
          OR b.payment_status = 'Lunas'
        )
      )
    );
$$;

-- Hak akses keamanan: Sesuai konfigurasi existing (hanya authenticated, tidak ada anon)
REVOKE ALL ON FUNCTION public.get_booked_slot_availability(date) FROM public;
GRANT EXECUTE ON FUNCTION public.get_booked_slot_availability(date) TO authenticated;
