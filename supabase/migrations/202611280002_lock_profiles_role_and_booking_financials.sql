-- ============================================================================
-- DRAFT MIGRATION (BELUM DITERAPKAN)
-- Tujuan:
--   1. Melindungi kolom profiles.role dan profiles.id dari self-role escalation oleh customer.
--   2. Melindungi kolom finansial & status sistem pada tabel bookings dari
--      modifikasi langsung oleh customer melalui REST API.
--   3. Memastikan otorisasi admin berbasis app_metadata (server-managed JWT)
--      serta konsistensi profiles.role.
--
-- PENTING SEBELUM DITERAPKAN:
--   1. Akun admin sah wajib memiliki app_metadata.role ('admin_transaksi' atau 'super_admin') di Supabase Auth.
--   2. SUPABASE_SERVICE_ROLE_KEY wajib dikonfigurasi di environment server untuk webhook Midtrans
--      (/api/payment/notification) dan sinkronisasi pembayaran (/api/payment/status), karena
--      kedua endpoint tersebut memperbarui bookings.payment_status.
--   3. Pengelolaan role di /admin/customer wajib disinkronkan ke auth.users.app_metadata via endpoint server.
--   4. Uji terlebih dahulu pada database staging/testing.
-- ============================================================================

BEGIN;

SET LOCAL lock_timeout = '5s';

-- 0. Pastikan kolom prasyarat pada tabel bookings sudah tersedia (idempoten)
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS booking_details JSONB NULL;

-- 1. Helper otorisasi admin tepercaya berbasis JWT app_metadata + profiles.role
CREATE OR REPLACE FUNCTION public.is_trusted_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT
    (
      auth.role() = 'service_role'
      OR current_user IN ('postgres', 'supabase_admin')
      OR (
        auth.uid() IS NOT NULL
        AND (
          (auth.jwt() -> 'app_metadata' ->> 'role') IN ('admin_transaksi', 'super_admin')
          OR (auth.jwt() -> 'app_metadata' -> 'roles') ?| ARRAY['admin_transaksi', 'super_admin']
        )
        AND EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.role IN ('admin_transaksi', 'super_admin')
        )
      )
    );
$$;

REVOKE ALL ON FUNCTION public.is_trusted_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_trusted_admin() TO authenticated, service_role;

-- 2. Helper khusus super_admin tepercaya (untuk pengelolaan role)
CREATE OR REPLACE FUNCTION public.is_trusted_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT
    (
      auth.role() = 'service_role'
      OR current_user IN ('postgres', 'supabase_admin')
      OR (
        auth.uid() IS NOT NULL
        AND (
          (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
          OR (auth.jwt() -> 'app_metadata' -> 'roles') ? 'super_admin'
        )
        AND EXISTS (
          SELECT 1
          FROM public.profiles p
          WHERE p.id = auth.uid()
            AND p.role = 'super_admin'
        )
      )
    );
$$;

REVOKE ALL ON FUNCTION public.is_trusted_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_trusted_super_admin() TO authenticated, service_role;

-- 3. Trigger pelindung kolom role dan ID pada public.profiles
--    - Customer tetap dapat memperbarui full_name, phone, avatar_url, updated_at.
--    - Customer tidak dapat menyisipkan role admin saat signup/callback maupun
--      mengubah kolom role saat UPDATE.
--    - Perubahan ID pengguna dilarang untuk menjaga integritas auth.
CREATE OR REPLACE FUNCTION public.protect_profiles_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT public.is_trusted_super_admin() THEN
      NEW.role := 'customer';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Unauthorized: ID pengguna tidak dapat diubah.'
        USING ERRCODE = '42501';
    END IF;

    IF NEW.role IS DISTINCT FROM OLD.role THEN
      IF NOT public.is_trusted_super_admin() THEN
        RAISE EXCEPTION 'Unauthorized: role pengguna tidak dapat diubah.'
          USING ERRCODE = '42501';
      END IF;
    END IF;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profiles_role ON public.profiles;
CREATE TRIGGER trg_protect_profiles_role
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profiles_role();

-- 4. Trigger pelindung kolom finansial & status sistem pada public.bookings
--    - Customer tetap dapat melakukan pembatalan ('Dibatalkan') atau expire
--      ('expired') pada booking miliknya melalui booking_status & updated_at.
--    - Customer DILARANG mengubah kolom finansial, snapshot harga, tenggat
--      pembayaran, status pembayaran, atau status jadwal outdoor.
CREATE OR REPLACE FUNCTION public.protect_booking_financial_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
BEGIN
  IF public.is_trusted_admin() THEN
    RETURN NEW;
  END IF;

  IF NEW.total_price IS DISTINCT FROM OLD.total_price
     OR NEW.dp_amount IS DISTINCT FROM OLD.dp_amount
     OR NEW.remaining_amount IS DISTINCT FROM OLD.remaining_amount
     OR NEW.dp_percentage IS DISTINCT FROM OLD.dp_percentage
     OR NEW.payment_deadline IS DISTINCT FROM OLD.payment_deadline
     OR NEW.booking_details IS DISTINCT FROM OLD.booking_details
     OR NEW.payment_status IS DISTINCT FROM OLD.payment_status
     OR NEW.schedule_status IS DISTINCT FROM OLD.schedule_status
     OR NEW.schedule_note IS DISTINCT FROM OLD.schedule_note
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.booking_code IS DISTINCT FROM OLD.booking_code
  THEN
    RAISE EXCEPTION 'Unauthorized: kolom finansial atau status sistem booking tidak dapat diubah oleh pelanggan.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_booking_financial_fields ON public.bookings;
CREATE TRIGGER trg_protect_booking_financial_fields
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_booking_financial_fields();

-- 5. Perkuat RPC review_outdoor_booking_schedule agar memakai is_trusted_admin()
CREATE OR REPLACE FUNCTION public.review_outdoor_booking_schedule(
  p_booking_id UUID,
  p_approved BOOLEAN,
  p_note TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_booking public.bookings%ROWTYPE;
BEGIN
  IF NOT public.is_trusted_admin() THEN
    RAISE EXCEPTION 'Akses admin terverifikasi diperlukan'
      USING ERRCODE = '42501';
  END IF;

  SELECT *
  INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND
    OR v_booking.location_type IS DISTINCT FROM 'Outdoor'
    OR v_booking.schedule_status IS DISTINCT FROM 'pending'
  THEN
    RAISE EXCEPTION 'Pengajuan jadwal outdoor tidak ditemukan atau sudah ditinjau';
  END IF;

  IF NOT p_approved THEN
    IF NULLIF(BTRIM(p_note), '') IS NULL THEN
      RAISE EXCEPTION 'Alasan penolakan wajib diisi';
    END IF;

    UPDATE public.bookings
    SET schedule_status = 'rejected',
        schedule_note = BTRIM(p_note),
        updated_at = now()
    WHERE id = p_booking_id;

    RETURN TRUE;
  END IF;

  UPDATE public.bookings
  SET schedule_status = 'approved',
      schedule_note = NULL,
      payment_deadline = COALESCE(payment_deadline, now() + interval '24 hours'),
      updated_at = now()
  WHERE id = p_booking_id;

  RETURN TRUE;
END;
$$;

COMMIT;
