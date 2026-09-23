-- ============================================================
-- Migration: Staff Availability Foundation (Requirement 1)
-- File: 202609220001_staff_availability_foundation.sql
-- Tanggal: 2026-09-22
--
-- PENTING & NON-DESTRUKTIF:
-- - TIDAK mengubah kolom atau data tabel existing (packages, bookings, profiles, dll.)
-- - TIDAK menghapus data, policy, atau konfigurasi existing.
-- - Membangun 5 tabel fondasi baru yang dibutuhkan untuk availability berbasis staff:
--   1. staff
--   2. staff_schedules
--   3. staff_leaves
--   4. booking_staff_assignments
--   5. service_staff_requirements
-- ============================================================

-- Dedicated helper function for staff availability schema updated_at
CREATE OR REPLACE FUNCTION public.set_staff_availability_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. TABEL: staff
-- ============================================================
CREATE TABLE IF NOT EXISTS public.staff (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL,
  role        TEXT        NOT NULL,
  is_active   BOOLEAN     NOT NULL DEFAULT true,
  notes       TEXT        NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger updated_at staff
DROP TRIGGER IF EXISTS trg_staff_updated_at ON public.staff;
CREATE TRIGGER trg_staff_updated_at
  BEFORE UPDATE ON public.staff
  FOR EACH ROW
  EXECUTE FUNCTION public.set_staff_availability_updated_at();

-- ============================================================
-- 2. TABEL: staff_schedules
-- ============================================================
CREATE TABLE IF NOT EXISTS public.staff_schedules (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id    UUID        NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  day_of_week INTEGER     NOT NULL,
  start_time  TIME        NOT NULL,
  end_time    TIME        NOT NULL,
  is_active   BOOLEAN     NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT staff_schedules_day_of_week_range_check
    CHECK (day_of_week BETWEEN 0 AND 6),
  CONSTRAINT staff_schedules_end_after_start_check
    CHECK (end_time > start_time),
  CONSTRAINT staff_schedules_staff_day_unique
    UNIQUE (staff_id, day_of_week)
);

-- ============================================================
-- 3. TABEL: staff_leaves
-- ============================================================
CREATE TABLE IF NOT EXISTS public.staff_leaves (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id    UUID        NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  leave_date  DATE        NOT NULL,
  reason      TEXT        NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT staff_leaves_staff_date_unique
    UNIQUE (staff_id, leave_date)
);

-- ============================================================
-- 4. TABEL: booking_staff_assignments
-- ============================================================
CREATE TABLE IF NOT EXISTS public.booking_staff_assignments (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id  UUID        NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  staff_id    UUID        NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT booking_staff_assignments_booking_staff_unique
    UNIQUE (booking_id, staff_id)
);

-- ============================================================
-- 5. TABEL: service_staff_requirements
-- ============================================================
CREATE TABLE IF NOT EXISTS public.service_staff_requirements (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type    TEXT        NOT NULL,
  package_id      UUID        NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  required_staff  INTEGER     NOT NULL DEFAULT 1,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT service_staff_requirements_staff_min
    CHECK (required_staff >= 1),
  CONSTRAINT service_staff_requirements_service_package_unique
    UNIQUE (service_type, package_id),
  CONSTRAINT service_staff_requirements_service_type_check
    CHECK (service_type IN (
      'wisuda',
      'prewedding',
      'wedding',
      'keluarga',
      'personal-branding',
      'produk-umkm',
      'korporat',
      'event'
    ))
);

-- Trigger updated_at service_staff_requirements
DROP TRIGGER IF EXISTS trg_service_staff_requirements_updated_at ON public.service_staff_requirements;
CREATE TRIGGER trg_service_staff_requirements_updated_at
  BEFORE UPDATE ON public.service_staff_requirements
  FOR EACH ROW
  EXECUTE FUNCTION public.set_staff_availability_updated_at();

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_staff_is_active
  ON public.staff (is_active);

CREATE INDEX IF NOT EXISTS idx_staff_schedules_staff_id
  ON public.staff_schedules (staff_id);

CREATE INDEX IF NOT EXISTS idx_staff_schedules_lookup
  ON public.staff_schedules (staff_id, day_of_week)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_staff_leaves_staff_id
  ON public.staff_leaves (staff_id);

CREATE INDEX IF NOT EXISTS idx_staff_leaves_lookup
  ON public.staff_leaves (staff_id, leave_date);

CREATE INDEX IF NOT EXISTS idx_booking_staff_assignments_booking_id
  ON public.booking_staff_assignments (booking_id);

CREATE INDEX IF NOT EXISTS idx_booking_staff_assignments_staff_id
  ON public.booking_staff_assignments (staff_id);

CREATE INDEX IF NOT EXISTS idx_service_staff_req_service_type
  ON public.service_staff_requirements (service_type);

CREATE INDEX IF NOT EXISTS idx_service_staff_req_package_id
  ON public.service_staff_requirements (package_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Mengikuti pola RLS existing project Frame Studio:
-- Admin ('admin_transaksi', 'super_admin') memiliki akses penuh.
-- Customer / Anon memiliki akses baca hanya untuk service_staff_requirements.
-- ============================================================

ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_staff_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_staff_requirements ENABLE ROW LEVEL SECURITY;

-- Policy 1: staff (Admin only)
DROP POLICY IF EXISTS "Admins can manage staff" ON public.staff;
CREATE POLICY "Admins can manage staff"
  ON public.staff
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin_transaksi', 'super_admin')
    )
  );

