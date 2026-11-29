"use client";

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import type { Booking } from '@/utils/bookingMapper';

interface Props {
  bookings?: Booking[];
}

const STATUS_BADGE_CLASSES: Record<string, string> = {
  'Selesai':      'bg-green-50 text-green-700 border border-green-200',
  'Dikonfirmasi': 'bg-blue-50 text-blue-700 border border-blue-200',
  'Menunggu':     'bg-amber-50 text-amber-700 border border-amber-200',
  'Ditolak':      'bg-red-50 text-red-700 border border-red-200',
  'Dibatalkan':   'bg-red-50 text-red-700 border border-red-200',
  'expired':      'bg-gray-100 text-gray-500 border border-gray-200',
};

export default function BookingHistory({ bookings = [] }: Props) {
  // Show only top 5 recent bookings on dashboard home
  const recent = bookings.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm overflow-hidden"
    >
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-bold text-[#111827]">Riwayat Booking</h3>
        <Link href="/dashboard/booking" className="text-sm font-medium text-[#D4AF37] hover:underline">
          Lihat Semua
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] py-12 text-center text-sm text-[#9CA3AF]">
          Belum ada booking.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#6B7280]">
            <thead className="border-b border-[#E5E7EB] text-xs font-semibold uppercase text-[#111827] bg-[#FAFAFA]">
              <tr>
                <th scope="col" className="px-6 py-4 rounded-tl-xl">Kode Booking</th>
                <th scope="col" className="px-6 py-4">Paket</th>
                <th scope="col" className="px-6 py-4">Tanggal</th>
                <th scope="col" className="px-6 py-4">Total</th>
                <th scope="col" className="px-6 py-4 rounded-tr-xl">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((item, index) => {
                const badgeClass = STATUS_BADGE_CLASSES[item.status] || 'bg-gray-50 text-gray-700 border border-gray-200';
                return (
                  <tr 
                    key={item.id} 
                    className={`border-b border-[#E5E7EB] transition-colors hover:bg-[#FAFAFA] ${
                      index === recent.length - 1 ? 'border-b-0' : ''
                    }`}
                  >
                    <td className="px-6 py-4 font-mono font-medium text-[#111827]">
                      <Link href={`/dashboard/booking/${item.id}`} className="hover:text-[#D4AF37] transition-colors">
                        {item.bookingCode}
                      </Link>
                    </td>
                    <td className="px-6 py-4">{item.package}</td>
                    <td className="px-6 py-4">{item.date}</td>
                    <td className="px-6 py-4 font-medium text-[#111827]">{item.price}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${badgeClass}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}
