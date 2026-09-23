import { supabase } from "@/lib/supabase";
import type { DbPackage, PackageOption } from "@/types/package";

// ── Formatter harga Indonesia ───────────────────────────────────────────────
const idr = new Intl.NumberFormat("id-ID");

export function formatIDR(value: number): string {
  return `Rp ${idr.format(value)}`;
}

// ── Mapping row database → bentuk yang dipakai UI ───────────────────────────
function toPackageOption(row: DbPackage): PackageOption {
  // Features diambil langsung dari kolom JSONB `features` di database.
  // Tanpa array hardcoded dan tanpa penambahan teks buatan.
  const features = Array.isArray(row.features) ? [...row.features] : [];

  return {
    id: row.id,
    name: row.title,
    duration: row.duration ?? "",
    price: formatIDR(row.price),
    priceRaw: row.price,
    features,
    badge: row.badge || undefined,
  };
}

// ── Ambil paket aktif dari Supabase ────────────────────────────────────────
export async function getActivePackages(): Promise<PackageOption[]> {
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true, nullsFirst: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Gagal mengambil paket:", error);
    return [];
  }

  return (data ?? []).map(toPackageOption);
}
