BEGIN;

SET LOCAL lock_timeout = '5s';

-- Serialize this catalog change with booking writes and package/requirement edits.
LOCK TABLE public.bookings IN SHARE ROW EXCLUSIVE MODE;
LOCK TABLE public.packages IN SHARE ROW EXCLUSIVE MODE;
LOCK TABLE public.service_staff_requirements IN SHARE ROW EXCLUSIVE MODE;

CREATE TEMP TABLE package_catalog_expected (
  id UUID PRIMARY KEY,
  service_type TEXT NOT NULL,
  tier TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  price BIGINT NOT NULL,
  duration TEXT NOT NULL,
  max_photos INTEGER NOT NULL,
  features JSONB NOT NULL,
  required_staff INTEGER NOT NULL,
  display_order INTEGER NOT NULL,
  UNIQUE (service_type, tier)
) ON COMMIT DROP;

INSERT INTO package_catalog_expected (
  id, service_type, tier, slug, description, price, duration,
  max_photos, features, required_staff, display_order
) VALUES
  (
    'd36e3a3f-c2aa-4e51-a3f9-23ebfee5ee7d', 'wedding', 'Basic', 'wedding-basic',
    'Paket dokumentasi pernikahan untuk akad atau pemberkatan dan sebagian resepsi.',
    3500000, '4 jam', 100,
    '["1 fotografer dan tim pendukung", "100 foto hasil editing", "10 foto cetak ukuran 4R", "File digital resolusi tinggi"]'::jsonb,
    3, 1
  ),
  (
    'f670d799-2650-41a5-b55b-98a6bfe575d4', 'wedding', 'Premium', 'wedding-premium',
    'Paket dokumentasi pernikahan lengkap untuk akad dan resepsi.',
    6500000, '8 jam', 250,
    '["2 fotografer dan tim pendukung", "250 foto hasil editing", "Video highlight 2-3 menit", "20 foto cetak", "Album foto standar", "File digital resolusi tinggi"]'::jsonb,
    3, 2
  ),
  (
    'ebf36bb6-4832-4df5-9e14-6f1f1a734ab3', 'wedding', 'Exclusive', 'wedding-exclusive',
    'Paket dokumentasi pernikahan eksklusif dari persiapan hingga resepsi.',
    10500000, '12 jam', 400,
    '["2 fotografer dan tim pendukung", "400 foto hasil editing", "Video highlight 4-5 menit", "Album foto premium", "30 foto cetak", "Dokumentasi detail dan candid", "File digital resolusi tinggi"]'::jsonb,
    3, 3
  ),
  (
    '1434b3c1-8b54-4311-bfe9-81232d03e99f', 'event', 'Basic', 'event-basic',
    'Dokumentasi fotografi untuk acara sederhana dan kegiatan komunitas.',
    1500000, '2 jam', 75,
    '["1 fotografer dan tim pendukung", "75 foto hasil editing", "File digital resolusi tinggi"]'::jsonb,
    3, 1
  ),
  (
    'b82103a0-77f6-458d-aa40-a88c308069c2', 'event', 'Premium', 'event-premium',
    'Dokumentasi acara dengan cakupan foto dan video highlight.',
    2750000, '4 jam', 150,
    '["2 fotografer dan tim pendukung", "150 foto hasil editing", "Video highlight 1-2 menit", "10 foto cetak ukuran 4R"]'::jsonb,
    3, 2
  ),
  (
    '66eddb00-df85-42e4-9914-6ea32fb53efd', 'event', 'Exclusive', 'event-exclusive',
    'Dokumentasi acara seharian dengan foto, video, dan album dokumentasi.',
    4500000, '8 jam', 300,
    '["2 fotografer dan tim pendukung", "300 foto hasil editing", "Video highlight 3-4 menit", "20 foto cetak", "Album dokumentasi acara"]'::jsonb,
    3, 3
  ),
  (
    '3837e42f-bebe-4316-bb1a-5aaf7737a9b8', 'prewedding', 'Basic', 'prewedding-basic',
    'Sesi foto pasangan dengan pilihan lokasi outdoor atau studio.',
    1800000, '2 jam', 30,
    '["1 fotografer dan tim pendukung", "30 foto hasil editing", "5 foto cetak ukuran 4R", "File digital resolusi tinggi"]'::jsonb,
    2, 1
  ),
  (
    '449a005f-2288-4f93-aaee-d9e59ae39d4d', 'prewedding', 'Premium', 'prewedding-premium',
    'Sesi foto prewedding dengan dua konsep outdoor dan layanan makeup.',
    3500000, '4 jam', 60,
    '["2 fotografer dan tim pendukung", "60 foto hasil editing", "2 konsep outdoor", "Makeup artist", "Video cinematic singkat", "10 foto cetak", "Album standar"]'::jsonb,
    2, 2
  ),
  (
    '16d1d211-409b-4a2b-a2b1-a104ad0276dd', 'prewedding', 'Exclusive', 'prewedding-exclusive',
    'Sesi foto prewedding eksklusif dengan tiga konsep dan dokumentasi cinematic.',
    5500000, '6 jam', 100,
    '["2 fotografer dan tim pendukung", "100 foto hasil editing", "3 konsep outdoor", "Makeup artist", "Video cinematic 2-3 menit", "Album premium", "20 foto cetak"]'::jsonb,
    2, 3
  ),
  (
    '6ef0bca1-4103-406b-ae91-f64dcf1e1070', 'wisuda', 'Basic', 'wisuda-basic',
    'Sesi foto wisuda individu dengan hasil foto pilihan untuk kenang-kenangan.',
    350000, '30 menit', 10,
    '["1 fotografer dan tim pendukung", "10 foto hasil editing", "2 foto cetak ukuran 4R", "File digital"]'::jsonb,
    2, 1
  ),
  (
    '8c3feb3d-25a9-44e7-b494-c1ee0afb31de', 'wisuda', 'Premium', 'wisuda-premium',
    'Sesi foto wisuda individu dan keluarga dengan album mini.',
    650000, '1 jam', 25,
    '["1 fotografer dan tim pendukung", "25 foto hasil editing", "5 foto cetak", "1 mini album", "File digital resolusi tinggi"]'::jsonb,
    2, 2
  ),
  (
    '7181abd0-ba53-4402-b303-e5c3a02c7741', 'wisuda', 'Exclusive', 'wisuda-exclusive',
    'Sesi foto wisuda individu, keluarga, dan teman dengan fasilitas lebih lengkap.',
    1100000, '2 jam', 50,
    '["1 fotografer dan tim pendukung", "50 foto hasil editing", "Makeup artist", "10 foto cetak", "Album foto premium", "Video dokumentasi singkat"]'::jsonb,
    2, 3
  ),
  (
    '882a410e-dd74-4559-9139-79e0b7e3e9b5', 'keluarga', 'Basic', 'keluarga-basic',
    'Sesi foto keluarga sederhana untuk maksimal 5 orang.',
    600000, '1 jam', 15,
    '["1 fotografer dan tim pendukung", "Maksimal 5 orang", "15 foto hasil editing", "3 foto cetak", "File digital"]'::jsonb,
    2, 1
  ),
  (
    '3f47b192-3816-48d0-b483-4b98c66708d5', 'keluarga', 'Premium', 'keluarga-premium',
    'Sesi foto keluarga hingga 8 orang dengan pilihan konsep outdoor atau studio.',
    1200000, '2 jam', 30,
    '["1 fotografer dan tim pendukung", "Maksimal 8 orang", "30 foto hasil editing", "10 foto cetak", "Album foto standar", "1 konsep outdoor atau studio"]'::jsonb,
    2, 2
  ),
  (
    '6c5242b9-acef-464f-86ab-fcd9ee28a7eb', 'keluarga', 'Exclusive', 'keluarga-exclusive',
    'Sesi foto keluarga eksklusif hingga 12 orang dengan album premium dan video highlight.',
    2000000, '3 jam', 50,
    '["1 fotografer dan tim pendukung", "Maksimal 12 orang", "50 foto hasil editing", "Makeup artist untuk 1 orang", "15 foto cetak", "Album premium", "Video family highlight singkat"]'::jsonb,
    2, 3
  ),
  (
    '76dc8ba0-dd71-4b94-99ef-bcc358ca1c25', 'korporat', 'Basic', 'korporat-basic',
    'Dokumentasi profil tim atau kegiatan perusahaan untuk maksimal 10 orang.',
    1500000, '2 jam', 30,
    '["1 fotografer dan tim pendukung", "Maksimal 10 orang", "30 foto hasil editing", "File digital resolusi tinggi"]'::jsonb,
    2, 1
  ),
  (
    '5fd7f899-6b1a-47de-9fa1-787282ce6b06', 'korporat', 'Premium', 'korporat-premium',
    'Dokumentasi profil karyawan dan lingkungan kantor untuk maksimal 20 orang.',
    3000000, '4 jam', 60,
    '["2 fotografer dan tim pendukung", "Maksimal 20 orang", "60 foto hasil editing", "Video profil singkat", "10 foto cetak"]'::jsonb,
    2, 2
  ),
  (
    '0ec6165c-16fb-4ed0-8077-d654128a9810', 'korporat', 'Exclusive', 'korporat-exclusive',
    'Dokumentasi perusahaan dan executive portrait untuk maksimal 30 orang.',
    5000000, '8 jam', 100,
    '["2 fotografer dan tim pendukung", "Maksimal 30 orang", "100 foto hasil editing", "Video company highlight", "Makeup artist untuk 1 orang", "Album dokumentasi", "20 foto cetak"]'::jsonb,
    2, 3
  ),
  (
    'db8928b4-e7b5-4fd1-9465-6f7b1816d320', 'personal-branding', 'Basic', 'personal-branding-basic',
    'Sesi foto personal branding individu untuk kebutuhan profil profesional dan media sosial.',
    500000, '1 jam', 10,
    '["1 fotografer dan tim pendukung", "10 foto hasil editing", "2 foto cetak", "File digital"]'::jsonb,
    1, 1
  ),
  (
    'c97f5344-ec43-44b1-90db-a62d73333930', 'personal-branding', 'Premium', 'personal-branding-premium',
    'Sesi foto personal branding dengan dua konsep dan layanan makeup artist.',
    1000000, '2 jam', 25,
    '["1 fotografer dan tim pendukung", "25 foto hasil editing", "2 konsep foto", "Makeup artist", "5 foto cetak", "File digital resolusi tinggi"]'::jsonb,
    1, 2
  ),
  (
    '441a43b3-298b-4f54-a9bd-7fb7fd4d40f0', 'personal-branding', 'Exclusive', 'personal-branding-exclusive',
    'Sesi personal branding eksklusif dengan tiga konsep dan video singkat.',
    1800000, '3 jam', 40,
    '["1 fotografer dan tim pendukung", "40 foto hasil editing", "3 konsep dan variasi outfit", "Makeup artist", "Video personal branding singkat", "10 foto cetak", "Album mini"]'::jsonb,
    1, 3
  ),
  (
    'eaa51986-d315-42d4-9cf3-ff94fb9b7296', 'produk-umkm', 'Basic', 'produk-umkm-basic',
    'Fotografi produk sederhana untuk maksimal 3 jenis produk.',
    500000, '1 jam', 10,
    '["1 fotografer dan tim pendukung", "Maksimal 3 jenis produk", "10 foto hasil editing", "Background sederhana", "File digital untuk katalog dan media sosial"]'::jsonb,
    1, 1
  ),
  (
    '74d4d6f5-ce08-45bb-b7ec-d8c53bd47ad0', 'produk-umkm', 'Premium', 'produk-umkm-premium',
    'Fotografi produk untuk maksimal 5 jenis produk dengan penataan dan video singkat.',
    1200000, '2 jam', 25,
    '["1 fotografer dan tim pendukung", "Maksimal 5 jenis produk", "25 foto hasil editing", "Penataan produk dan properti sederhana", "1 video produk singkat", "File digital resolusi tinggi"]'::jsonb,
    1, 2
  ),
  (
    '9bc603f8-4ffd-47b1-806a-1b931dd24fcd', 'produk-umkm', 'Exclusive', 'produk-umkm-exclusive',
    'Produksi konten foto dan video produk untuk maksimal 10 jenis produk.',
    2500000, '4 jam', 50,
    '["1 fotografer dan tim pendukung", "Maksimal 10 jenis produk", "50 foto hasil editing", "Konsep styling produk", "Video promosi 30-60 detik", "10 foto cetak", "File digital resolusi tinggi"]'::jsonb,
    1, 3
  );

