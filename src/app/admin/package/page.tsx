"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Edit2, Info, Plus, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/data/layanan";
import {
  formatIDR,
  getAdminCatalogPackages,
  saveAdminPackage,
  toggleAdminPackageStatus,
} from "@/services/packageService";
import {
  type AdminPackageRow,
  isLegacyPackageId,
  PACKAGE_TIERS,
  type PackageFormData,
  type PackageTier,
} from "@/types/package";

const INITIAL_FORM: PackageFormData = {
  tier: "Basic",
  category: "wisuda",
  price: "",
  duration: "",
  description: "",
  max_photos: "",
  features: "",
  badge: "",
  is_featured: false,
  display_order: "1",
  thumbnail: "",
  is_active: true,
};

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan pada sistem paket.";
}

export default function AdminPackagePage() {
  const [serviceType, setServiceType] = useState<string>(SERVICES[0]?.slug ?? "wisuda");
  const [packages, setPackages] = useState<AdminPackageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminPackageRow | null>(null);
  const [formData, setFormData] = useState<PackageFormData>(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const serviceLabel =
    SERVICES.find((service) => service.slug === serviceType)?.title ?? serviceType;

  // Paket untuk layanan yang sedang aktif dipilih (hanya paket kategori layanan tersebut)
  const servicePackages = useMemo(
    () =>
      packages.filter(
        (pkg) => pkg.category === serviceType && !isLegacyPackageId(pkg.id)
      ),
    [packages, serviceType]
  );

  // Cari tier yang belum ada pada layanan terpilih
  const existingTiers = useMemo(
    () => servicePackages.map((pkg) => pkg.title),
    [servicePackages]
  );

  const missingTiers = useMemo(
    () => PACKAGE_TIERS.filter((tier) => !existingTiers.includes(tier)),
    [existingTiers]
  );

  // Total paket aktif di seluruh katalog
  const totalActivePackages = useMemo(
    () => packages.filter((p) => p.is_active && !isLegacyPackageId(p.id)).length,
    [packages]
  );

  const loadPackages = async () => {
    try {
      const rows = await getAdminCatalogPackages();
      setPackages(rows);
      setError(null);
    } catch (fetchError) {
      console.error("Gagal mengambil paket:", fetchError);
      setError(messageFromError(fetchError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getAdminCatalogPackages()
      .then((rows) => {
        if (active) {
          setPackages(rows);
          setLoading(false);
        }
      })
      .catch((fetchError: unknown) => {
        if (active) {
          console.error("Gagal mengambil paket:", fetchError);
          setError(messageFromError(fetchError));
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const openModal = (pkg?: AdminPackageRow) => {
    setError(null);
    setSuccess(null);

    if (!pkg) {
      const nextTier = missingTiers[0] ?? "Basic";
      const nextOrder = String(PACKAGE_TIERS.indexOf(nextTier) + 1);

      setEditing(null);
      setFormData({
        ...INITIAL_FORM,
        category: serviceType,
        tier: nextTier,
        display_order: nextOrder,
        is_featured: nextTier === "Premium",
        badge: nextTier === "Premium" ? "MOST POPULAR" : "",
        is_active: true,
      });
    } else {
      if (isLegacyPackageId(pkg.id)) {
        setError("Paket lama historis dilindungi dan tidak dapat diedit.");
        return;
      }

      setEditing(pkg);
      const tierVal = PACKAGE_TIERS.includes(pkg.title as PackageTier)
        ? (pkg.title as PackageTier)
        : "Basic";

      setFormData({
        tier: tierVal,
        category: pkg.category ?? serviceType,
        price: String(pkg.price ?? ""),
        duration: pkg.duration ?? "",
        description: pkg.description ?? "",
        max_photos: pkg.max_photos !== null ? String(pkg.max_photos) : "",
        features: (pkg.features ?? []).join("\n"),
        badge: pkg.badge ?? "",
        is_featured: pkg.is_featured ?? false,
        display_order: String(pkg.display_order ?? PACKAGE_TIERS.indexOf(tierVal) + 1),
        thumbnail: pkg.thumbnail ?? "",
        is_active: pkg.is_active,
      });
    }
    setIsModalOpen(true);
  };

  const handleTierChange = (tier: PackageTier) => {
    setFormData((prev) => ({
      ...prev,
      tier,
      display_order: String(PACKAGE_TIERS.indexOf(tier) + 1),
      is_featured: tier === "Premium",
      badge: tier === "Premium" ? "MOST POPULAR" : prev.badge,
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await saveAdminPackage(formData, editing, packages);
      setIsModalOpen(false);
      setEditing(null);
      setSuccess(
        editing
          ? `Paket ${formData.tier} untuk ${serviceLabel} berhasil diperbarui.`
          : `Paket baru ${formData.tier} untuk ${serviceLabel} berhasil ditambahkan.`
      );
      await loadPackages();
    } catch (saveError) {
      console.error("Gagal menyimpan paket:", saveError);
      setError(messageFromError(saveError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (pkg: AdminPackageRow) => {
    setError(null);
    setSuccess(null);

    try {
      const nextStatus = await toggleAdminPackageStatus(pkg, packages);
      setSuccess(
        `Status paket ${pkg.title} (${serviceLabel}) berhasil diubah menjadi ${
          nextStatus ? "Aktif" : "Nonaktif"
        }.`
      );
      await loadPackages();
    } catch (toggleError) {
      console.error("Gagal mengubah status paket:", toggleError);
      setError(messageFromError(toggleError));
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827]">Manajemen Paket Layanan</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola katalog 24 paket aktif untuk 8 layanan Frame Studio secara aman.
          </p>
        </div>
        <Button
          onClick={() => openModal()}
          disabled={missingTiers.length === 0}
          className="gap-2 bg-[#111827] text-white hover:bg-gray-800 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Tambah Tingkatan Paket
        </Button>
      </header>

      {/* Overview Kartu Ringkasan Status Katalog */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Katalog Paket Aktif
          </p>
          <p className="mt-2 text-2xl font-extrabold text-gray-900">
            {totalActivePackages} <span className="text-sm font-medium text-gray-500">/ 24 Paket</span>
          </p>
          <p className="mt-1 text-xs text-emerald-600">
            Tersedia untuk pemesanan pelanggan
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Cakupan Layanan
          </p>
          <p className="mt-2 text-2xl font-extrabold text-gray-900">
            {SERVICES.length} <span className="text-sm font-medium text-gray-500">Layanan</span>
          </p>
          <p className="mt-1 text-xs text-gray-500">
            3 Tingkatan (Basic, Premium, Exclusive) per layanan
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 text-emerald-900 shadow-sm">
          <ShieldCheck className="h-8 w-8 shrink-0 text-emerald-600" />
          <div className="text-xs">
            <p className="font-bold">Paket Historis Terproteksi</p>
            <p className="mt-0.5 text-emerald-700">
              3 paket lama & 24 relasi historis dilindungi dari penghapusan & pengaktifan ulang.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Pilihan Layanan */}
      <div className="flex flex-wrap gap-2">
        {SERVICES.map((service) => {
          const serviceActiveCount = packages.filter(
            (p) => p.category === service.slug && p.is_active && !isLegacyPackageId(p.id)
          ).length;

          return (
            <button
              key={service.slug}
              type="button"
              onClick={() => {
                setServiceType(service.slug);
                setError(null);
                setSuccess(null);
              }}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                serviceType === service.slug
                  ? "border-[#111827] bg-[#111827] text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#C4A55A]"
              }`}
            >
              <span>{service.title}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  serviceType === service.slug
                    ? "bg-white/20 text-white"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {serviceActiveCount}/3
              </span>
            </button>
          );
        })}
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-green-700">
          <Check className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      {/* Tabel Paket Layanan */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Tingkatan & Urutan</th>
                <th className="px-5 py-4">Harga & Durasi</th>
                <th className="px-5 py-4">Maks. Foto & Fasilitas</th>
                <th className="px-5 py-4">Status Katalog</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                    Memuat katalog paket...
                  </td>
                </tr>
              ) : servicePackages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                    Belum ada paket terdaftar untuk layanan {serviceLabel}.
                  </td>
                </tr>
              ) : (
                servicePackages.map((pkg) => (
                  <tr key={pkg.id} className="align-top hover:bg-gray-50/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{pkg.title}</span>
                        {pkg.badge && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                            {pkg.badge}
                          </span>
                        )}
                        {pkg.is_featured && !pkg.badge && (
                          <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-gray-400">
                        Urutan: {pkg.display_order ?? "-"} • Slug: {pkg.slug}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">{formatIDR(pkg.price)}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {pkg.duration || "Durasi belum diatur"}
                      </p>
                    </td>

                    <td className="max-w-md px-5 py-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                        <span>
                          {pkg.max_photos !== null ? `${pkg.max_photos} Foto Edit` : "Foto tidak dibatasi"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-600 line-clamp-2">
                        {pkg.description || "Belum ada deskripsi."}
                      </p>
                      <ul className="mt-2 list-inside list-disc space-y-0.5 text-xs text-gray-500">
                        {(pkg.features ?? []).slice(0, 3).map((feature, index) => (
                          <li key={`${pkg.id}-${index}`} className="truncate">
                            {feature}
                          </li>
                        ))}
                        {(pkg.features?.length ?? 0) > 3 && (
                          <li className="text-gray-400">
                            +{(pkg.features?.length ?? 0) - 3} fasilitas lainnya
                          </li>
                        )}
                      </ul>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(pkg)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          pkg.is_active
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-red-50 text-red-700 hover:bg-red-100"
                        }`}
                        title={
                          pkg.is_active
                            ? "Klik untuk menonaktifkan paket"
                            : "Klik untuk mengaktifkan paket"
                        }
                      >
                        {pkg.is_active ? (
                          <>
                            <Check className="h-3 w-3" /> Aktif
                          </>
                        ) : (
                          <>
                            <X className="h-3 w-3" /> Nonaktif
                          </>
                        )}
                      </button>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openModal(pkg)}
                        aria-label={`Edit paket ${pkg.title}`}
                        className="hover:border-gray-900"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {missingTiers.length > 0 && (
          <div className="flex items-center gap-2 border-t border-gray-100 bg-amber-50/60 px-5 py-3 text-xs text-amber-800">
            <Info className="h-4 w-4 shrink-0" />
            <span>
              Tingkatan yang belum terkonfigurasi untuk {serviceLabel}:{" "}
              <strong>{missingTiers.join(", ")}</strong>. Klik tombol &ldquo;Tambah Tingkatan Paket&rdquo; untuk melengkapinya.
            </span>
          </div>
        )}
      </div>

      {/* Modal Form Tambah / Edit Paket */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editing
                    ? `Edit Paket ${editing.title} (${serviceLabel})`
                    : `Tambah Paket Baru (${serviceLabel})`}
                </h2>
                <p className="text-xs text-gray-500">
                  Data disimpan khusus untuk layanan terpilih tanpa mengubah relasi historis.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup"
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {/* Layanan & Tingkatan */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  Layanan (Kategori)
                  <select
                    value={formData.category}
                    onChange={(event) =>
                      setFormData({ ...formData, category: event.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm focus:border-gray-900 focus:outline-none"
                  >
                    {SERVICES.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  Tingkatan Paket (Tier)
                  <select
                    value={formData.tier}
                    onChange={(event) =>
                      handleTierChange(event.target.value as PackageTier)
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm focus:border-gray-900 focus:outline-none"
                  >
                    {PACKAGE_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Harga & Durasi */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  Harga (Rupiah)
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={formData.price}
                    onChange={(event) =>
                      setFormData({ ...formData, price: event.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-gray-900 focus:outline-none"
                    placeholder="Contoh: 1500000"
                  />
                  {formData.price && Number(formData.price) > 0 && (
                    <span className="text-xs text-gray-500">
                      Format: {formatIDR(Number(formData.price))}
                    </span>
                  )}
                </label>

                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  Durasi Sesi
                  <input
                    required
                    type="text"
                    value={formData.duration}
                    onChange={(event) =>
                      setFormData({ ...formData, duration: event.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-gray-900 focus:outline-none"
                    placeholder="Contoh: 2 jam / Seharian penuh"
                  />
                </label>
              </div>

              {/* Maksimal Foto & Urutan Tampilan */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  Maksimal Foto Edit (max_photos)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.max_photos}
                    onChange={(event) =>
                      setFormData({ ...formData, max_photos: event.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-gray-900 focus:outline-none"
                    placeholder="Contoh: 25 (kosongkan jika tidak dibatasi)"
                  />
                </label>

                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  Urutan Tampilan (display_order)
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={formData.display_order}
                    onChange={(event) =>
                      setFormData({ ...formData, display_order: event.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-gray-900 focus:outline-none"
                    placeholder="1, 2, atau 3"
                  />
                </label>
              </div>

              {/* Badge & Thumbnail */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  Badge (Opsional)
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(event) =>
                      setFormData({ ...formData, badge: event.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-gray-900 focus:outline-none"
                    placeholder="Contoh: MOST POPULAR / BEST VALUE"
                  />
                </label>

                <label className="space-y-1.5 text-sm font-medium text-gray-700">
                  URL Thumbnail (Opsional)
                  <input
                    type="text"
                    value={formData.thumbnail}
                    onChange={(event) =>
                      setFormData({ ...formData, thumbnail: event.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm focus:border-gray-900 focus:outline-none"
                    placeholder="/images/packages/example.jpg"
                  />
                </label>
              </div>

              {/* Deskripsi Paket */}
              <label className="block space-y-1.5 text-sm font-medium text-gray-700">
                Deskripsi Paket
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({ ...formData, description: event.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm focus:border-gray-900 focus:outline-none"
                  placeholder="Jelaskan cakupan sesi pemotretan, konsep, dan hasil akhir yang diterima pelanggan."
                />
              </label>

              {/* Fasilitas Paket */}
              <label className="block space-y-1.5 text-sm font-medium text-gray-700">
                Fasilitas Paket (Satu fasilitas per baris)
                <textarea
                  required
                  rows={5}
                  value={formData.features}
                  onChange={(event) =>
                    setFormData({ ...formData, features: event.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm focus:border-gray-900 focus:outline-none"
                  placeholder={"Contoh:\n1 fotografer dan tim pendukung\n25 foto hasil editing\n5 foto cetak\nFile digital resolusi tinggi"}
                />
              </label>

              {/* Checkbox Unggulan & Status Aktif */}
              <div className="flex flex-wrap items-center gap-6 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(event) =>
                      setFormData({ ...formData, is_featured: event.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300 text-gray-900"
                  />
                  Tandai sebagai Paket Unggulan (is_featured)
                </label>

                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(event) =>
                      setFormData({ ...formData, is_active: event.target.checked })
                    }
                    className="h-4 w-4 rounded border-gray-300 text-gray-900"
                  />
                  Aktifkan paket untuk pemesanan (is_active)
                </label>
              </div>

              {/* Tombol Aksi */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#111827] text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Paket"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
