"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { Booking } from '@/utils/bookingMapper';

interface Props {
  bookings?: Booking[];
}

export default function NextBooking({ bookings = [] }: Props) {
  // Filter only upcoming active bookings (exclude expired)
  const upcoming = bookings
    .filter(b => b.status === 'Dikonfirmasi' || b.status === 'Menunggu')
    .sort((a, b) => {
      // Sort by date (ascending) and then by time (ascending)
      const dateCompare = (a.bookingDateRaw || '').localeCompare(b.bookingDateRaw || '');
      if (dateCompare !== 0) return dateCompare;
      return (a.bookingTimeRaw || '').localeCompare(b.bookingTimeRaw || '');
    });

  const nextBooking = upcoming[0];

  if (!nextBooking) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="rounded-[32px] border border-[#E5E7EB] bg-white p-8 shadow-sm transition-shadow hover:shadow-md"
      >
        <div className="flex flex-col items-center justify-center text-center py-6">
          <CalendarDays className="h-10 w-10 text-[#9CA3AF] mb-3" />
          <h3 className="text-lg font-bold text-[#111827]">Belum Ada Sesi Foto Terdekat</h3>
          <p className="text-sm text-[#6B7280] mt-1 mb-5 max-w-sm">
            Anda belum memiliki jadwal pemotretan aktif. Mulai pesan sesi foto Anda sekarang!
          </p>
          <Link href="/booking">
            <Button className="h-11 rounded-xl bg-[#111827] px-6 font-semibold text-white transition-shadow hover:bg-[#111827] hover:shadow-md">
              Booking Baru Sekarang
            </Button>
          </Link>
        </div>
      </motion.div>
    );
  }

  // Determine badge styling based on DB booking_status
  const isConfirmed = nextBooking.status === 'Dikonfirmasi';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="rounded-[32px] border border-[#E5E7EB] bg-white p-8 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <div className={`mb-2 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
            isConfirmed 
              ? 'bg-green-50 text-green-700 border border-green-200' 
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>
            {isConfirmed ? 'Terkonfirmasi' : 'Menunggu Konfirmasi'}
          </div>
          <h2 className="text-2xl font-bold text-[#111827]">{nextBooking.package}</h2>
          
          <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-[#6B7280]">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#D4AF37]" />
              <span>{nextBooking.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#D4AF37]" />
              <span>{nextBooking.time} WIB</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#D4AF37]" />
              <span>{nextBooking.branch}</span>
            </div>
          </div>
        </div>

        <div className="flex-shrink-0 mt-4 md:mt-0">
          <Link href={`/dashboard/booking/${nextBooking.id}`}>
            <Button className="w-full md:w-auto h-12 rounded-xl bg-[#111827] px-8 font-semibold text-white transition-shadow hover:bg-[#111827] hover:shadow-md">
              Lihat Detail
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