CREATE TEMP TABLE legacy_package_snapshot ON COMMIT DROP AS
SELECT
  id, title, slug, description, price, duration, max_photos, thumbnail,
  category, created_at, features, badge, is_featured, display_order, is_active
FROM public.packages
WHERE id IN (
  'cbc723ce-4d2c-4d14-b014-9b0169669d5f'::uuid,
  '601b8268-bee4-4c1a-afc5-4ff857eac92e'::uuid,
  'd45f7942-ec12-460d-b03f-65f0c1700ca5'::uuid
);

CREATE TEMP TABLE legacy_requirement_snapshot ON COMMIT DROP AS
SELECT id, service_type, package_id, required_staff, created_at, updated_at
FROM public.service_staff_requirements
WHERE package_id IN (
  'cbc723ce-4d2c-4d14-b014-9b0169669d5f'::uuid,
  '601b8268-bee4-4c1a-afc5-4ff857eac92e'::uuid,
  'd45f7942-ec12-460d-b03f-65f0c1700ca5'::uuid
);

CREATE TEMP TABLE legacy_booking_snapshot ON COMMIT DROP AS
SELECT id, package_id, total_price, dp_percentage, dp_amount, remaining_amount
FROM public.bookings
WHERE package_id IN (
  'cbc723ce-4d2c-4d14-b014-9b0169669d5f'::uuid,
  '601b8268-bee4-4c1a-afc5-4ff857eac92e'::uuid,
  'd45f7942-ec12-460d-b03f-65f0c1700ca5'::uuid
);

