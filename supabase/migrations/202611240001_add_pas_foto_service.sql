BEGIN;

ALTER TABLE public.service_staff_requirements
  DROP CONSTRAINT IF EXISTS service_staff_requirements_service_type_check;

ALTER TABLE public.service_staff_requirements
  ADD CONSTRAINT service_staff_requirements_service_type_check
  CHECK (service_type IN (
    'wisuda',
    'prewedding',
    'wedding',
    'keluarga',
    'personal-branding',
    'produk-umkm',
    'korporat',
    'event',
    'pas-foto'
  ));

INSERT INTO public.packages (
  id, title, slug, description, price, duration, max_photos, features,
  badge, is_featured, thumbnail, category, is_active, display_order, updated_at
) VALUES
  (
    '2e980830-82e9-4c7f-9f7d-8b22d4974ab1',
    'Pas Foto Digital',
    'pas-foto-digital',
    'Sesi pas foto digital profesional untuk satu orang.',
    45000,
    '20 menit',
    1,
    '["Sesi pemotretan satu orang", "Editing foto dan penyesuaian background", "Pilihan background merah, biru, atau putih", "File digital resolusi tinggi", "Pilihan ukuran 2x3, 3x4, dan 4x6"]'::jsonb,
    NULL,
    FALSE,
    '/images/pas-foto-placeholder.svg',
    'pas-foto',
    TRUE,
    1,
    now()
  ),
  (
    '4fa6b3a5-ff52-46db-94b6-9f579ed651e3',
    'Pas Foto Cetak',
    'pas-foto-cetak',
    'Sesi pas foto digital dan empat lembar hasil cetak untuk satu orang.',
    60000,
    '20 menit',
    1,
    '["Sesi pemotretan satu orang", "Editing foto", "Pilihan background merah, biru, atau putih", "Satu file digital", "Empat lembar hasil cetak", "Pilihan ukuran cetak 2x3, 3x4, atau 4x6"]'::jsonb,
    NULL,
    FALSE,
    '/images/pas-foto-placeholder.svg',
    'pas-foto',
    TRUE,
    2,
    now()
  ),
  (
    'b60e83e9-9422-4778-9d6f-6a1e2fa83e45',
    'Pas Foto Lengkap',
    'pas-foto-lengkap',
    'Sesi pas foto profesional dengan hasil digital resolusi tinggi dan delapan lembar cetak.',
    80000,
    '20 menit',
    1,
    '["Sesi pemotretan satu orang", "Editing foto profesional", "Pilihan background merah, biru, atau putih", "Satu file digital resolusi tinggi", "Delapan lembar hasil cetak", "Pilihan ukuran cetak 2x3, 3x4, dan 4x6"]'::jsonb,
    NULL,
    FALSE,
    '/images/pas-foto-placeholder.svg',
    'pas-foto',
    TRUE,
    3,
    now()
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  duration = EXCLUDED.duration,
  max_photos = EXCLUDED.max_photos,
  features = EXCLUDED.features,
  badge = EXCLUDED.badge,
  is_featured = EXCLUDED.is_featured,
  thumbnail = EXCLUDED.thumbnail, 
  category = EXCLUDED.category,
  is_active = EXCLUDED.is_active,
  display_order = EXCLUDED.display_order,
  updated_at = now();

INSERT INTO public.service_staff_requirements (service_type, package_id, required_staff)
VALUES
  ('pas-foto', '2e980830-82e9-4c7f-9f7d-8b22d4974ab1', 1),
  ('pas-foto', '4fa6b3a5-ff52-46db-94b6-9f579ed651e3', 1),
  ('pas-foto', 'b60e83e9-9422-4778-9d6f-6a1e2fa83e45', 1)
ON CONFLICT (service_type, package_id) DO UPDATE SET
  required_staff = EXCLUDED.required_staff,
  updated_at = now();

COMMIT;
