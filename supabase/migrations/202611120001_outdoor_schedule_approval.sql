BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS schedule_status TEXT,
  ADD COLUMN IF NOT EXISTS schedule_note TEXT;

DO $$
DECLARE
  v_schedule_status_type REGTYPE;
  v_schedule_note_type REGTYPE;
  v_schedule_status_not_null BOOLEAN;
  v_schedule_note_not_null BOOLEAN;
  v_actual_constraint_expression TEXT;
  v_expected_constraint_expression TEXT;
  v_constraint_validated BOOLEAN;
BEGIN
  SELECT atttypid::regtype, attnotnull
  INTO v_schedule_status_type, v_schedule_status_not_null
  FROM pg_attribute
  WHERE attrelid = 'public.bookings'::regclass
    AND attname = 'schedule_status'
    AND NOT attisdropped;

  SELECT atttypid::regtype, attnotnull
  INTO v_schedule_note_type, v_schedule_note_not_null
  FROM pg_attribute
  WHERE attrelid = 'public.bookings'::regclass
    AND attname = 'schedule_note'
    AND NOT attisdropped;

  IF v_schedule_status_type IS DISTINCT FROM 'text'::regtype
    OR v_schedule_note_type IS DISTINCT FROM 'text'::regtype
    OR v_schedule_status_not_null
    OR v_schedule_note_not_null
  THEN
    RAISE EXCEPTION 'Existing schedule columns have unexpected types';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'bookings_schedule_status_check'
      AND conrelid = 'public.bookings'::regclass
  ) THEN
    ALTER TABLE public.bookings
      ADD CONSTRAINT bookings_schedule_status_check
      CHECK (schedule_status IS NULL OR schedule_status IN ('pending', 'approved', 'rejected'))
      NOT VALID;
  END IF;

  CREATE TEMP TABLE _expected_bookings_schedule_status_check (
    schedule_status TEXT
  ) ON COMMIT DROP;

  ALTER TABLE pg_temp._expected_bookings_schedule_status_check
    ADD CONSTRAINT _expected_schedule_status_check
    CHECK (schedule_status IS NULL OR schedule_status IN ('pending', 'approved', 'rejected'));

  SELECT pg_get_expr(conbin, conrelid, TRUE)
  INTO v_expected_constraint_expression
  FROM pg_constraint
  WHERE conname = '_expected_schedule_status_check'
    AND conrelid = 'pg_temp._expected_bookings_schedule_status_check'::regclass
    AND contype = 'c';

  SELECT pg_get_expr(conbin, conrelid, TRUE), convalidated
  INTO v_actual_constraint_expression, v_constraint_validated
  FROM pg_constraint
  WHERE conname = 'bookings_schedule_status_check'
    AND conrelid = 'public.bookings'::regclass
    AND contype = 'c';

  IF v_actual_constraint_expression IS DISTINCT FROM v_expected_constraint_expression
  THEN
    RAISE EXCEPTION 'Existing bookings_schedule_status_check is incompatible';
  END IF;

  IF NOT v_constraint_validated THEN
    ALTER TABLE public.bookings
      VALIDATE CONSTRAINT bookings_schedule_status_check;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_booked_slot_availability_v2(p_date date)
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
    b.booking_date::DATE AS booking_date,
    b.booking_time::TEXT AS booking_time,
    b.service_type::TEXT AS service_type,
    p.duration::TEXT AS package_duration,
    b.package_id::UUID AS package_id,
    -- Unknown legacy staff requirements reserve the full daily capacity.
    COALESCE(ssr.required_staff, 6)::INTEGER AS required_staff
  FROM public.bookings b
  LEFT JOIN public.packages p
    ON p.id = b.package_id
  LEFT JOIN public.service_staff_requirements ssr
    ON ssr.service_type = b.service_type
   AND ssr.package_id = b.package_id
  WHERE b.booking_date = p_date
    AND (
      b.booking_status = 'Dikonfirmasi'
      OR (
        b.booking_status = 'Menunggu'
        AND (
          b.payment_deadline IS NULL
          OR b.payment_deadline > now()
          OR b.payment_status = 'Lunas'
        )
      )
    )
    AND (
      COALESCE(b.location_type, '') <> 'Outdoor'
      OR (
        b.schedule_status IS DISTINCT FROM 'pending'
        AND b.schedule_status IS DISTINCT FROM 'rejected'
      )
    );