DO $$
DECLARE
  v_count BIGINT;
BEGIN
  IF (SELECT COUNT(*) FROM package_catalog_expected) <> 24 THEN
    RAISE EXCEPTION 'Catalog input must contain exactly 24 packages.';
  END IF;

  IF EXISTS (
    SELECT service_type
    FROM package_catalog_expected
    GROUP BY service_type
    HAVING COUNT(*) <> 3
  ) OR (SELECT COUNT(DISTINCT service_type) FROM package_catalog_expected) <> 8 THEN
    RAISE EXCEPTION 'Catalog input must contain exactly three tiers for each of eight services.';
  END IF;

  SELECT COUNT(*)
  INTO v_count
  FROM package_catalog_expected expected
  JOIN public.packages p ON p.id = expected.id;
  IF v_count NOT IN (0, 24) THEN
    RAISE EXCEPTION 'Found a partial set of catalog package IDs; refusing to continue.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM package_catalog_expected expected
    JOIN public.packages p
      ON p.slug = expected.slug
     AND p.id <> expected.id
  ) THEN
    RAISE EXCEPTION 'A globally unique catalog slug is already assigned to a different package ID.';
  END IF;

  IF (SELECT COUNT(*) FROM legacy_package_snapshot) <> 3 THEN
    RAISE EXCEPTION 'Expected all three legacy package IDs to exist; no catalog changes were applied.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM legacy_package_snapshot
    WHERE is_active IS DISTINCT FROM (v_count = 0)
  ) THEN
    RAISE EXCEPTION 'Legacy package activation state does not match the first-run or completed-migration state.';
  END IF;

  IF (SELECT COUNT(*) FROM legacy_requirement_snapshot) <> 24 THEN
    RAISE EXCEPTION 'Expected all 24 legacy service/package requirements to exist; no catalog changes were applied.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM (
      VALUES
        ('wedding', 3),
        ('event', 3),
        ('prewedding', 2),
        ('wisuda', 2),
        ('keluarga', 2),
        ('korporat', 2),
        ('personal-branding', 1),
        ('produk-umkm', 1)
    ) AS services(service_type, required_staff)
    CROSS JOIN (
      VALUES
        ('cbc723ce-4d2c-4d14-b014-9b0169669d5f'::uuid),
        ('601b8268-bee4-4c1a-afc5-4ff857eac92e'::uuid),
        ('d45f7942-ec12-460d-b03f-65f0c1700ca5'::uuid)
    ) AS legacy(package_id)
    LEFT JOIN public.service_staff_requirements ssr
      ON ssr.service_type = services.service_type
     AND ssr.package_id = legacy.package_id
    WHERE ssr.id IS NULL
       OR ssr.required_staff IS DISTINCT FROM services.required_staff
  ) THEN
    RAISE EXCEPTION 'Legacy package requirements do not match the confirmed 24 service links and staff counts.';
  END IF;

  SELECT COUNT(*) INTO v_count FROM legacy_booking_snapshot;
  IF v_count <> 10 THEN
    RAISE EXCEPTION 'Expected exactly 10 legacy bookings; found %.', v_count;
  END IF;
