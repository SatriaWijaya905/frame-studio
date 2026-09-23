"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { RECENT_ACTIVITIES, type ActivityType } from '@/data/admin-dashboard';
import { CalendarDays, Wallet, UserPlus, Newspaper, Image as ImageIcon } from 'lucide-react';

const ICON_MAP: Record<ActivityType, React.ElementType> = {
  booking: CalendarDays,
  payment: Wallet,
  customer: UserPlus,
  article: Newspaper,
  gallery: ImageIcon,
};

const COLOR_MAP: Record<ActivityType, string> = {
  booking: 'bg-blue-100 text-blue-600',
  payment: 'bg-green-100 text-green-600',
  customer: 'bg-purple-100 text-purple-600',
  article: 'bg-orange-100 text-orange-600',
  gallery: 'bg-pink-100 text-pink-600',
};

export default function RecentActivities() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
      className="flex h-full flex-col rounded-[24px] border border-[#E5E7EB] bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-[#E5E7EB] p-6">
        <div>
          <h3 className="text-lg font-bold text-[#111827]">Aktivitas</h3>
          <p className="mt-1 text-sm text-[#6B7280]">Log aktivitas sistem.</p>
        </div>
        <button className="text-sm font-semibold text-[#D4AF37] hover:underline">
          Lihat Semua
        </button>
      </div>

      <div className="flex flex-col p-6 pr-8">
        <div className="relative border-l-2 border-[#E5E7EB] ml-3 space-y-6">
          {RECENT_ACTIVITIES.slice(0, 5).map((activity, index) => {
            const Icon = ICON_MAP[activity.type];
            return (
              <div key={activity.id} className="relative pl-6">
                <div className={`absolute -left-[17px] flex h-8 w-8 items-center justify-center rounded-full border-2 border-white ${COLOR_MAP[activity.type]}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#111827]">{activity.title}</h4>
                  <p className="text-xs text-[#6B7280] mt-1">{activity.description}</p>
                  <span className="text-[10px] font-semibold tracking-wider text-[#9CA3AF] uppercase block mt-1.5">
                    {activity.time}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