-- Policy 2: staff_schedules (Admin only)
DROP POLICY IF EXISTS "Admins can manage staff schedules" ON public.staff_schedules;
CREATE POLICY "Admins can manage staff schedules"
  ON public.staff_schedules
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin_transaksi', 'super_admin')
    )
  );

-- Policy 3: staff_leaves (Admin only)
DROP POLICY IF EXISTS "Admins can manage staff leaves" ON public.staff_leaves;
CREATE POLICY "Admins can manage staff leaves"
  ON public.staff_leaves
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin_transaksi', 'super_admin')
    )
  );

-- Policy 4: booking_staff_assignments (Admin only)
DROP POLICY IF EXISTS "Admins can manage booking staff assignments" ON public.booking_staff_assignments;
CREATE POLICY "Admins can manage booking staff assignments"
  ON public.booking_staff_assignments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin_transaksi', 'super_admin')
    )
  );

-- Policy 5: service_staff_requirements
-- Read: Anon & Authenticated dapat membaca konfigurasi kebutuhan staff
DROP POLICY IF EXISTS "Anyone can read service staff requirements" ON public.service_staff_requirements;
CREATE POLICY "Anyone can read service staff requirements"
  ON public.service_staff_requirements
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Manage: Admin only
DROP POLICY IF EXISTS "Admins can manage service staff requirements" ON public.service_staff_requirements;
CREATE POLICY "Admins can manage service staff requirements"
  ON public.service_staff_requirements
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin_transaksi', 'super_admin')
    )
  );

-- Grants
GRANT SELECT ON public.service_staff_requirements TO anon, authenticated;
GRANT ALL ON public.service_staff_requirements TO authenticated;
GRANT ALL ON public.staff TO authenticated;
GRANT ALL ON public.staff_schedules TO authenticated;
GRANT ALL ON public.staff_leaves TO authenticated;
GRANT ALL ON public.booking_staff_assignments TO authenticated;

-- ============================================================
-- SEED DATA 1: Staff Operasional (6 Staff Awal)
-- Idempotent: hanya insert jika staff dengan nama bersangkutan belum ada
-- ============================================================
INSERT INTO public.staff (name, role, is_active, notes)
SELECT d.name, d.role, d.is_active, d.notes
FROM (
  VALUES
    ('Staff 1', 'Lead Photographer', true, 'Staff Operasional Utama Fotografi'),
    ('Staff 2', 'Photographer', true, 'Staff Fotografer'),
    ('Staff 3', 'Photographer', true, 'Staff Fotografer'),
    ('Staff 4', 'Assistant Photographer', true, 'Asisten Fotografer'),
    ('Staff 5', 'Videographer', true, 'Staff Videografer'),
    ('Staff 6', 'Assistant/Videographer', true, 'Asisten & Videografer')
) AS d(name, role, is_active, notes)
WHERE NOT EXISTS (
  SELECT 1 FROM public.staff s WHERE s.name = d.name
);

-- ============================================================
-- SEED DATA 2: Jadwal Staff Awal (Senin–Sabtu, 08:00–17:00)
-- 0=Minggu (libur/tidak ada jadwal), 1=Senin, ..., 6=Sabtu
-- ============================================================
INSERT INTO public.staff_schedules (staff_id, day_of_week, start_time, end_time, is_active)
SELECT s.id, d.day_of_week, '08:00'::TIME, '17:00'::TIME, true
FROM public.staff s
CROSS JOIN (
  VALUES (1), (2), (3), (4), (5), (6)
) AS d(day_of_week)
WHERE s.name IN ('Staff 1', 'Staff 2', 'Staff 3', 'Staff 4', 'Staff 5', 'Staff 6')
ON CONFLICT (staff_id, day_of_week) DO NOTHING;

-- ============================================================
-- SEED DATA 3: Service Staff Requirements Awal
-- Menghubungkan 8 service type resmi ke 3 package yang ada (Basic, Premium, Exclusive)
-- Total kombinasi: 8 layanan x 3 paket = 24 baris konfigurasi
--
-- Nilai dasar required_staff:
-- wisuda = 2
-- prewedding = 2
-- wedding = 3
-- keluarga = 2
-- personal-branding = 1
-- produk-umkm = 1
-- korporat = 2
-- event = 3
-- ============================================================
INSERT INTO public.service_staff_requirements (service_type, package_id, required_staff)
SELECT r.service_type, p.id, r.required_staff
FROM (
  VALUES
    ('wisuda', 2),
    ('prewedding', 2),
    ('wedding', 3),
    ('keluarga', 2),
    ('personal-branding', 1),
    ('produk-umkm', 1),
    ('korporat', 2),
    ('event', 3)
) AS r(service_type, required_staff)
CROSS JOIN public.packages p
WHERE p.title IN ('Basic', 'Premium', 'Exclusive')
ON CONFLICT (service_type, package_id)
DO UPDATE SET
  required_staff = EXCLUDED.required_staff,
  updated_at = now();