END;
$$;

INSERT INTO public.packages (
  id, title, slug, description, price, duration, max_photos, features,
  badge, is_featured, thumbnail, category, is_active, display_order, updated_at
)
SELECT
  id,
  tier,
  slug,
  description,
  price,
  duration,
  max_photos,
  features,
  CASE WHEN tier = 'Premium' THEN 'MOST POPULAR' ELSE NULL END,
  tier = 'Premium',
  NULL,
  service_type,
  TRUE,
  display_order,
  now()
FROM package_catalog_expected
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM package_catalog_expected expected
    LEFT JOIN public.packages p
      ON p.id = expected.id
    WHERE p.id IS NULL
       OR p.title IS DISTINCT FROM expected.tier
       OR p.slug IS DISTINCT FROM expected.slug
       OR p.description IS DISTINCT FROM expected.description
       OR p.price IS DISTINCT FROM expected.price
       OR p.duration IS DISTINCT FROM expected.duration
       OR p.max_photos IS DISTINCT FROM expected.max_photos
       OR p.features IS DISTINCT FROM expected.features
       OR p.category IS DISTINCT FROM expected.service_type
       OR p.badge IS DISTINCT FROM (
          CASE WHEN expected.tier = 'Premium' THEN 'MOST POPULAR' ELSE NULL END
       )
       OR p.is_featured IS DISTINCT FROM (expected.tier = 'Premium')
       OR p.thumbnail IS NOT NULL
       OR p.display_order IS DISTINCT FROM expected.display_order
       OR p.is_active IS DISTINCT FROM TRUE
  ) THEN
    RAISE EXCEPTION 'A catalog package row differs from its expected values; refusing to continue.';
  END IF;
