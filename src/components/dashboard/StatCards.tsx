import React from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, CalendarDays, ImageIcon, Wallet } from 'lucide-react';
import { formatIDR } from '@/services/packageService';
import type { Booking } from '@/utils/bookingMapper';

interface Props {
  bookings?: Booking[];
  galleryCount?: number;
  isLoadingGallery?: boolean;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function StatCards({ 
  bookings = [], 
  galleryCount = 0,
  isLoadingGallery = false 
}: Props) {
  // 1. Booking Aktif: Status 'Dikonfirmasi' saja (belum expired)
  const activeCount = bookings.filter(b => b.status === 'Dikonfirmasi').length;
  
  // 2. Total Booking: semua kecuali expired (agar tidak menghitung slot yang gagal)
  const totalCount = bookings.filter(b => b.status !== 'expired').length;
  
  // 3. Galeri Saya (from real user gallery data, default 0)
  const safeGalleryCount = typeof galleryCount === 'number' ? galleryCount : 0;
  
  // 4. Total Pengeluaran: Sum of prices for Lunas or DP 50% paid (exclude expired)
  const totalSpendingRaw = bookings
    .filter(b => (b.paymentStatus === 'Lunas' || b.paymentStatus === 'DP Dibayar' || b.paymentStatus === 'DP 50%') && b.status !== 'expired')
    .reduce((sum, b) => {
      // If DP 50%, only sum the DP portion, else sum the full package price
      const amount = b.paymentStatus === 'DP Dibayar' || b.paymentStatus === 'DP 50%' ? b.dpRaw : b.priceRaw;
      return sum + amount;
    }, 0);
  
  // Format total spending: e.g. Rp 5.500.000 or Rp 15.400.000. If 0, show Rp 0.
  const formattedSpending = formatIDR(totalSpendingRaw);

  const stats = [
    {
      title: "Booking Aktif",
      value: activeCount.toString(),
      icon: CalendarCheck,
      description: "Sesi foto mendatang",
      isLoading: false
    },
    {
      title: "Total Booking",
      value: totalCount.toString(),
      icon: CalendarDays,
      description: "Sejak bergabung",
      isLoading: false
    },
    {
      title: "Galeri Saya",
      value: safeGalleryCount.toString(),
      icon: ImageIcon,
      description: "Album foto tersedia",
      isLoading: isLoadingGallery
    },
    {
      title: "Total Pengeluaran",
      value: formattedSpending,
      icon: Wallet,
      description: "Total transaksi",
      isLoading: false
    }
  ];

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
    >
      {stats.map((stat, index) => (
        <motion.div 
          key={index}
          variants={itemVariants}
          className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#6B7280]">{stat.title}</p>
              {stat.isLoading ? (
                <div className="mt-2 h-9 w-12 animate-pulse rounded-lg bg-gray-200" />
              ) : (
                <h3 className="mt-2 text-3xl font-bold text-[#111827]">{stat.value}</h3>
              )}
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FAFAFA]">
              <stat.icon className="h-6 w-6 text-[#D4AF37]" />
            </div>
          </div>
          <p className="mt-4 text-xs text-[#6B7280]">{stat.description}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}
