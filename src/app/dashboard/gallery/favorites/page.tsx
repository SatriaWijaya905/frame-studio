"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Download, Heart, ImageIcon, LoaderCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogOverlay, DialogPortal } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import {
  getUserFavoritePhotos,
  updateGalleryPhotoFavorite,
} from '@/services/galleryService';
import type { FavoriteGalleryGroup, FavoritePhoto } from '@/services/galleryService';

export default function FavoriteGalleryPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [groups, setGroups] = useState<FavoriteGalleryGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<FavoritePhoto | null>(null);
  const [updatingFavoriteId, setUpdatingFavoriteId] = useState<string | null>(null);
  const [downloadingPhotoId, setDownloadingPhotoId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const favoriteCount = groups.reduce((total, group) => total + group.photos.length, 0);

  useEffect(() => {
    const currentUserId = user?.id;
    if (!currentUserId) return;
    const authenticatedUserId: string = currentUserId;

    async function loadFavorites() {
      try {
        setGroups(await getUserFavoritePhotos(authenticatedUserId));
        setError(null);
      } catch (loadError) {
        console.error('[FavoriteGalleryPage] Gagal memuat foto favorit:', loadError);
        setError('Gagal memuat foto favorit. Silakan coba lagi.');
      } finally {
        setIsLoading(false);
      }
    }

    void loadFavorites();
  }, [user]);
  const isPageLoading = isAuthLoading || (Boolean(user) && isLoading);

  const triggerToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(null), 3000);
  };

  const removePhotoFromGroups = (photoId: string) => {
    setGroups((currentGroups) => currentGroups
      .map((group) => ({
        ...group,
        photos: group.photos.filter((photo) => photo.id !== photoId),
      }))
      .filter((group) => group.photos.length > 0));
  };

  const handleRemoveFavorite = async (photo: FavoritePhoto, event?: React.MouseEvent) => {
    event?.stopPropagation();
    if (!user?.id || updatingFavoriteId === photo.id) return;

    setUpdatingFavoriteId(photo.id);
    const result = await updateGalleryPhotoFavorite(user.id, photo.galleryId, photo.id, false);
    if (result.success) {
      removePhotoFromGroups(photo.id);
      setSelectedPhoto(null);
      triggerToast('Foto dihapus dari favorit.');
    } else {
      triggerToast('Favorite gagal dihapus. Coba lagi.');
    }
    setUpdatingFavoriteId(null);
  };

  const getDownloadName = (photo: FavoritePhoto) => photo.name?.trim() || `foto-${photo.id}`;

  const handleDownload = async (photo: FavoritePhoto) => {
    if (downloadingPhotoId) return;
    setDownloadingPhotoId(photo.id);
    try {
      const response = await fetch(photo.url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = getDownloadName(photo);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      triggerToast(`Mengunduh: ${getDownloadName(photo)}`);
    } catch (downloadError) {
      console.error('[FavoriteGalleryPage] Gagal mengunduh foto:', downloadError);
      triggerToast('Foto gagal diunduh. Coba lagi.');
    } finally {
      setDownloadingPhotoId(null);
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/dashboard/gallery" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#6B7280] hover:text-[#111827]">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Galeri Saya
          </Link>
          <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">Foto Favorit</h1>
          <p className="mt-1 text-sm text-[#6B7280]">Foto yang Anda tandai sebagai favorit.</p>
        </div>
        {!isPageLoading && !error && favoriteCount > 0 && (
          <p className="text-sm font-semibold text-[#6B7280]">{favoriteCount} Foto Favorit</p>
        )}
      </div>

      {isPageLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => <div key={item} className="aspect-square animate-pulse rounded-2xl bg-gray-100" />)}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50/60 px-5 py-12 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E5E7EB] bg-white px-6 py-20 text-center">
          <ImageIcon className="mx-auto mb-4 h-8 w-8 text-[#D4AF37]" />
          <h2 className="text-lg font-bold text-[#111827]">Belum Ada Foto Favorit</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6B7280]">Foto yang Anda tandai sebagai favorit akan muncul di sini.</p>
          <Link href="/dashboard/gallery" className="mt-6 inline-flex">
            <Button className="h-10 rounded-xl bg-[#111827] px-5 text-sm font-semibold text-white hover:bg-[#111827]/90">Jelajahi Galeri</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {groups.map((group) => (
            <section key={group.galleryId}>
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[#111827]">{group.galleryName}</h2>
                  <p className="mt-1 text-sm text-[#6B7280]">{group.photos.length} foto favorit</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {group.photos.map((photo) => (
                  <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
                    <button type="button" onClick={() => setSelectedPhoto(photo)} className="absolute inset-0 z-0 h-full w-full cursor-pointer">
                      <img src={photo.url} alt={photo.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </button>
                    <button
                      type="button"
                      onClick={(event) => handleRemoveFavorite(photo, event)}
                      disabled={updatingFavoriteId === photo.id}
                      aria-label={`Hapus ${photo.name} dari favorit`}
                      title="Hapus dari favorit"
                      className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-[#111827]/75 text-[#D4AF37] backdrop-blur-sm transition-colors hover:bg-[#111827] disabled:opacity-70"
                    >
                      {updatingFavoriteId === photo.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Heart className="h-4 w-4 fill-[#D4AF37]" />}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Dialog open={selectedPhoto !== null} onOpenChange={(open) => !open && setSelectedPhoto(null)}>
        <DialogPortal>
          <DialogOverlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" />
          <DialogContent className="fixed left-1/2 top-1/2 z-50 flex max-h-[92vh] w-[92vw] !max-w-[1100px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto overflow-x-hidden rounded-2xl border border-white/10 bg-[#111827] p-4 text-white shadow-xl outline-none sm:p-6" showCloseButton={false}>
            <div className="relative flex min-h-[12rem] w-full items-center justify-center overflow-hidden rounded-xl bg-[#080b12] px-1 py-1 sm:px-2 sm:py-2">
              {selectedPhoto && <img src={selectedPhoto.url} alt={selectedPhoto.name} className="block max-h-[min(44vh,700px)] max-w-full object-contain sm:max-h-[min(68vh,700px)]" />}
            </div>
            <div className="mt-5 flex min-w-0 flex-col gap-4 px-1">
              <div className="min-w-0 space-y-1">
                <p className="truncate text-base font-semibold leading-snug" title={selectedPhoto?.name}>{selectedPhoto?.name}</p>
                <p className="text-xs text-[#9CA3AF]">JPEG &bull; Resolusi Tinggi</p>
              </div>
              <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:flex-nowrap">
                <Button onClick={() => selectedPhoto && handleDownload(selectedPhoto)} disabled={!selectedPhoto || downloadingPhotoId === selectedPhoto.id} className="h-11 min-w-0 flex-1 basis-[9.5rem] gap-2 rounded-xl border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/10 sm:w-[10.5rem] sm:flex-none">
                  {selectedPhoto && downloadingPhotoId === selectedPhoto.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  {selectedPhoto && downloadingPhotoId === selectedPhoto.id ? 'Mengunduh...' : 'Download'}
                </Button>
                <Button onClick={() => selectedPhoto && handleRemoveFavorite(selectedPhoto)} disabled={!selectedPhoto || updatingFavoriteId === selectedPhoto.id} variant="outline" className="h-11 min-w-0 flex-1 basis-[9.5rem] gap-2 rounded-xl border-white/20 bg-transparent px-4 text-sm font-semibold text-white hover:bg-white/10 sm:w-[10rem] sm:flex-none">
                  {selectedPhoto && updatingFavoriteId === selectedPhoto.id ? <LoaderCircle className="h-4 w-4 animate-spin text-[#D4AF37]" /> : <Heart className="h-4 w-4 fill-[#D4AF37] text-[#D4AF37]" />}
                  Favorit
                </Button>
                <Button onClick={() => setSelectedPhoto(null)} variant="outline" aria-label="Tutup preview" title="Tutup preview" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-white/20 bg-transparent p-0 text-white hover:bg-white/10">
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </DialogContent>
        </DialogPortal>
      </Dialog>

      <AnimatePresence>
        {toastMessage && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="fixed bottom-6 right-6 z-[100] rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm font-semibold text-[#111827] shadow-lg">
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}