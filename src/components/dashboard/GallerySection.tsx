"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ImageIcon } from 'lucide-react';
import Link from 'next/link';

interface GallerySectionProps {
  photos?: string[];
  isLoading?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.4
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function GallerySection({ photos = [], isLoading = false }: GallerySectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#111827]">Galeri Saya</h3>
          <p className="text-sm text-[#6B7280]">Preview foto terbaru Anda</p>
        </div>
        <Link href="/dashboard/gallery">
          <button className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAFAFA] text-[#111827] transition-shadow hover:shadow-md">
            <ImageIcon className="h-5 w-5" />
          </button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-square rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : photos.length > 0 ? (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-4 md:grid-cols-4"
        >
          {photos.map((photo, index) => (
            <motion.div 
              key={index}
              variants={itemVariants}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-gray-100 transition-shadow duration-300 hover:shadow-lg"
            >
              <img 
                src={photo} 
                alt={`Gallery ${index + 1}`} 
                className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
              />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-[#FAFAFA] py-12 px-4 text-center">
          <p className="text-sm text-[#6B7280]">Belum ada foto galeri. Foto hasil sesi Anda akan tampil di sini setelah selesai.</p>
        </div>
      )}
    </motion.div>
  );
}