$$;

REVOKE ALL ON FUNCTION public.get_booked_slot_availability_v2(date)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_booked_slot_availability_v2(date) TO authenticated;

CREATE OR REPLACE FUNCTION public.enforce_booking_staff_capacity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_required_staff INTEGER;
    v_current_staff BIGINT;
    v_old_is_capacity_booking BOOLEAN;
    v_is_capacity_booking BOOLEAN;
BEGIN
    IF TG_OP = 'INSERT' THEN
      PERFORM pg_advisory_xact_lock(73524, hashtext(COALESCE(NEW.booking_date::TEXT, '')));
    ELSE
      IF OLD.booking_date IS NOT DISTINCT FROM NEW.booking_date THEN
        PERFORM pg_advisory_xact_lock(73524, hashtext(COALESCE(NEW.booking_date::TEXT, '')));
      ELSIF COALESCE(OLD.booking_date, '-infinity'::DATE)
        < COALESCE(NEW.booking_date, '-infinity'::DATE) THEN
        PERFORM pg_advisory_xact_lock(73524, hashtext(COALESCE(OLD.booking_date::TEXT, '')));
        PERFORM pg_advisory_xact_lock(73524, hashtext(COALESCE(NEW.booking_date::TEXT, '')));
      ELSE
        PERFORM pg_advisory_xact_lock(73524, hashtext(COALESCE(NEW.booking_date::TEXT, '')));
        PERFORM pg_advisory_xact_lock(73524, hashtext(COALESCE(OLD.booking_date::TEXT, '')));
      END IF;
    END IF;

    IF TG_OP = 'UPDATE' THEN
      v_old_is_capacity_booking := COALESCE(
        (
          OLD.booking_status = 'Dikonfirmasi'
          OR (
            OLD.booking_status = 'Menunggu'
            AND (
              OLD.payment_deadline IS NULL
              OR OLD.payment_deadline > now()
              OR OLD.payment_status = 'Lunas'
            )
          )
        )
        AND (
          COALESCE(OLD.location_type, '') <> 'Outdoor'
          OR (
            OLD.schedule_status IS DISTINCT FROM 'pending'
            AND OLD.schedule_status IS DISTINCT FROM 'rejected'
          )
        ),
        FALSE
      );
    END IF;

    v_is_capacity_booking := COALESCE(
      (
        NEW.booking_status = 'Dikonfirmasi'
        OR (
          NEW.booking_status = 'Menunggu'
          AND (
            NEW.payment_deadline IS NULL
            OR NEW.payment_deadline > now()
            OR NEW.payment_status = 'Lunas'
          )
        )
      )
      AND (
        COALESCE(NEW.location_type, '') <> 'Outdoor'
        OR (
          NEW.schedule_status IS DISTINCT FROM 'pending'
          AND NEW.schedule_status IS DISTINCT FROM 'rejected'
        )
      ),
      FALSE
    );

    IF TG_OP = 'UPDATE'
      AND OLD.booking_date IS NOT DISTINCT FROM NEW.booking_date
      AND OLD.service_type IS NOT DISTINCT FROM NEW.service_type
      AND OLD.package_id IS NOT DISTINCT FROM NEW.package_id
      AND OLD.location_type IS NOT DISTINCT FROM NEW.location_type
      AND v_old_is_capacity_booking IS NOT DISTINCT FROM v_is_capacity_booking
    THEN
      RETURN NEW;
    END IF;

    IF NOT v_is_capacity_booking THEN
      RETURN NEW;
    END IF;

    SELECT required_staff
    INTO v_required_staff
    FROM public.service_staff_requirements
    WHERE service_type = NEW.service_type
      AND package_id = NEW.package_id;

    IF NEW.service_type IS NULL OR v_required_staff IS NULL THEN
      RAISE EXCEPTION 'Kebutuhan staf booking tidak diketahui; kapasitas perlu ditinjau manual'
        USING ERRCODE = 'P0001';
    END IF;

    SELECT COALESCE(SUM(
      CASE
        WHEN b.service_type IS NULL OR ssr.required_staff IS NULL THEN 6
        ELSE ssr.required_staff
      END
    ), 0)
    INTO v_current_staff
    FROM public.bookings b
    LEFT JOIN public.service_staff_requirements ssr
      ON ssr.service_type = b.service_type
     AND ssr.package_id = b.package_id
    WHERE b.booking_date = NEW.booking_date
      AND b.id IS DISTINCT FROM NEW.id
      AND (
        b.booking_status = 'Dikonfirmasi'
        OR (
          b.booking_status = 'Menunggu'
          AND (
            b.payment_deadline IS NULL
            OR b.payment_deadline > now()
            OR b.payment_status = 'Lunas'
          )
        )
      )
      AND (
        COALESCE(b.location_type, '') <> 'Outdoor'
        OR (
          b.schedule_status IS DISTINCT FROM 'pending'
          AND b.schedule_status IS DISTINCT FROM 'rejected'
        )
      );

    IF v_current_staff + v_required_staff > 6 THEN
      RAISE EXCEPTION 'Kapasitas staf pada tanggal ini sudah penuh'
        USING ERRCODE = 'P0001';
    END IF;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_booking_staff_capacity()
  FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
  v_trigger_function REGPROCEDURE;
  v_trigger_enabled "char";
  v_trigger_definition TEXT;
  v_normalized_trigger TEXT;
