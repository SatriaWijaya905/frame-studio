"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CalendarDays, Camera, CheckCircle2, FileImage, Image as ImageIcon, Loader2, MapPin, Package2, User, Users, Wallet, Pencil, Trash2, Save, X, Upload, ImagePlus, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import { deleteAdminGallery, deleteGalleryPhoto, getAdminGalleryById, getAdminGalleryPhotos, updateAdminGallery, uploadGalleryPhoto } from '@/services/galleryService';
import type { AdminGalleryDetail, GalleryPhoto } from '@/services/galleryService';

const STATUS_LABEL: Record<string, string> = {
  proses: 'Proses',
  siap_diunduh: 'Siap Diunduh',
  selesai: 'Selesai',
};

const STATUS_BADGE: Record<string, string> = {
  proses: 'bg-amber-50 text-amber-700 border border-amber-200',
  siap_diunduh: 'bg-blue-50 text-blue-700 border border-blue-200',
  selesai: 'bg-green-50 text-green-700 border border-green-200',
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

export default function AdminGalleryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const id = params?.id;

  const [gallery, setGallery] = useState<AdminGalleryDetail | null>(null);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Array<{ id: string; file: File; preview: string }>>([]);
  const [form, setForm] = useState({
    name: '',
    category: '',
    photographer: '',
    status: 'proses' as 'proses' | 'siap_diunduh' | 'selesai',
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    async function load() {
      if (!id) return;

      try {
        setError(null);
        const galleryData = await getAdminGalleryById(id);
        setGallery(galleryData);

        if (galleryData) {
          setForm({
            name: galleryData.name || '',
            category: galleryData.category || '',
            photographer: galleryData.photographer || '',
            status: galleryData.status || 'proses',
          });
          const photoData = await getAdminGalleryPhotos(galleryData.id);
          setPhotos(photoData);
        } else {
          setPhotos([]);
        }
      } catch (err) {
        console.error('[AdminGalleryDetailPage] Gagal memuat detail gallery:', err);
        setError('Gagal memuat detail gallery.');
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, [id]);

  const handleEditToggle = () => {
    if (!gallery) return;
    setForm({
      name: gallery.name || '',
      category: gallery.category || '',
      photographer: gallery.photographer || '',
      status: gallery.status || 'proses',
    });
    setFormError(null);
    setIsEditing((prev) => !prev);
  };

  const handleSave = async () => {
    if (!gallery) return;

    const trimmedName = form.name.trim();
    const trimmedCategory = form.category.trim();

    if (!trimmedName) {
      setFormError('Nama gallery wajib diisi.');
      return;
    }

    if (!trimmedCategory) {
      setFormError('Kategori gallery wajib diisi.');
      return;
    }

    try {
      setIsSaving(true);
      setFormError(null);
      const result = await updateAdminGallery(gallery.id, {
        name: trimmedName,
        category: trimmedCategory,
        photographer: form.photographer.trim() || null,
        status: form.status,
      });

      if (!result.success) {
        setFormError(result.error || 'Gagal memperbarui gallery.');
        return;
      }

      setGallery((prev) => prev ? ({
        ...prev,
        name: trimmedName,
        category: trimmedCategory,
        photographer: form.photographer.trim() || null,
        status: form.status,
      }) : prev);
      setIsEditing(false);
    } catch (err) {
      console.error('[AdminGalleryDetailPage] Gagal update gallery:', err);
      setFormError('Terjadi kesalahan saat memperbarui gallery.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!gallery) return;

    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus gallery "${gallery.name}"?`);
    if (!confirmed) return;

    try {
      setIsDeleting(true);
      const result = await deleteAdminGallery(gallery.id);
      if (!result.success) {
        setError(result.error || 'Gagal menghapus gallery.');
        return;
      }

      router.push('/admin/gallery');
    } catch (err) {
      console.error('[AdminGalleryDetailPage] Gagal delete gallery:', err);
      setError('Terjadi kesalahan saat menghapus gallery.');
    } finally {
      setIsDeleting(false);
    }
  };

  const refreshPhotos = async () => {
    if (!gallery?.id) return;

    const photoData = await getAdminGalleryPhotos(gallery.id);
    setPhotos(photoData);
  };

  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    if (files.length === 0) {
      setSelectedFiles([]);
      return;
    }

    const validFiles: Array<{ id: string; file: File; preview: string }> = [];

    for (const file of files) {
      const lowerName = file.name.toLowerCase();
      const validType = ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type) || [".jpg", ".jpeg", ".png", ".webp"].some((ext) => lowerName.endsWith(ext));
      const withinLimit = file.size <= 10 * 1024 * 1024;

      if (!validType) {
        setUploadError(`File "${file.name}" bukan format gambar yang didukung. Gunakan JPG, JPEG, PNG, atau WEBP.`);
        continue;
      }

      if (!withinLimit) {
        setUploadError(`File "${file.name}" melebihi batas 10 MB.`);
        continue;
      }

      validFiles.push({
        id: `${file.name}-${file.size}-${Date.now()}`,
        file,
        preview: URL.createObjectURL(file),
      });
    }

    if (validFiles.length === 0) {
      setSelectedFiles([]);
      return;
    }

    setUploadError(null);
    setUploadSuccess(null);
    setSelectedFiles(validFiles);
    event.target.value = '';
  };

  const handleUploadPhotos = async () => {
    if (!gallery?.id) {
      setUploadError('Gallery tidak tersedia untuk upload.');
      return;
    }

    if (!user || (user.role !== 'admin_transaksi' && user.role !== 'super_admin')) {
      setUploadError('Anda tidak memiliki akses untuk upload foto gallery.');
      return;
    }

    if (selectedFiles.length === 0) {
      setUploadError('Pilih minimal satu foto untuk diupload.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    let successCount = 0;
    let failCount = 0;

    for (const item of selectedFiles) {
      const result = await uploadGalleryPhoto({
        galleryId: gallery.id,
        file: item.file,
      });

      if (result.success) {
        successCount += 1;
      } else {
        failCount += 1;
        console.error('[AdminGalleryDetailPage] Upload gagal:', result.error);
      }
    }

    setSelectedFiles([]);
    await refreshPhotos();

    if (successCount > 0 && failCount === 0) {
      setUploadSuccess(`${successCount} foto berhasil diupload.`);
    } else if (successCount > 0 && failCount > 0) {
      setUploadSuccess(`${successCount} foto berhasil diupload, ${failCount} foto gagal.`);
    } else {
      setUploadError('Upload foto gagal. Silakan cek file dan hak akses Anda.');
    }

    setIsUploading(false);
  };

  const handleDeletePhoto = async (photo: GalleryPhoto) => {
    const confirmed = window.confirm(`Hapus foto "${photo.name}" dari gallery ini?`);
    if (!confirmed) return;

    try {
      const result = await deleteGalleryPhoto(photo.id, photo.url);
      if (!result.success) {
        setUploadError(result.error || 'Gagal menghapus foto.');
        return;
      }

      setUploadSuccess('Foto berhasil dihapus.');
      await refreshPhotos();
    } catch (err) {
      console.error('[AdminGalleryDetailPage] Gagal delete photo:', err);
      setUploadError('Terjadi kesalahan saat menghapus foto.');
    }
  };

  const stats = useMemo(() => ({
    totalPhotos: photos.length,
    coverPhoto: gallery?.coverPhoto || photos[0]?.url || null,
  }), [gallery, photos]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-[#111827]" />
          <p className="text-sm text-[#6B7280]">Memuat detail gallery...</p>
        </div>
      </div>
    );
  }

  if (error || !gallery) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="mb-2 text-xl font-bold text-[#111827]">Gallery tidak ditemukan</h2>
        <p className="mb-6 text-sm text-[#6B7280]">Data gallery yang Anda cari tidak tersedia atau telah dihapus.</p>
        <Link href="/admin/gallery">
          <Button className="h-11 rounded-xl bg-[#111827] text-sm font-semibold text-white hover:bg-[#111827]/90">
            Kembali ke Galeri Admin
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 pb-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/admin/gallery" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#6B7280] transition-colors hover:text-[#111827]">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Galeri Admin
          </Link>
          <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">{gallery.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isEditing ? (
            <button
              onClick={handleEditToggle}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#FAFAFA]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Gallery
            </button>
          ) : (
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#111827]/90 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </button>
          )}
          {isEditing && (
            <button
              onClick={() => {
                setIsEditing(false);
                setFormError(null);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#FAFAFA]"
            >
              <X className="h-3.5 w-3.5" />
              Batal
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {isDeleting ? 'Menghapus...' : 'Hapus Gallery'}
          </button>
        </div>
      </div>

      {isEditing && (
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-[#111827]">Edit Gallery</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Nama Gallery</label>
              <Input value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} className="h-11 rounded-xl border-[#E5E7EB] bg-white text-sm focus-visible:ring-[#D4AF37]" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Kategori</label>
              <select
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] outline-none"
              >
                {GALLERY_CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Fotografer</label>
              <Input value={form.photographer} onChange={(e) => setForm((prev) => ({ ...prev, photographer: e.target.value }))} className="h-11 rounded-xl border-[#E5E7EB] bg-white text-sm focus-visible:ring-[#D4AF37]" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as 'proses' | 'siap_diunduh' | 'selesai' }))}
                className="h-11 w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] outline-none"
              >
                <option value="proses">Proses</option>
                <option value="siap_diunduh">Siap Diunduh</option>
                <option value="selesai">Selesai</option>
              </select>
            </div>
          </div>
          {formError && <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{formError}</div>}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
            {stats.coverPhoto ? (
              <div className="h-48 sm:h-56 bg-cover bg-center" style={{ backgroundImage: `url(${stats.coverPhoto})` }} />
            ) : (
              <div className="flex h-48 sm:h-56 items-center justify-center bg-[#F9FAFB] text-[#9CA3AF]">
                <ImageIcon className="h-8 w-8 text-[#D4AF37]" />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#111827]">Status Gallery</h2>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[gallery.status] || 'bg-gray-50 text-gray-700 border border-gray-200'}`}>
                {STATUS_LABEL[gallery.status] || gallery.status}
              </span>
            </div>
            <div className="space-y-2.5 text-xs text-[#4B5563]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6B7280]">Jumlah Foto</span>
                <span className="font-semibold text-[#111827]">{stats.totalPhotos} foto</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6B7280]">Kategori</span>
                <span className="font-semibold text-[#111827]">{getGalleryCategoryLabel(gallery.category)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#6B7280]">Fotografer</span>
                <span className="font-semibold text-[#111827]">{gallery.photographer || '—'}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-[#111827]">Informasi Booking</h2>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">Customer</p>
                  <p className="mt-0.5 font-semibold text-[#111827]">{gallery.customerName}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Camera className="mt-0.5 h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">Paket</p>
                  <p className="mt-0.5 font-semibold text-[#111827]">{gallery.packageName}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarDays className="mt-0.5 h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">Tanggal Booking</p>
                  <p className="mt-0.5 font-semibold text-[#111827]">{gallery.bookingDate ? new Date(gallery.bookingDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">Booking Code</p>
                  <p className="mt-0.5 font-mono font-bold text-[#111827]">{gallery.bookingCode}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#111827]">Daftar Foto</h2>
          <div className="rounded-full bg-[#FAFAFA] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#6B7280]">
            {photos.length} foto
          </div>
        </div>

        <div className="mb-4 rounded-xl border border-dashed border-[#E5E7EB] bg-[#FAFAFA] p-3.5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-[#E5E7EB] text-[#111827] shrink-0">
                <ImagePlus className="h-4.5 w-4.5 text-[#D4AF37]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111827]">Upload Foto Gallery</p>
                <p className="text-[11px] text-[#6B7280]">JPG, JPEG, PNG, WEBP • Maksimal 10 MB per file</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#FAFAFA]">
                <Upload className="h-3.5 w-3.5 text-[#6B7280]" />
                Pilih Foto
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={handleFileSelection}
                />
              </label>
              <button
                type="button"
                onClick={handleUploadPhotos}
                disabled={isUploading || selectedFiles.length === 0}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#111827]/90 disabled:opacity-60 cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" />
                    Upload Foto
                  </>
                )}
              </button>
            </div>
          </div>

          {selectedFiles.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
              {selectedFiles.map((item) => (
                <div key={item.id} className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
                  <img src={item.preview} alt={item.file.name} className="h-20 w-full object-cover" />
                  <div className="truncate px-2 py-1 text-[10px] font-medium text-[#4B5563]">{item.file.name}</div>
                </div>
              ))}
            </div>
          )}

          {uploadError && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {uploadSuccess && (
            <div className="mt-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-700">
              {uploadSuccess}
            </div>
          )}
        </div>

        {photos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-[#FAFAFA] py-12 text-center">
            <ImageIcon className="mx-auto mb-2 h-7 w-7 text-[#D4AF37]" />
            <p className="text-xs text-[#6B7280]">Belum ada foto di gallery ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {photos.map((photo) => (
              <div key={photo.id} className="group overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#FAFAFA]">
                <div className="relative h-32 sm:h-36">
                  <div className="h-full w-full bg-cover bg-center transition-transform duration-300 group-hover:scale-105" style={{ backgroundImage: `url(${photo.url})` }} />
                  <button
                    type="button"
                    onClick={() => handleDeletePhoto(photo)}
                    className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-sm hover:bg-white cursor-pointer"
                    title="Hapus Foto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="p-2 space-y-0.5">
                  <p className="truncate text-xs font-bold text-[#111827]">{photo.name}</p>
                  <p className="text-[10px] text-[#9CA3AF]">{photo.createdAt ? new Date(photo.createdAt).toLocaleDateString('id-ID') : '—'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
