// ── Tipe data untuk tabel `packages` di Supabase ────────────────────────────

export interface DbPackage {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  price: number;
  duration: string | null;
  max_photos: number | null;
  features: string[] | null;
  badge: string | null;
  is_featured: boolean;
  thumbnail: string | null;
  category: string | null;
  display_order: number | null;
  is_active: boolean;
  created_at?: string;
}

// ── Bentuk data yang dipakai oleh UI halaman Booking ────────────────────────

export interface PackageOption {
  id: string;
  name: string;
  duration: string;
  price: string;
  priceRaw: number;
  features: string[];
  badge?: string;
}
