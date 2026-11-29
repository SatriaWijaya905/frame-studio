import { supabase } from "@/lib/supabase";
import { SERVICES } from "@/data/layanan";
import {
  type AdminPackageRow,
  type DbPackage,
  isLegacyPackageId,
  LEGACY_PACKAGE_IDS,
  PACKAGE_TIERS,
  type PackageFormData,
  type PackageOption,
  type PricingPlan,
  type ServicePackageGroup,
} from "@/types/package";
import { isValidStaffRequirement, SERVICE_STAFF_REQUIREMENTS } from "@/utils/staffCapacity";

export { SERVICE_STAFF_REQUIREMENTS } from "@/utils/staffCapacity";

// ── Urutan layanan pada katalog homepage ────────────────────────────────────
export const HOMEPAGE_SERVICE_ORDER = [
  "wedding",
  "event",
  "prewedding",
  "wisuda",
  "keluarga",
  "korporat",
  "personal-branding",
  "produk-umkm",
  "pas-foto",
] as const;

// ── Formatter harga Indonesia ───────────────────────────────────────────────
const idr = new Intl.NumberFormat("id-ID");

export function formatIDR(value: number): string {
  return `Rp ${idr.format(value)}`;
}

// ── Mapping row database → bentuk yang dipakai UI ───────────────────────────
export function toPackageOption(row: DbPackage): PackageOption {
  const features = Array.isArray(row.features) ? [...row.features] : [];

  return {
    id: row.id,
    name: row.title,
    duration: row.duration ?? "",
    price: formatIDR(row.price),
    priceRaw: row.price,
    features,
    badge: row.badge || undefined,
    description: row.description ?? "",
    category: row.category ?? undefined,
    maxPhotos: row.max_photos,
    isFeatured: row.is_featured,
    thumbnail: row.thumbnail,
  };
}

