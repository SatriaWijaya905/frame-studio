"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Download, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GalleryStats from '@/components/dashboard/gallery/GalleryStats';
import GalleryFilter from '@/components/dashboard/gallery/GalleryFilter';
import AlbumCard from '@/components/dashboard/gallery/AlbumCard';
import { useAuth } from '@/context/AuthContext';
import { getUserGalleries } from '@/services/galleryService';
import type { GalleryAlbum } from '@/services/galleryService';

export default function GalleryPage() {
  const { user } = useAuth();
  // Tipe GalleryAlbum berasal dari galleryService — bukan dummy-gallery
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const currentUserId = user?.id;

    if (!currentUserId) {
      // User belum login — jangan tampilkan apapun, cukup hentikan loading
      setIsLoading(false);
      return;
    }

    async function loadUserGalleries() {
      if (!currentUserId) return;

      try {
        setIsLoading(true);
        setError(null);
        // getUserGalleries sudah memfilter berdasarkan bookings.user_id
        // sehingga customer hanya mendapat gallery miliknya sendiri
        const data = await getUserGalleries(currentUserId);
        setAlbums(data); // data = [] jika customer belum punya gallery
      } catch (err) {
        console.error('[GalleryPage] Gagal memuat galeri:', err);
        // Jangan fallback ke dummy data — tampilkan error state
        setError('Gagal memuat data galeri. Silakan coba lagi.');
        setAlbums([]);
      } finally {
        setIsLoading(false);
      }
    }

    loadUserGalleries();
  }, [user]);

  // Statistik dihitung dari data Supabase — tidak ada angka hardcoded
  const totalAlbums = albums.length;
  // photoCount di setiap GalleryAlbum sudah dihitung dari tabel gallery_photos di service
  const totalPhotos = albums.reduce((sum, a) => sum + (a.photoCount ?? 0), 0);
  // Album terbaru = album pertama (sudah diurut created_at DESC oleh service)
  const latestAlbum = albums.length > 0 ? albums[0].name : 'Belum ada album';
  // Album yang sudah/siap diunduh
  const downloadedCount = albums.filter(
    (a) => a.status === 'selesai' || a.status === 'siap_diunduh'
  ).length;

  const filteredAlbums = albums.filter((album) => {
    const categoryMatch = activeCategory === 'all' || album.category === activeCategory;
    const searchMatch = album.name.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const handleDownloadAll = () => {
    if (albums.length === 0 || totalPhotos === 0) {
      alert("Belum ada foto yang dapat diunduh.");
      return;
    }
    alert("Proses download semua album dimulai...");
  };

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Error State — tampil jika Supabase gagal, tidak ada fallback dummy */}
      {error && (
        <div className="rounded-2xl border border-red-100 bg-red-50/60 px-5 py-4 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button
            onClick={() => user && getUserGalleries(user.id)
              .then(setAlbums)
              .catch(() => {})
            }
            className="mt-2 text-xs font-semibold text-red-600 underline underline-offset-2 hover:text-red-800"
          >
            Coba lagi
          </button>
        </div>
      )}
      {/* SECTION 1: HEADER */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">Galeri Saya</h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Lihat, pilih, dan unduh hasil pemotretan Anda dengan mudah.
          </p>
        </div>
        <Button
          onClick={handleDownloadAll}
          className="self-start sm:self-auto h-11 gap-2 rounded-xl bg-[#111827] text-sm font-semibold text-white transition-shadow hover:bg-[#111827] hover:shadow-md"
        >
          <Download className="h-4 w-4" />
          Download Semua
        </Button>
      </motion.div>

      {/* SECTION 2: STATISTIK */}
      <GalleryStats
        totalAlbums={totalAlbums}
        totalPhotos={totalPhotos}
        latestAlbum={latestAlbum}
        downloadedCount={downloadedCount}
        isLoading={isLoading}
      />

      {/* SECTION 3: FILTER */}
      <GalleryFilter
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* SECTION 4: GRID ALBUM */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-3xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : albums.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E5E7EB] bg-white py-20 px-6 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#FAFAFA] text-[#D4AF37]">
            <ImageIcon className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-[#111827]">Belum Ada Galeri</h3>
          <p className="mt-2 text-sm text-[#6B7280] max-w-md mx-auto">
            Galeri hasil pemotretan Anda akan muncul di sini setelah sesi foto selesai.
          </p>
        </div>
      ) : filteredAlbums.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAlbums.map((album, index) => (
            <AlbumCard key={album.id} album={album} index={index} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[#E5E7EB] bg-white py-16 px-6 text-center">
          <p className="text-sm text-[#6B7280]">Tidak ada album yang sesuai dengan pencarian atau filter Anda.</p>
        </div>
      )}

      {/* SECTION TERAKHIR: CTA KECIL */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="rounded-[32px] border border-[#E5E7EB] bg-[#111827] p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-sm"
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
    </div>
  );
}