END;
$$;

INSERT INTO public.service_staff_requirements (
  service_type, package_id, required_staff
)
SELECT service_type, id, required_staff
FROM package_catalog_expected
ON CONFLICT (service_type, package_id) DO NOTHING;

DO $$
DECLARE
  v_count BIGINT;
BEGIN
  SELECT COUNT(*)
  INTO v_count
  FROM package_catalog_expected expected
  JOIN public.packages p ON p.id = expected.id;

  IF v_count <> 24 THEN
    RAISE EXCEPTION 'Expected all 24 new package rows to exist; found %.', v_count;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM package_catalog_expected expected
    LEFT JOIN public.service_staff_requirements ssr
      ON ssr.service_type = expected.service_type
     AND ssr.package_id = expected.id
    WHERE ssr.id IS NULL
       OR ssr.required_staff IS DISTINCT FROM expected.required_staff
  ) THEN
    RAISE EXCEPTION 'A new package is missing its correct staff requirement.';
  END IF;

  IF (
    SELECT COUNT(*)
    FROM public.service_staff_requirements ssr
    JOIN package_catalog_expected expected
      ON expected.id = ssr.package_id
     AND expected.service_type = ssr.service_type
  ) <> 24 THEN
    RAISE EXCEPTION 'Expected exactly 24 new service/package requirement rows.';
  END IF;
END;
$$;

UPDATE public.packages
SET is_active = FALSE
WHERE id IN (
  'cbc723ce-4d2c-4d14-b014-9b0169669d5f'::uuid,
  '601b8268-bee4-4c1a-afc5-4ff857eac92e'::uuid,
  'd45f7942-ec12-460d-b03f-65f0c1700ca5'::uuid
)
AND is_active IS DISTINCT FROM FALSE;

DO $$
DECLARE
  v_count BIGINT;
