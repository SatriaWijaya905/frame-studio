// ── Tipe data untuk tabel `packages` di Supabase ────────────────────────────

export type PackageTier = "Basic" | "Premium" | "Exclusive";

export const PACKAGE_TIERS: PackageTier[] = ["Basic", "Premium", "Exclusive"];

/**
 * ID 3 paket lama yang sudah dinonaktifkan (legacy).
 * Paket ini memiliki 24 relasi historis dan 10 data booking aktif.
 * Wajib dilindungi: TIDAK BOLEH dihapus, diaktifkan kembali, atau diubah relasinya.
 */
export const LEGACY_PACKAGE_IDS = [
  "cbc723ce-4d2c-4d14-b014-9b0169669d5f",
  "601b8268-bee4-4c1a-afc5-4ff857eac92e",
  "d45f7942-ec12-460d-b03f-65f0c1700ca5",
] as const;

export type LegacyPackageId = (typeof LEGACY_PACKAGE_IDS)[number];

export function isLegacyPackageId(id: string): boolean {
  return (LEGACY_PACKAGE_IDS as readonly string[]).includes(id);
}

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
  updated_at?: string;
}

export interface PackageLinkRequirement {
  service_type: string;
  required_staff: number;
}

export interface AdminPackageRow extends DbPackage {
  links: PackageLinkRequirement[];
}

export interface PackageFormData {
  tier: PackageTier;
  category: string;
  price: string;
  duration: string;
  description: string;
  max_photos: string;
  features: string;
  badge: string;
  is_featured: boolean;
  display_order: string;
  thumbnail: string;
  is_active: boolean;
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
  description?: string;
  category?: string;
  maxPhotos?: number | null;
  isFeatured?: boolean;
  thumbnail?: string | null;
}

// ── Bentuk data katalog per layanan untuk UI Homepage & Pricing ─────────────

export interface PricingPlan {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: string;
  priceRaw: number;
  duration: string;
  description: string;
  maxPhotos?: number | null;
  features: string[];
  highlighted: boolean;
  badge?: string;
  displayOrder?: number | null;
  thumbnail?: string | null;
}

export interface ServicePackageGroup {
  serviceSlug: string;
  serviceTitle: string;
  serviceDescription: string;
  serviceDuration: string;
  serviceLocation: string;
  plans: PricingPlan[];
}