BEGIN
  SELECT tgfoid::regprocedure, tgenabled, lower(pg_get_triggerdef(oid))
  INTO v_trigger_function, v_trigger_enabled, v_trigger_definition
  FROM pg_trigger
  WHERE tgrelid = 'public.bookings'::regclass
    AND tgname = 'trg_enforce_booking_staff_capacity'
    AND NOT tgisinternal;

  IF NOT FOUND THEN
    EXECUTE $trigger$
      CREATE TRIGGER trg_enforce_booking_staff_capacity
        BEFORE INSERT OR UPDATE OF
          booking_date,
          service_type,
          package_id,
          location_type,
          booking_status,
          payment_status,
          payment_deadline,
          schedule_status
        ON public.bookings
        FOR EACH ROW
        EXECUTE FUNCTION public.enforce_booking_staff_capacity()
    $trigger$;
  ELSE
    v_normalized_trigger := regexp_replace(
      v_trigger_definition,
      '[[:space:]"]',
      '',
      'g'
    );

    IF v_trigger_function IS DISTINCT FROM
        'public.enforce_booking_staff_capacity()'::regprocedure
      OR v_trigger_enabled NOT IN ('O', 'A')
      OR position(
        'beforeinsertorupdateofbooking_date,service_type,package_id,location_type,booking_status,payment_status,payment_deadline,schedule_statusonpublic.bookingsforeachrowexecutefunctionpublic.enforce_booking_staff_capacity()'
        IN v_normalized_trigger
      ) = 0
    THEN
      RAISE EXCEPTION 'Existing capacity trigger is incompatible or disabled';
    END IF;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.review_outdoor_booking_schedule(
  p_booking_id UUID,
  p_approved BOOLEAN,
  p_note TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking public.bookings%ROWTYPE;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin_transaksi', 'super_admin')
  ) THEN
    RAISE EXCEPTION 'Akses admin diperlukan';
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

REVOKE ALL ON FUNCTION public.review_outdoor_booking_schedule(UUID, BOOLEAN, TEXT)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.review_outdoor_booking_schedule(UUID, BOOLEAN, TEXT) TO authenticated;

COMMIT;
