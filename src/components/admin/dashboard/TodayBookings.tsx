"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TODAY_BOOKINGS } from '@/data/admin-dashboard';
import Link from 'next/link';

const statusStyles = {
  dijadwalkan: 'bg-blue-50 text-blue-600',
  berlangsung: 'bg-orange-50 text-orange-600',
  selesai: 'bg-green-50 text-green-600',
};

const statusLabels = {
  dijadwalkan: 'Dijadwalkan',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
};

export default function TodayBookings() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="flex h-full flex-col rounded-[24px] border border-[#E5E7EB] bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-[#E5E7EB] p-6">
        <div>
          <h2 className="text-lg font-bold text-[#111827]">Booking Hari Ini</h2>
          <p className="mt-1 text-sm text-[#6B7280]">Jadwal sesi foto yang berlangsung hari ini.</p>
        </div>
        <Link href="/admin/booking/today">
          <Button variant="outline" className="h-9 gap-2 rounded-full border-[#E5E7EB] text-xs font-semibold text-[#111827] hover:bg-[#FAFAFA]">
            Lihat Semua
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left text-sm text-[#6B7280]">
          <thead className="bg-[#FAFAFA]/50 text-xs uppercase text-[#9CA3AF]">
            <tr>
              <th className="px-6 py-4 font-semibold tracking-wider">Jam</th>
              <th className="px-6 py-4 font-semibold tracking-wider">Customer</th>
              <th className="px-6 py-4 font-semibold tracking-wider">Paket</th>
              <th className="px-6 py-4 font-semibold tracking-wider">Status</th>
              <th className="px-6 py-4 text-right font-semibold tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {TODAY_BOOKINGS.map((booking, idx) => (
              <tr key={booking.id} className="transition-colors hover:bg-[#FAFAFA]/50">
                <td className="whitespace-nowrap px-6 py-4 font-medium text-[#111827]">
                  {booking.time}
                </td>
                <td className="whitespace-nowrap px-6 py-4 font-medium text-[#111827]">
                  {booking.customerName}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  {booking.package}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[booking.status]}`}>
                    {statusLabels[booking.status]}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <button className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#9CA3AF] transition-colors hover:bg-[#E5E7EB] hover:text-[#111827]">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
