"use client";

import React, { useState, useEffect, use } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Download, Heart, Eye, X, Check, Share2, FileArchive, ShieldAlert, LoaderCircle } from 'lucide-react';
import { zipSync } from 'fflate';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogPortal,
  DialogOverlay,
} from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { getUserAlbumById, getAlbumPhotos, updateGalleryPhotoFavorite } from '@/services/galleryService';
import type { GalleryAlbum, GalleryPhoto } from '@/services/galleryService';

export default function AlbumDetailPage({ params }: { params: any }) {
  const { user } = useAuth();
  // Tipe dari galleryService — tidak lagi dari dummy-gallery
  const [album, setAlbum] = useState<GalleryAlbum | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState<boolean>(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [downloadingPhotoId, setDownloadingPhotoId] = useState<string | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [updatingFavoriteId, setUpdatingFavoriteId] = useState<string | null>(null);

  // Unwrap params Promise
  const resolvedParams = params && typeof params.then === 'function'
    ? use(params) as { id: string }
    : params as { id: string };

  const id = resolvedParams?.id;

  useEffect(() => {
    const currentUserId = user?.id;

    if (!currentUserId || !id) {
      setIsLoading(false);
      return;
    }

    async function loadAlbumAndPhotos() {
      if (!currentUserId || !id) return;

      try {
        setIsLoading(true);
        setPhotoError(null);

        // Langkah 1: Ambil album + validasi kepemilikan via bookings.user_id
        // getUserAlbumById mengembalikan null jika album bukan milik user ini
        const albumData = await getUserAlbumById(currentUserId, id);
        setAlbum(albumData);

        if (!albumData) {
          // Album tidak ditemukan atau bukan milik user — hentikan di sini
          return;
        }

        // Langkah 2: Ambil foto dari tabel gallery_photos
        // JANGAN gunakan albumData.photos karena kolom tersebut tidak ada di DB
        setIsLoadingPhotos(true);
        const photoData = await getAlbumPhotos(albumData.id, currentUserId);
        setPhotos(photoData); // [] jika belum ada foto
      } catch (err) {
        console.error('[AlbumDetailPage] Gagal mengambil data album:', err);
        setAlbum(null);
        setPhotoError('Gagal memuat foto. Silakan coba lagi.');
      } finally {
        setIsLoading(false);
        setIsLoadingPhotos(false);
      }
    }

    loadAlbumAndPhotos();
  }, [user, id]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#FAFAFA]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-[#111827] border-t-transparent" />
          <p className="text-sm text-[#6B7280]">Memuat album...</p>
        </div>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-[#111827] mb-2">Album Tidak Ditemukan atau Akses Ditolak</h2>
        <p className="text-sm text-[#6B7280] mb-6">Anda tidak memiliki akses ke album ini atau album telah dihapus.</p>
        <Link href="/dashboard/gallery">
          <Button className="bg-[#111827] hover:bg-[#111827]/90 text-white rounded-xl">
            Kembali ke Galeri Saya
          </Button>
        </Link>
      </div>
    );
  }

  const toggleFavorite = async (photoId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation(); // Prevent opening preview when clicking favorite icon on grid
    if (!album || updatingFavoriteId === photoId) return;

    const photo = photos.find((item) => item.id === photoId);
    if (!photo) return;

    const nextIsFavorite = !photo.isFavorite;
    setUpdatingFavoriteId(photoId);
    setPhotos((prev) => prev.map((item) =>
      item.id === photoId ? { ...item, isFavorite: nextIsFavorite } : item
    ));
    setSelectedPhoto((prev) => prev?.id === photoId ? { ...prev, isFavorite: nextIsFavorite } : prev);

    const result = await updateGalleryPhotoFavorite(user?.id || '', album.id, photoId, nextIsFavorite);
    if (!result.success) {
      setPhotos((prev) => prev.map((item) =>
        item.id === photoId ? { ...item, isFavorite: !nextIsFavorite } : item
      ));
      setSelectedPhoto((prev) => prev?.id === photoId ? { ...prev, isFavorite: !nextIsFavorite } : prev);
      triggerToast('Favorite gagal diperbarui. Coba lagi.');
    } else {
      triggerToast(nextIsFavorite ? 'Foto ditambahkan ke favorit.' : 'Foto dihapus dari favorit.');
    }
    setUpdatingFavoriteId(null);
  };

  const triggerToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  /**
   * Download satu foto menggunakan URL nyata dari gallery_photos.
   * Menggunakan anchor tag + download attribute untuk trigger browser download.
   * Jika URL tidak tersedia, tampilkan pesan error.
   */
  const getDownloadName = (photo: GalleryPhoto) => {
    const name = photo.name?.trim();
    if (name) return name;

    try {
      const pathname = new URL(photo.url).pathname;
      return decodeURIComponent(pathname.split('/').pop() || `foto-${photo.id}`);
    } catch {
      return `foto-${photo.id}`;
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(objectUrl);
  };

  const handleDownload = async (photo: GalleryPhoto, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!photo.url) {
      triggerToast('URL foto tidak tersedia untuk diunduh.');
      return;
    }
    if (downloadingPhotoId) return;

    setDownloadingPhotoId(photo.id);
    try {
      const response = await fetch(photo.url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      downloadBlob(blob, getDownloadName(photo));
      triggerToast(`Mengunduh: ${getDownloadName(photo)}`);
    } catch (error) {
      console.error('[AlbumDetailPage] Gagal mengunduh foto:', error);
      triggerToast('Foto gagal diunduh. Coba lagi.');
    } finally {
      setDownloadingPhotoId(null);
    }
  };

  const handleDownloadZip = async () => {
    if (isDownloadingZip) return;
    if (photos.length === 0) {
      triggerToast('Album belum memiliki foto yang dapat diunduh.');
      return;
    }

    setIsDownloadingZip(true);
    try {
      const entries = await Promise.all(photos.map(async (photo) => {
        try {
          const response = await fetch(photo.url);
          if (!response.ok) return null;
          return { name: getDownloadName(photo), data: new Uint8Array(await response.arrayBuffer()) };
        } catch (error) {
          console.error(`[AlbumDetailPage] Gagal mengambil foto ${photo.id} untuk ZIP:`, error);
          return null;
        }
      }));

      const files: Record<string, Uint8Array> = {};
      let downloadedCount = 0;
      entries.forEach((entry, index) => {
        if (!entry) return;
        downloadedCount += 1;
        const baseName = entry.name || `foto-${index + 1}`;
        let filename = baseName;
        let suffix = 2;
        while (files[filename]) {
          const extensionIndex = baseName.lastIndexOf('.');
          filename = extensionIndex > 0
            ? `${baseName.slice(0, extensionIndex)}-${suffix}${baseName.slice(extensionIndex)}`
            : `${baseName}-${suffix}`;
          suffix += 1;
        }
        files[filename] = entry.data;
      });

      if (downloadedCount === 0) throw new Error('Tidak ada foto yang berhasil diambil.');
      const archive = zipSync(files, { level: 6 });
      downloadBlob(new Blob([archive], { type: 'application/zip' }), `Frame-Studio-${album.name}.zip`);
      triggerToast(downloadedCount === photos.length
        ? 'Album ZIP berhasil dibuat.'
        : `${downloadedCount} foto masuk ke ZIP; sebagian foto gagal diambil.`);
    } catch (error) {
      console.error('[AlbumDetailPage] Gagal membuat ZIP album:', error);
      triggerToast('Album ZIP gagal dibuat. Coba lagi.');
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const handleShareAlbum = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href)
        .then(() => triggerToast('Link album berhasil disalin!'))
        .catch(() => triggerToast('Gagal menyalin link. Coba lagi.'));
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };


  return (
    <div className="flex flex-col gap-8 pb-16 relative">
      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <Link
            href="/dashboard/gallery"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#6B7280] transition-colors hover:text-[#111827]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Galeri Saya
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">{album.name}</h1>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold self-start sm:self-auto ${
                album.status === 'proses'
                  ? 'bg-amber-100 text-amber-700'
                  : album.status === 'siap_diunduh'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {album.status === 'proses' ? 'Sedang Diproses' : album.status === 'siap_diunduh' ? 'Siap Diunduh' : 'Selesai'}
            </span>
          </div>
          {/* Metadata album — semua berasal dari GalleryAlbum Supabase */}
          <p className="mt-1 text-sm text-[#6B7280] flex flex-wrap gap-2 items-center">
            {/* createdAt diformat ke tanggal Indonesia */}
            <span>
              {album.createdAt
                ? new Date(album.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric', month: 'long', year: 'numeric',
                  })
                : '—'}
            </span>
            <span>&bull;</span>
            <span>{photos.length} Foto</span>
            <span>&bull;</span>
            {/* paketName tidak ada di GalleryAlbum — tampilkan category sebagai gantinya */}
            <span className="capitalize">{album.category}</span>
            {album.fotografer && (
              <>
                <span>&bull;</span>
                <span>{album.fotografer}</span>
              </>
            )}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Button
            onClick={handleShareAlbum}
            variant="outline"
            className="w-full sm:w-auto h-11 gap-2 rounded-xl border-[#E5E7EB] text-[#111827] font-semibold text-sm hover:bg-[#FAFAFA]"
          >
            <Share2 className="h-4 w-4" />
            Salin Link Album
          </Button>
          <Button
            onClick={handleDownloadZip}
            disabled={isDownloadingZip}
            className="w-full sm:w-auto h-11 gap-2 rounded-xl bg-[#111827] text-white font-semibold text-sm hover:bg-[#111827]/90 transition-shadow hover:shadow-md"
          >
            {isDownloadingZip ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileArchive className="h-4 w-4" />}
            {isDownloadingZip ? 'Membuat ZIP...' : 'Download Album ZIP'}
          </Button>
        </div>
      </motion.div>

      {/* ── Progress Timeline — field `progress` tidak ada di GalleryAlbum Supabase ── */}
      {/* Progress ditampilkan berdasarkan status album */}
      {album.status === 'proses' && (
        <div className="rounded-2xl border border-amber-100 bg-amber-50/60 px-5 py-4">
          <p className="text-sm font-medium text-amber-700">
            📸 Album ini sedang dalam proses pemotretan dan editing.
            Foto akan segera diunggah oleh fotografer.
          </p>
        </div>
      )}

      {/* ── Photos Grid — sumber: tabel gallery_photos via getAlbumPhotos() ── */}
      {isLoadingPhotos ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-square rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : photoError ? (
        <div className="rounded-3xl border border-red-100 bg-red-50/60 py-16 text-center">
          <p className="text-sm font-medium text-red-700">{photoError}</p>
        </div>
      ) : photos.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          {photos.map((photo, index) => (
            <motion.div
              key={photo.id}
              variants={itemVariants}
              onClick={() => setSelectedPhoto(photo)}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-gray-100 cursor-pointer shadow-sm hover:shadow-md hover:border-[#D4AF37] border border-transparent transition-all duration-300"
            >
              <img
                src={photo.url}
                alt={photo.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Hover Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 p-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="grid w-full max-w-[148px] grid-cols-3 gap-2">
                {/* Preview Button */}
                <button
                  className="flex h-9 min-w-0 w-full items-center justify-center rounded-full bg-white text-[#111827] transition-colors hover:bg-[#FAFAFA]"
                  title="Lihat"
                  aria-label={`Lihat ${photo.name}`}
                >
                  <Eye className="h-4 w-4" />
                </button>

                {/* Download Button — menggunakan photo.url dari gallery_photos */}
                <button
                  onClick={(e) => handleDownload(photo, e)}
                  disabled={downloadingPhotoId === photo.id}
                  className="flex h-9 min-w-0 w-full items-center justify-center rounded-full bg-white text-[#111827] transition-colors hover:bg-[#FAFAFA] disabled:cursor-wait disabled:opacity-70"
                  title="Download"
                  aria-label={`Download ${photo.name}`}
                >
                  {downloadingPhotoId === photo.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                </button>

                {/* Favorite Button — isFavorite dari data Supabase */}
                <button
                  onClick={(e) => toggleFavorite(photo.id, e)}
                  disabled={updatingFavoriteId === photo.id}
                  className="flex h-9 min-w-0 w-full items-center justify-center rounded-full bg-white text-[#D4AF37] transition-colors hover:bg-[#FAFAFA] disabled:cursor-wait disabled:opacity-70"
                  title={photo.isFavorite ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}
                  aria-label={photo.isFavorite ? `Hapus ${photo.name} dari favorit` : `Tambah ${photo.name} ke favorit`}
                >
                  {updatingFavoriteId === photo.id
                    ? <LoaderCircle className="h-4 w-4 animate-spin" />
                    : <Heart className={`h-4 w-4 ${photo.isFavorite ? 'fill-[#D4AF37]' : ''}`} />}
                </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        // Empty state — album belum memiliki foto di gallery_photos
        <div className="rounded-3xl border border-dashed border-[#E5E7EB] bg-white py-24 text-center">
          <p className="text-sm text-[#9CA3AF]">
            {album.status === 'proses'
              ? 'Album ini sedang diproses. Hasil foto akan segera tampil di sini.'
              : 'Belum ada foto dalam album ini.'}
          </p>
        </div>
      )}

      {/* ── SECTION TERAKHIR: CTA KECIL ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="rounded-[32px] border border-[#E5E7EB] bg-[#111827] p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-sm mt-8"
      >
        <div className="absolute inset-0 bg-[#D4AF37]/5 blur-[80px] rounded-full pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h3 className="text-lg font-bold sm:text-xl">Masih ingin mengabadikan momen lainnya?</h3>
            <p className="text-sm text-[#9CA3AF] mt-1">Dapatkan penawaran paket foto terbaik berikutnya bersama kami.</p>
          </div>
          <Link href="/booking" className="w-full sm:w-auto">
            <Button className="w-full h-11 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-[#111827] font-semibold text-sm rounded-xl transition-shadow hover:shadow-md">
              Booking Baru
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* ── Dialog Preview Foto (using shadcn dialog & base-ui primitive backdrop) ── */}
      <Dialog open={selectedPhoto !== null} onOpenChange={(open) => !open && setSelectedPhoto(null)}>
        <DialogPortal>
          <DialogOverlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" />
          <DialogContent 
            className="fixed left-[50%] top-[50%] z-50 flex max-h-[92vh] w-[92vw] !max-w-[1100px] translate-x-[-50%] translate-y-[-50%] flex-col overflow-y-auto overflow-x-hidden rounded-2xl border border-white/10 bg-[#111827] p-4 text-white shadow-xl outline-none sm:p-6"
            showCloseButton={false}
          >
            {/* Modal Image container */}
            <div className="relative flex min-h-[12rem] w-full items-center justify-center overflow-hidden rounded-xl bg-[#080b12] px-1 py-1 sm:px-2 sm:py-2">
              {selectedPhoto && (
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.name}
                  className="block max-h-[min(44vh,700px)] max-w-full object-contain sm:max-h-[min(68vh,700px)]"
                />
              )}
            </div>

            {/* Modal Footer / Actions */}
            <div className="mt-5 flex min-w-0 flex-col gap-4 px-1">
              <div className="min-w-0 space-y-1">
                <p className="truncate text-base font-semibold leading-snug text-white" title={selectedPhoto?.name}>
                  {selectedPhoto?.name}
                </p>
                <p className="text-xs text-[#9CA3AF]">JPEG &bull; Resolusi Tinggi</p>
              </div>

              <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:flex-nowrap">
                {/* Download — menggunakan photo.url dari gallery_photos */}
                <Button
                  onClick={() => selectedPhoto && handleDownload(selectedPhoto)}
                  disabled={!selectedPhoto || downloadingPhotoId === selectedPhoto.id}
                  className="h-11 min-w-0 flex-1 basis-[9.5rem] gap-2 rounded-xl border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-wait disabled:opacity-70 sm:w-[10.5rem] sm:flex-none"
                >
                  {selectedPhoto && downloadingPhotoId === selectedPhoto.id
                    ? <LoaderCircle className="h-4 w-4 animate-spin" />
                    : <Download className="h-4 w-4" />}
                  {selectedPhoto && downloadingPhotoId === selectedPhoto.id ? 'Mengunduh...' : 'Download'}
                </Button>

                {/* Favorite */}
                <Button
                  onClick={() => selectedPhoto && toggleFavorite(selectedPhoto.id)}
                  disabled={!selectedPhoto || updatingFavoriteId === selectedPhoto.id}
                  variant="outline"
                  className="h-11 min-w-0 flex-1 basis-[9.5rem] gap-2 rounded-xl border-white/20 bg-transparent px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-[10rem] sm:flex-none"
                >
                  {selectedPhoto && updatingFavoriteId === selectedPhoto.id
                    ? <LoaderCircle className="h-4 w-4 animate-spin text-[#D4AF37]" />
                    : <Heart className={`h-4 w-4 text-[#D4AF37] ${selectedPhoto?.isFavorite ? 'fill-[#D4AF37]' : ''}`} />}
                  {selectedPhoto?.isFavorite ? 'Disukai' : 'Favorit'}
                </Button>

                {/* Close */}
                <Button
                  onClick={() => setSelectedPhoto(null)}
                  variant="outline"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-white/20 bg-transparent p-0 text-white transition-colors hover:bg-white/10"
                  aria-label="Tutup preview"
                  title="Tutup preview"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </DialogContent>
        </DialogPortal>
      </Dialog>

      {/* ── Toast Notification (Framer Motion) ── */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-6 right-6 z-[100] flex items-center gap-2.5 rounded-2xl bg-white border border-[#E5E7EB] px-5 py-3.5 shadow-lg text-[#111827]"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-50">
              <Check className="h-3.5 w-3.5 text-green-600" strokeWidth={3} />
            </div>
            <span className="text-sm font-semibold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
