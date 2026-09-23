"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, MapPin, MessageCircle, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PENDING_BOOKINGS } from '@/data/admin-dashboard';

export default function PendingBookings() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
      className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#111827]">Booking Menunggu Konfirmasi</h3>
          <p className="text-sm text-[#6B7280]">Perlu konfirmasi dari admin</p>
        </div>
        <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
          {PENDING_BOOKINGS.length} Menunggu
        </span>
      </div>

      <div className="flex flex-col gap-4">
        {PENDING_BOOKINGS.map((booking) => (
          <div
            key={booking.id}
            className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-5"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#111827]">{booking.customerName}</span>
                  <span className="rounded-full bg-[#111827] px-2.5 py-0.5 text-[10px] font-semibold text-[#D4AF37]">
                    {booking.id}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#111827]">{booking.package}</p>
                <p className="mt-0.5 text-xs text-[#6B7280]">{booking.branch}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6B7280]">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-[#D4AF37]" />
                    {booking.date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#D4AF37]" />
                    {booking.time}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MessageCircle className="h-4 w-4 text-[#D4AF37]" />
                    {booking.whatsapp}
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold text-[#111827]">
                    <Wallet className="h-4 w-4 text-[#D4AF37]" />
                    {booking.price}
                  </span>
                </div>
              </div>

              <div className="flex flex-shrink-0 items-center gap-2">
                <Button className="h-10 rounded-xl bg-[#111827] px-5 text-sm font-semibold text-white transition-shadow hover:bg-[#111827] hover:shadow-md">
                  Konfirmasi
                </Button>
                <Button variant="secondary" className="h-10 rounded-xl px-5 text-sm font-semibold">
                  Lihat Detail
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
