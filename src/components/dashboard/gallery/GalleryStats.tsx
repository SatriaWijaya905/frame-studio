"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { FolderHeart, Image, FolderUp, CheckSquare } from 'lucide-react';

interface GalleryStatsProps {
  totalAlbums?: number;
  totalPhotos?: number;
  latestAlbum?: string;
  downloadedCount?: number;
  isLoading?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function GalleryStats({
  totalAlbums = 0,
  totalPhotos = 0,
  latestAlbum = "Belum ada album",
  downloadedCount = 0,
  isLoading = false
}: GalleryStatsProps) {
  const stats = [
    {
      title: "Total Album",
      value: totalAlbums.toString(),
      icon: FolderHeart,
      description: "Album terdaftar"
    },
    {
      title: "Total Foto",
      value: totalPhotos.toString(),
      icon: Image,
      description: "Foto resolusi tinggi"
    },
    {
      title: "Album Terbaru",
      value: latestAlbum,
      tooltip: latestAlbum,
      icon: FolderUp,
      description: "Terakhir diperbarui"
    },
    {
      title: "Sudah Diunduh",
      value: downloadedCount.toString(),
      icon: CheckSquare,
      description: "Album berhasil diunduh"
    }
  ];

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      {stats.map((stat, index) => (
        <motion.div 
          key={index}
          variants={itemVariants}
          className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#6B7280]">{stat.title}</p>
              {isLoading ? (
                <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-gray-200" />
              ) : (
                <h3 
                  className="mt-2 text-xl sm:text-2xl lg:text-3xl font-bold text-[#111827] truncate max-w-[120px] sm:max-w-none"
                  title={stat.tooltip}
                >
                  {stat.value}
                </h3>
              )}
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FAFAFA]">
              <stat.icon className="h-5 w-5 text-[#D4AF37]" />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#6B7280]">{stat.description}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