// ── Ambil paket aktif dari Supabase (untuk alur booking) ─────────────────────
export async function getActivePackages(serviceSlug?: string): Promise<PackageOption[]> {
  let query = supabase
    .from("packages")
    .select("*")
    .eq("is_active", true)
    .not("id", "in", `(${LEGACY_PACKAGE_IDS.join(",")})`)
    .order("display_order", { ascending: true, nullsFirst: true })
    .order("created_at", { ascending: true });

  if (serviceSlug) {
    const { data: relationData, error: relationError } = await supabase
      .from("service_staff_requirements")
      .select("package_id")
      .eq("service_type", serviceSlug);

    if (relationError) {
      console.error("Gagal mengambil relasi paket layanan:", relationError);
      query = query.eq("category", serviceSlug);
    } else {
      const packageIds = (relationData ?? [])
        .map((item) => item.package_id)
        .filter((id): id is string => Boolean(id) && !isLegacyPackageId(id));

      if (packageIds.length === 0) return [];

      query = query.in("id", packageIds);
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error("Gagal mengambil paket:", error);
    return [];
  }

  // Pengamanan lapis kedua: pastikan paket legacy tidak pernah lolos
  const safeData = (data ?? []).filter(
    (row) => !isLegacyPackageId(row.id) && row.is_active === true
  );

  return safeData.map(toPackageOption);
}

// ── Ambil katalog 24 paket aktif per 8 layanan untuk Homepage ───────────────
export async function getHomepageCatalog(): Promise<ServicePackageGroup[]> {
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .eq("is_active", true)
    .not("id", "in", `(${LEGACY_PACKAGE_IDS.join(",")})`)
    .order("display_order", { ascending: true })
    .order("price", { ascending: true });

  if (error) {
    console.error("Gagal mengambil katalog paket homepage:", error);
    return [];
  }

  // Pengamanan lapis kedua in-memory
  const activePackages = (data ?? []).filter(
    (row) => !isLegacyPackageId(row.id) && Boolean(row.category) && row.is_active === true
  );

  // Petakan paket berdasarkan kategori layanan
  const packagesByCategory = new Map<string, PricingPlan[]>();

  for (const row of activePackages) {
    const category = row.category as string;
    const features = Array.isArray(row.features) ? [...row.features] : [];

    const plan: PricingPlan = {
      id: row.id,
      name: row.title,
      slug: row.slug,
      category,
      price: formatIDR(row.price),
      priceRaw: row.price,
      duration: row.duration ?? "",
      description: row.description ?? "",
      maxPhotos: row.max_photos,
      features,
      highlighted: row.is_featured || row.title === "Premium",
      badge: row.badge || (row.title === "Premium" ? "MOST POPULAR" : undefined),
      displayOrder: row.display_order,
      thumbnail: row.thumbnail,
    };

    const existing = packagesByCategory.get(category) ?? [];
    existing.push(plan);
    packagesByCategory.set(category, existing);
  }

  // Susun 8 grup layanan sesuai urutan HOMEPAGE_SERVICE_ORDER
  const groups: ServicePackageGroup[] = [];

  for (const slug of HOMEPAGE_SERVICE_ORDER) {
    const serviceMeta = SERVICES.find((s) => s.slug === slug);
    const servicePlans = packagesByCategory.get(slug) ?? [];

    // Urutkan plan berdasarkan display_order (Basic = 1, Premium = 2, Exclusive = 3)
    servicePlans.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

    groups.push({
      serviceSlug: slug,
      serviceTitle: serviceMeta?.title ?? slug,
      serviceDescription: serviceMeta?.description ?? "",
      serviceDuration: serviceMeta?.duration ?? "",
      serviceLocation: serviceMeta?.location ?? "",
      plans: servicePlans,
    });
  }

  return groups;
}

// ── Ambil katalog 24 paket untuk halaman Admin ──────────────────────────────
export async function getAdminCatalogPackages(): Promise<AdminPackageRow[]> {
  const { data, error: fetchError } = await supabase
    .from("packages")
    .select("*, service_staff_requirements(service_type, required_staff)")
    .not("id", "in", `(${LEGACY_PACKAGE_IDS.join(",")})`)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (fetchError) {
    throw fetchError;
  }

  // Filter paket legacy dan paket tanpa kategori yang valid
  const safeRows = (data ?? []).filter(
    (row) => !isLegacyPackageId(row.id) && Boolean(row.category)
  );

  return safeRows.map((row) => {
    const rawLinks = Array.isArray(row.service_staff_requirements)
      ? row.service_staff_requirements
      : [];

    return {
      ...row,
      links: rawLinks.map((link: { service_type: string; required_staff: number }) => ({
        service_type: link.service_type,
        required_staff: link.required_staff,
      })),
    } as AdminPackageRow;
  });
}

// ── Toggle status aktif paket admin dengan proteksi duplikasi & paket lama ───
export async function toggleAdminPackageStatus(
  pkg: AdminPackageRow,
  allPackages: AdminPackageRow[]
): Promise<boolean> {
  // 1. Larang keras modifikasi paket lama (legacy)
  if (isLegacyPackageId(pkg.id)) {
    throw new Error("Paket lama historis diproteksi dan tidak boleh diaktifkan atau diubah.");
  }

  const nextStatus = !pkg.is_active;

  // 2. Validasi duplikasi: jika ingin mengaktifkan, pastikan layanan belum memiliki tier yang sama aktif
  if (nextStatus && pkg.category) {
    const hasActiveDuplicate = allPackages.some(
      (other) =>
        other.id !== pkg.id &&
        other.category === pkg.category &&
        other.title === pkg.title &&
        other.is_active
    );

    if (hasActiveDuplicate) {
      throw new Error(
        `Layanan "${pkg.category}" sudah memiliki paket "${pkg.title}" yang aktif. Nonaktifkan paket tersebut terlebih dahulu.`
      );
    }
  }

  // 3. Update status paket
  const { error: updateError } = await supabase
    .from("packages")
    .update({ is_active: nextStatus, updated_at: new Date().toISOString() })
    .eq("id", pkg.id);

  if (updateError) {
    throw updateError;
  }

  return nextStatus;
}

// ── Simpan / Update paket admin ─────────────────────────────────────────────
export async function saveAdminPackage(
  formData: PackageFormData,
  editingPkg: AdminPackageRow | null,
  allPackages: AdminPackageRow[]
): Promise<void> {
  // 1. Larang keras modifikasi jika target adalah paket lama
  if (editingPkg && isLegacyPackageId(editingPkg.id)) {
    throw new Error("Paket lama historis diproteksi dan tidak boleh diubah.");
  }

  const requiredStaff = SERVICE_STAFF_REQUIREMENTS[formData.category];
  if (!isValidStaffRequirement(requiredStaff)) {
    throw new Error("Kebutuhan staf untuk layanan yang dipilih belum dikonfigurasi.");
  }

  const price = Number(formData.price);
  const maxPhotos = formData.max_photos ? Number(formData.max_photos) : null;
  const displayOrder =
    Number(formData.display_order) ||
    PACKAGE_TIERS.indexOf(formData.tier) + 1;

  const features = formData.features
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!Number.isSafeInteger(price) || price <= 0) {
    throw new Error("Harga harus berupa bilangan rupiah lebih dari nol.");
  }

  if (maxPhotos !== null && (!Number.isSafeInteger(maxPhotos) || maxPhotos < 0)) {
    throw new Error("Maksimal foto harus berupa bilangan bulat nol atau lebih.");
  }

  if (!formData.description.trim() || features.length === 0) {
    throw new Error("Deskripsi dan minimal satu fasilitas wajib diisi.");
  }

  // 2. Validasi satu layanan tidak memiliki tier aktif yang sama lebih dari satu
  if (formData.is_active) {
    const duplicateActive = allPackages.some(
      (p) =>
        p.id !== editingPkg?.id &&
        p.category === formData.category &&
        p.title === formData.tier &&
        p.is_active
    );

    if (duplicateActive) {
      throw new Error(
        `Layanan "${formData.category}" sudah memiliki paket "${formData.tier}" yang aktif. Nonaktifkan paket aktif yang ada atau matikan status aktif paket ini.`
      );
    }
  }

  const payload = {
    title: formData.tier,
    description: formData.description.trim(),
    price,
    duration: formData.duration.trim() || null,
    max_photos: maxPhotos,
    features,
    category: formData.category,
    display_order: displayOrder,
    is_active: formData.is_active,
    is_featured: formData.is_featured,
    badge: formData.badge.trim() || null,
    thumbnail: formData.thumbnail.trim() || null,
    updated_at: new Date().toISOString(),
  };

  if (editingPkg) {
    // 3. EDIT PAKET BARU: update row paket yang sudah ada (tidak membuat duplikasi baru)
    const { error: updateError } = await supabase
      .from("packages")
      .update(payload)
      .eq("id", editingPkg.id);

    if (updateError) throw updateError;

    // Pastikan relasi staf ke layanan tujuan ada jika belum terdaftar, tanpa menghapus relasi lain
    const hasRelation = editingPkg.links.some(
      (link) => link.service_type === formData.category
    );
    if (!hasRelation) {
      await supabase.from("service_staff_requirements").upsert(
        {
          service_type: formData.category,
          package_id: editingPkg.id,
          required_staff: requiredStaff,
        },
        { onConflict: "service_type,package_id" }
      );
    }
  } else {
    // 4. TAMBAH PAKET BARU
    let slug = `${formData.category}-${formData.tier.toLowerCase()}`;
    const { data: existingSlug } = await supabase
      .from("packages")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (existingSlug) {
      slug = `${formData.category}-${formData.tier.toLowerCase()}-${Date.now()}`;
    }

    const { data: inserted, error: insertError } = await supabase
      .from("packages")
      .insert({
        ...payload,
        slug,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      throw insertError ?? new Error("Paket baru tidak dapat dibuat.");
    }

    const { error: linkError } = await supabase
      .from("service_staff_requirements")
      .insert({
        service_type: formData.category,
        package_id: inserted.id,
        required_staff: requiredStaff,
      });

    if (linkError) {
      console.error("Paket tersimpan tetapi relasi layanan gagal dibuat:", linkError);
      throw new Error(`Paket tersimpan, tetapi belum terhubung ke layanan: ${linkError.message}`);
    }
  }
}