BEGIN
  IF EXISTS (
    SELECT services.service_type
    FROM (
      VALUES
        ('wedding'),
        ('event'),
        ('prewedding'),
        ('wisuda'),
        ('keluarga'),
        ('korporat'),
        ('personal-branding'),
        ('produk-umkm')
    ) AS services(service_type)
    LEFT JOIN public.service_staff_requirements ssr
      ON ssr.service_type = services.service_type
    LEFT JOIN public.packages p
      ON p.id = ssr.package_id
     AND p.is_active IS TRUE
    GROUP BY services.service_type
    HAVING COUNT(DISTINCT p.id) <> 3
  ) THEN
    RAISE EXCEPTION 'Each service must have exactly three active packages.';
  END IF;

  IF (SELECT COUNT(*) FROM public.packages WHERE id IN (
    'cbc723ce-4d2c-4d14-b014-9b0169669d5f'::uuid,
    '601b8268-bee4-4c1a-afc5-4ff857eac92e'::uuid,
    'd45f7942-ec12-460d-b03f-65f0c1700ca5'::uuid
  )) <> 3
  OR EXISTS (
    SELECT 1
    FROM legacy_package_snapshot old
    LEFT JOIN public.packages p ON p.id = old.id
    WHERE p.id IS NULL
       OR p.title IS DISTINCT FROM old.title
       OR p.slug IS DISTINCT FROM old.slug
       OR p.description IS DISTINCT FROM old.description
       OR p.price IS DISTINCT FROM old.price
       OR p.duration IS DISTINCT FROM old.duration
       OR p.max_photos IS DISTINCT FROM old.max_photos
       OR p.thumbnail IS DISTINCT FROM old.thumbnail
       OR p.category IS DISTINCT FROM old.category
       OR p.created_at IS DISTINCT FROM old.created_at
       OR p.features IS DISTINCT FROM old.features
       OR p.badge IS DISTINCT FROM old.badge
       OR p.is_featured IS DISTINCT FROM old.is_featured
       OR p.display_order IS DISTINCT FROM old.display_order
       OR p.is_active IS DISTINCT FROM FALSE
  ) THEN
    RAISE EXCEPTION 'Legacy packages must remain present and unchanged except for being inactive.';
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.service_staff_requirements ssr
  WHERE ssr.package_id IN (
    'cbc723ce-4d2c-4d14-b014-9b0169669d5f'::uuid,
    '601b8268-bee4-4c1a-afc5-4ff857eac92e'::uuid,
    'd45f7942-ec12-460d-b03f-65f0c1700ca5'::uuid
  );
  IF v_count <> 24 OR EXISTS (
    SELECT 1
    FROM legacy_requirement_snapshot old
    LEFT JOIN public.service_staff_requirements current
      ON current.id = old.id
    WHERE current.id IS NULL
       OR current.service_type IS DISTINCT FROM old.service_type
       OR current.package_id IS DISTINCT FROM old.package_id
       OR current.required_staff IS DISTINCT FROM old.required_staff
       OR current.created_at IS DISTINCT FROM old.created_at
       OR current.updated_at IS DISTINCT FROM old.updated_at
  ) THEN
    RAISE EXCEPTION 'All 24 legacy service/package requirements must remain unchanged.';
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.bookings b
  WHERE b.package_id IN (
    'cbc723ce-4d2c-4d14-b014-9b0169669d5f'::uuid,
    '601b8268-bee4-4c1a-afc5-4ff857eac92e'::uuid,
    'd45f7942-ec12-460d-b03f-65f0c1700ca5'::uuid
  );
  IF v_count <> 10 OR EXISTS (
    SELECT 1
    FROM legacy_booking_snapshot old
    LEFT JOIN public.bookings current
      ON current.id = old.id
    WHERE current.id IS NULL
       OR current.package_id IS DISTINCT FROM old.package_id
       OR current.total_price IS DISTINCT FROM old.total_price
       OR current.dp_percentage IS DISTINCT FROM old.dp_percentage
       OR current.dp_amount IS DISTINCT FROM old.dp_amount
       OR current.remaining_amount IS DISTINCT FROM old.remaining_amount
  ) THEN
    RAISE EXCEPTION 'All 10 legacy bookings and their historical prices must remain unchanged.';
  END IF;
END;
$$;

COMMIT;
