"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Fungsi helper sederhana untuk dummy calendar
const generateDays = () => {
  const days = [];
  // Dummy 35 cells for a calendar month
  for (let i = 1; i <= 31; i++) {
    days.push(i);
  }
  return days;
};

const bookingDates = [5, 10, 15, 24, 30]; // Tanggal-tanggal dengan booking (berdasarkan dummy data)

export default function BookingCalendar() {
  const days = generateDays();
  // Pad with empty days for visual
  const paddedDays = [null, null, ...days, null, null];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="flex h-full flex-col rounded-[24px] border border-[#E5E7EB] bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-[#111827]">Kalender Booking</h2>
          <p className="mt-1 text-sm text-[#6B7280]">Agustus 2026</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] transition-colors hover:bg-[#FAFAFA] hover:text-[#111827]">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] transition-colors hover:bg-[#FAFAFA] hover:text-[#111827]">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1">
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wider text-[#9CA3AF] mb-4">
          <div>Min</div>
          <div>Sen</div>
          <div>Sel</div>
          <div>Rab</div>
          <div>Kam</div>
          <div>Jum</div>
          <div>Sab</div>
        </div>
        <div className="grid grid-cols-7 gap-y-3 gap-x-1">
          {paddedDays.map((day, idx) => {
            if (day === null) {
              return <div key={idx} className="h-10 w-full" />;
            }
            const hasBooking = bookingDates.includes(day);
            const isToday = day === 3; // Misal hari ini tgl 3

            return (
              <div key={idx} className="flex justify-center">
                <button
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition-all ${
                    isToday
                      ? 'bg-[#111827] text-white shadow-md'
                      : hasBooking
                      ? 'bg-[#FAFAFA] text-[#111827] hover:bg-[#E5E7EB]'
                      : 'text-[#6B7280] hover:bg-[#FAFAFA] hover:text-[#111827]'
                  }`}
                >
                  {day}
                  {hasBooking && !isToday && (
                    <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[#D4AF37]" />
                  )}
                  {hasBooking && isToday && (
                    <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-white" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="mt-6 flex items-center justify-center gap-6 border-t border-[#E5E7EB] pt-5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#111827]"></span>
          <span className="text-xs font-medium text-[#6B7280]">Hari Ini</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D4AF37]"></span>
          <span className="text-xs font-medium text-[#6B7280]">Ada Booking</span>
        </div>
      </div>
    </motion.div>
  );
}
