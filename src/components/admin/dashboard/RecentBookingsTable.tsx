"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { RECENT_BOOKINGS, type AdminBookingStatus } from '@/data/admin-dashboard';
import Link from 'next/link';

const STATUS_STYLES: Record<AdminBookingStatus, string> = {
  menunggu: 'bg-amber-50 text-amber-700',
  dijadwalkan: 'bg-blue-50 text-blue-700',
  selesai: 'bg-green-50 text-green-700',
  dibatalkan: 'bg-red-50 text-red-700',
};

const STATUS_LABELS: Record<AdminBookingStatus, string> = {
  menunggu: 'Menunggu',
  dijadwalkan: 'Dijadwalkan',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

export default function RecentBookingsTable() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="flex h-full flex-col rounded-[24px] border border-[#E5E7EB] bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-[#E5E7EB] p-6">
        <div>
          <h3 className="text-lg font-bold text-[#111827]">Booking Terbaru</h3>
          <p className="mt-1 text-sm text-[#6B7280]">Daftar booking yang baru masuk.</p>
        </div>
        <Link href="/admin/booking/all" className="text-sm font-semibold text-[#D4AF37] hover:underline">
          Lihat Semua
        </Link>
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left text-sm text-[#6B7280]">
          <thead className="bg-[#FAFAFA]/50 text-xs uppercase tracking-wider text-[#9CA3AF]">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">Customer</th>
              <th scope="col" className="px-6 py-4 font-semibold">Paket</th>
              <th scope="col" className="px-6 py-4 font-semibold">Tanggal</th>
              <th scope="col" className="px-6 py-4 font-semibold">DP</th>
              <th scope="col" className="px-6 py-4 font-semibold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {RECENT_BOOKINGS.slice(0, 5).map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-[#FAFAFA]/50">
                <td className="whitespace-nowrap px-6 py-4 font-medium text-[#111827]">{row.customerName}</td>
                <td className="whitespace-nowrap px-6 py-4">{row.package}</td>
                <td className="whitespace-nowrap px-6 py-4">{row.date}</td>
                <td className="whitespace-nowrap px-6 py-4 font-medium">{row.dp}</td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[row.status]}`}>
                    {STATUS_LABELS[row.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
