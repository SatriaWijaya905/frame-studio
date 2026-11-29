"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera, FileImage, Image as ImageIcon, Loader2, Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { getAdminGalleries } from '@/services/galleryService';
import type { AdminGalleryListItem } from '@/services/galleryService';

const STATUS_FILTERS = [
  { label: 'Semua', value: 'all' },
  { label: 'Proses', value: 'proses' },
  { label: 'Siap Diunduh', value: 'siap_diunduh' },
  { label: 'Selesai', value: 'selesai' },
];

const PAGE_SIZES = [10, 20, 30];

const statusClasses: Record<string, string> = {
  proses: 'bg-amber-50 text-amber-700 border border-amber-200',
  siap_diunduh: 'bg-blue-50 text-blue-700 border border-blue-200',
  selesai: 'bg-green-50 text-green-700 border border-green-200',
};

const statusLabels: Record<string, string> = {
  proses: 'Proses',
  siap_diunduh: 'Siap Diunduh',
  selesai: 'Selesai',
};

const GALLERY_CATEGORY_OPTIONS = [
  { label: 'Wisuda', value: 'wisuda' },
  { label: 'Wedding', value: 'wedding' },
  { label: 'Pre-Wedding', value: 'prewedding' },
  { label: 'Family', value: 'family' },
  { label: 'Product', value: 'product' },
  { label: 'Corporate', value: 'corporate' },
] as const;

const getGalleryCategoryLabel = (value?: string | null) => {
  const normalized = String(value ?? '').trim().toLowerCase();
  const item = GALLERY_CATEGORY_OPTIONS.find((option) => option.value === normalized);
  return item?.label ?? 'Umum';
};

export default function AdminGalleryPage() {
  const router = useRouter();
  const [galleries, setGalleries] = useState<AdminGalleryListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function fetchGalleries() {
      try {
        setError(null);
        const data = await getAdminGalleries();
        setGalleries(data);
      } catch (err) {
        console.error('[AdminGalleryPage] Gagal mengambil gallery admin:', err);
        setError('Gagal memuat data gallery admin.');
      } finally {
        setIsLoading(false);
      }
    }

    void fetchGalleries();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return galleries.filter((gallery) => {
      const matchStatus = statusFilter === 'all' || gallery.status === statusFilter;
      const matchSearch =
        q === '' ||
        gallery.customerName.toLowerCase().includes(q) ||
        gallery.bookingCode.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [galleries, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-[#111827]" />
          <p className="text-sm text-[#6B7280]">Memuat data gallery admin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">Galeri Admin</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#6B7280]">Kelola hasil foto dan galeri customer berdasarkan booking studio.</p>
        </div>
        <button
          onClick={() => router.push('/admin/booking')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111827] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#111827]/90 transition-all shrink-0 cursor-pointer"
        >
          <Camera className="h-4 w-4 text-[#D4AF37]" />
          <span>Buat Gallery</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-3 sm:p-3.5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.value}
                onClick={() => {
                  setStatusFilter(filter.value);
                  setCurrentPage(1);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === filter.value
                    ? 'bg-[#111827] text-white shadow-sm'
                    : 'border border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#111827]/40 hover:text-[#111827]'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari customer atau kode..."
                className="h-9 rounded-xl border-[#E5E7EB] bg-white pl-9 text-xs focus-visible:ring-[#D4AF37]"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal className="h-4 w-4 text-[#6B7280]" />
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="h-9 rounded-xl border border-[#E5E7EB] bg-white px-2.5 text-xs text-[#111827] outline-none"
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>{size} / hlm</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Gallery Cards */}
      {paginated.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-white py-16 text-center">
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FAFAFA]">
              <ImageIcon className="h-6 w-6 text-[#D4AF37]" />
            </div>
            <p className="text-sm font-semibold text-[#111827]">Tidak ada gallery ditemukan</p>
            <p className="text-xs text-[#9CA3AF]">Coba ubah filter atau kata kunci pencarian.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paginated.map((gallery) => (
            <div
              key={gallery.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm transition-all hover:shadow-md hover:border-[#D4AF37]/50"
            >
              {/* Thumbnail Image Container */}
              <div className="relative aspect-[16/10] w-full bg-[#FAFAFA] overflow-hidden">
                {gallery.coverPhoto ? (
                  <img
                    src={gallery.coverPhoto}
                    alt={gallery.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#9CA3AF]">
                    <ImageIcon className="h-8 w-8 text-[#D4AF37]/50" />
                  </div>
                )}
                {/* Category Overlay Pill */}
                <span className="absolute top-2.5 left-2.5 rounded-md bg-[#111827]/80 backdrop-blur-sm px-2 py-0.5 text-[10px] font-semibold text-white tracking-wide">
                  {getGalleryCategoryLabel(gallery.category)}
                </span>
                {/* Photo Count Overlay Pill */}
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-white/90 backdrop-blur-sm px-2 py-0.5 text-[10px] font-bold text-[#111827] shadow-sm">
                  <FileImage className="h-3 w-3 text-[#D4AF37]" />
                  {gallery.photoCount}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-3.5 gap-3">
                <div>
                  <h3 className="font-bold text-[#111827] text-sm line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
                    {gallery.name}
                  </h3>
                  <div className="mt-1 space-y-0.5 text-xs text-[#6B7280]">
                    <p className="truncate font-medium text-[#374151]">
                      {gallery.customerName} • <span className="font-mono text-[11px] text-[#9CA3AF]">{gallery.bookingCode}</span>
                    </p>
                    <p className="truncate text-[11px] text-[#9CA3AF]">
                      {gallery.packageName} {gallery.bookingDate ? `• ${new Date(gallery.bookingDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#F3F4F6] pt-2.5 mt-auto">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusClasses[gallery.status] || 'bg-gray-50 text-gray-700 border border-gray-200'}`}>
                    {statusLabels[gallery.status] || gallery.status}
                  </span>
                  <Link href={`/admin/gallery/${gallery.id}`}>
                    <button className="inline-flex items-center gap-1 rounded-lg bg-[#111827] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#111827]/90 transition-all cursor-pointer">
                      <span>Kelola</span>
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {filtered.length > 0 && (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#6B7280] shadow-sm">
          <p className="text-[#9CA3AF]">
            Menampilkan <span className="font-semibold text-[#111827]">{(safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filtered.length)}</span> dari{" "}
            <span className="font-semibold text-[#111827]">{filtered.length}</span> gallery
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={safePage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              className="h-8 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#111827] hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <span className="text-xs font-semibold text-[#111827]">Halaman {safePage} / {totalPages}</span>
            <button
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              className="h-8 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#111827] hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Selanjutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
