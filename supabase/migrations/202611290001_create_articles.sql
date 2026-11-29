-- ============================================================
-- Migration: Create articles table + storage bucket policy
-- Date: 2026-11-29
-- ============================================================

-- ─── 1. TABEL ARTICLES ───────────────────────────────────────────────────────

create table if not exists public.articles (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  title         text not null,
  excerpt       text not null default '',
  content       text not null default '',
  category      text not null default 'Umum',
  image_url     text,
  tags          text[] not null default '{}',
  status        text not null default 'draft'
                  check (status in ('draft', 'published')),
  is_featured   boolean not null default false,
  read_time     text not null default '5 Menit Baca',
  author_id     uuid references public.profiles(id) on delete set null,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Index cepat untuk lookup slug (halaman publik)
create index if not exists articles_slug_idx
  on public.articles (slug);

-- Index untuk filter status (halaman publik hanya 'published')
create index if not exists articles_status_idx
  on public.articles (status);

-- Index untuk artikel featured
create index if not exists articles_featured_idx
  on public.articles (is_featured)
  where is_featured = true;

-- Index untuk sorting terbaru
create index if not exists articles_published_at_idx
  on public.articles (published_at desc nulls last);

-- ─── 2. ROW LEVEL SECURITY ───────────────────────────────────────────────────

alter table public.articles enable row level security;

-- Drop policies lama (safe re-run)
drop policy if exists "Public can read published articles"  on public.articles;
drop policy if exists "Admins can manage articles"          on public.articles;

-- Siapapun (anon + authenticated) hanya bisa membaca artikel yang published
create policy "Public can read published articles"
  on public.articles
  for select
  to anon, authenticated
  using (status = 'published');

-- Admin (admin_transaksi & super_admin) bisa baca SEMUA artikel (termasuk draft)
-- dan melakukan insert, update, delete
create policy "Admins can manage articles"
  on public.articles
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('admin_transaksi', 'super_admin')
    )
  )
  with check (
    exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.role in ('admin_transaksi', 'super_admin')
    )
  );

-- ─── 3. GRANT PERMISSIONS ────────────────────────────────────────────────────

grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;

-- ─── 4. STORAGE BUCKET POLICY (artikel-images) ───────────────────────────────
-- CATATAN: Bucket "artikel-images" harus dibuat manual via Supabase Dashboard
-- atau via API jika belum ada. Policy di bawah ini hanya berlaku jika bucket
-- sudah tersedia.
-- Jalankan query ini di SQL Editor Supabase setelah bucket dibuat:

-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('artikel-images', 'artikel-images', true)
-- ON CONFLICT (id) DO NOTHING;

-- Policy: siapapun bisa melihat gambar artikel (bucket public)
-- Policy: hanya admin yang bisa upload/delete gambar artikel
-- (Policies storage dikonfigurasi via Dashboard → Storage → Policies)

-- ─── 5. TRIGGER updated_at ───────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at
  before update on public.articles
  for each row
  execute function public.set_updated_at();
