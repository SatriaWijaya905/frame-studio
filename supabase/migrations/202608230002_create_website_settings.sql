-- Create website_settings table
create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  is_singleton boolean not null default true,
  studio_name text not null default 'Frame Studio',
  studio_desc text default 'Frame Studio adalah studio fotografi profesional yang menyediakan layanan foto wisuda, prewedding, keluarga, produk, dan berbagai momen spesial dengan kualitas terbaik.',
  studio_address text default '',
  studio_city text default 'Malang',
  studio_province text default 'Jawa Timur',
  studio_country text default 'Indonesia',
  contact_wa text default '+62 895 0559 1122',
  contact_phone text default '',
  contact_email text default 'hello@framestudio.com',
  contact_instagram text default '',
  maps_url text default 'https://www.google.com/maps?q=Malang%2C%20Jawa%20Timur%2C%20Indonesia',
  operating_hours jsonb default '[
    {"label": "Senin", "open": "08:00", "close": "20:00", "isOpen": true},
    {"label": "Selasa", "open": "08:00", "close": "20:00", "isOpen": true},
    {"label": "Rabu", "open": "08:00", "close": "20:00", "isOpen": true},
    {"label": "Kamis", "open": "08:00", "close": "20:00", "isOpen": true},
    {"label": "Jumat", "open": "08:00", "close": "20:00", "isOpen": true},
    {"label": "Sabtu", "open": "08:00", "close": "20:00", "isOpen": true},
    {"label": "Minggu", "open": "09:00", "close": "20:00", "isOpen": true}
  ]'::jsonb,
  logo_url text,
  favicon_url text,
  footer_copyright text default '© 2026 Frame Studio. All Rights Reserved.',
  footer_desc text default 'Frame Studio adalah studio fotografi profesional yang menyediakan layanan foto wisuda, prewedding, keluarga, produk, dan berbagai momen spesial dengan kualitas terbaik.',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint website_settings_singleton_chk check (is_singleton = true),
  constraint website_settings_singleton_uni unique (is_singleton)
);

-- Enable RLS
alter table public.website_settings enable row level security;

-- Drop policies if exist
drop policy if exists "Anyone can read website settings" on public.website_settings;
drop policy if exists "Admins can manage website settings" on public.website_settings;

-- Create policy for Select (anyone: public and authenticated)
create policy "Anyone can read website settings"
  on public.website_settings
  for select
  to anon, authenticated
  using (true);

-- Create policy for All operations (admin only)
create policy "Admins can manage website settings"
  on public.website_settings
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('admin_transaksi', 'super_admin')
    )
  );

-- Seed initial row
insert into public.website_settings (is_singleton)
values (true)
on conflict (is_singleton) do nothing;

-- Grant permissions
grant select on public.website_settings to anon, authenticated;
grant insert, update, delete on public.website_settings to authenticated;
