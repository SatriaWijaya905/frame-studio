"use client";

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Calendar, Image as ImageIcon } from 'lucide-react';
// Tipe GalleryAlbum dari galleryService — tidak menggunakan dummy-gallery
import type { GalleryAlbum } from '@/services/galleryService';

interface Props {
  album: GalleryAlbum;
  index: number;
}

export default function AlbumCard({ album, index }: Props) {
  // Format tanggal dari createdAt (ISO string) ke format Indonesia
  const formattedDate = album.createdAt
    ? new Date(album.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: "easeOut" }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-sm hover:shadow-md hover:border-[#D4AF37] transition-all duration-300 cursor-pointer"
    >
      <Link href={`/dashboard/gallery/${album.id}`} className="flex flex-col h-full">
        {/* Cover Photo — tampilkan placeholder jika coverPhoto null */}
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-gray-100">
          {album.coverPhoto ? (
            <img
              src={album.coverPhoto}
              alt={album.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            // Placeholder jika belum ada cover photo dari Supabase
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F9F6EF] to-[#F3EDD8]">
              <ImageIcon className="h-10 w-10 text-[#D4AF37]/40" />
            </div>
          )}
          <div className="absolute left-4 top-4">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-md ${
                album.status === 'proses'
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                  : album.status === 'siap_diunduh'
                  ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                  : 'bg-green-500/10 text-green-500 border border-green-500/20'
              }`}
            >
              {album.status === 'proses' ? 'Sedang Diproses' : album.status === 'siap_diunduh' ? 'Siap Diunduh' : 'Selesai'}
            </span>
          </div>
        </div>

        {/* Card Content */}
        <div className="flex flex-1 flex-col p-6">
          <h3 className="text-base font-bold text-[#111827] line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
            {album.name}
          </h3>

          <div className="mt-4 flex items-center justify-between text-xs text-[#6B7280]">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#D4AF37]" />
              {/* createdAt diformat ke tanggal Indonesia — bukan field lama dummy */}
              <span>{formattedDate}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ImageIcon className="h-4 w-4 text-[#D4AF37]" />
              {/* photoCount dihitung dari gallery_photos di service, bukan hardcoded */}
              <span>{album.photoCount} Foto</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
