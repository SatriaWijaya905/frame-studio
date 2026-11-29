"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Clock4, CheckCircle2, LayoutList } from 'lucide-react';
import type { Booking } from '@/utils/bookingMapper';

interface Props {
  bookings: Booking[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

export default function BookingStats({ bookings }: Props) {
  const aktif     = bookings.filter(b => b.status === 'Dikonfirmasi').length;
  const menunggu  = bookings.filter(b => b.status === 'Menunggu').length;
  const selesai   = bookings.filter(b => b.status === 'Selesai').length;
  const total     = bookings.length;

  const stats = [
    { label: 'Booking Aktif',       value: aktif,    icon: CalendarCheck, color: 'text-blue-600',   bg: 'bg-blue-50/80 border border-blue-100/60' },
    { label: 'Menunggu Konfirmasi', value: menunggu, icon: Clock4,        color: 'text-[#B8943E]',  bg: 'bg-[#C4A55A]/10 border border-[#C4A55A]/20' },
    { label: 'Booking Selesai',     value: selesai,  icon: CheckCircle2,  color: 'text-emerald-600',bg: 'bg-emerald-50/80 border border-emerald-100/60' },
    { label: 'Total Booking',       value: total,    icon: LayoutList,    color: 'text-[#111827]',  bg: 'bg-gray-100/80 border border-gray-200/60' },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4"
    >
      {stats.map(s => (
        <motion.div
          key={s.label}
          variants={itemVariants}
          className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] transition-all duration-200 hover:border-[#D1D5DB] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#6B7280] truncate">{s.label}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">{s.value}</p>
            </div>
            <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${s.bg}`}>
              <s.icon className={`h-5 w-5 ${s.color}`} />
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
