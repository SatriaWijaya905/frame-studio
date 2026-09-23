"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import type { Booking } from '@/utils/bookingMapper';

interface Props { booking: Booking }

export default function AdminNoteCard({ booking }: Props) {
  if (!booking.adminNote) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2 }}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <MessageSquare className="h-5 w-5 text-[#C4A55A]" />
        <h2 className="text-base font-bold text-[#111827]">Catatan Admin</h2>
      </div>

      <div className="rounded-xl border border-[#E5E7EB]/80 bg-[#F8F7F4] p-4 sm:p-5">
        <p className="text-sm leading-relaxed text-[#111827]">{booking.adminNote}</p>
      </div>

      <p className="mt-2.5 text-xs text-[#9CA3AF]">
        Pesan ini dikirimkan oleh tim Frame Studio.
      </p>
    </motion.div>
  );
}
