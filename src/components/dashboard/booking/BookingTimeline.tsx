"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Circle } from 'lucide-react';
import type { Booking } from '@/utils/bookingMapper';

interface Props { booking: Booking }

export default function BookingTimeline({ booking }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.15 }}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
    >
      <h2 className="mb-6 text-base font-bold text-[#111827]">Timeline Booking</h2>

      <ol className="flex flex-col">
        {booking.timeline.map((step, i) => {
          const isLast = i === booking.timeline.length - 1;
          return (
            <li key={i} className="relative flex gap-3.5">
              {/* Vertical connector */}
              {!isLast && (
                <div
                  className={`absolute left-[15px] top-8 w-[2px] ${
                    step.done ? 'bg-[#C4A55A]' : 'bg-[#E5E7EB]'
                  }`}
                  style={{ height: 'calc(100% - 6px)' }}
                />
              )}

              {/* Step icon */}
              <div className="flex-shrink-0 z-10">
                {step.done ? (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C4A55A] shadow-sm">
                    <Check className="h-4 w-4 text-white" strokeWidth={2.5} />
                  </div>
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8F7F4]">
                    <Circle className="h-2.5 w-2.5 text-[#9CA3AF]" />
                  </div>
                )}
              </div>

              {/* Step content */}
              <div className="pb-6 min-w-0 flex-1">
                <p className={`text-sm font-semibold leading-tight ${step.done ? 'text-[#111827]' : 'text-[#9CA3AF]'}`}>
                  {step.label}
                </p>
                {step.date ? (
                  <p className="mt-1 text-xs text-[#9CA3AF]">{step.date}</p>
                ) : (
                  <p className="mt-1 text-xs text-[#9CA3AF]/60">Belum diproses</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}
