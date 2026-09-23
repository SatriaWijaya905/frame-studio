"use client";

import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

type FilterTab = 'semua' | 'Menunggu' | 'Dikonfirmasi' | 'Selesai' | 'Ditolak' | 'expired';

interface Props {
  active: FilterTab;
  onChange: (tab: FilterTab) => void;
  search: string;
  onSearch: (val: string) => void;
}

const TABS: { label: string; value: FilterTab }[] = [
  { label: 'Semua',        value: 'semua' },
  { label: 'Menunggu',     value: 'Menunggu' },
  { label: 'Dikonfirmasi', value: 'Dikonfirmasi' },
  { label: 'Selesai',      value: 'Selesai' },
  { label: 'Ditolak',      value: 'Ditolak' },
  { label: 'Kedaluwarsa',  value: 'expired' },
];

export default function BookingFilter({ active, onChange, search, onSearch }: Props) {
  return (
    <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {TABS.map(tab => (
          <button
            key={tab.value}
            onClick={() => onChange(tab.value)}
            className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-all ${
              active === tab.value
                ? 'bg-[#111827] text-white shadow-sm border border-[#111827]'
                : 'bg-white border border-[#E5E7EB] text-[#6B7280] hover:border-[#D1D5DB] hover:text-[#111827]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative w-full sm:w-64 lg:w-72">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF] pointer-events-none" />
        <Input
          placeholder="Cari kode atau paket..."
          value={search}
          onChange={e => onSearch(e.target.value)}
          className="h-10 rounded-xl border-[#E5E7EB] bg-white pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] shadow-[0_1px_2px_rgba(0,0,0,0.02)] focus-visible:ring-1 focus-visible:ring-[#C4A55A] focus-visible:border-[#C4A55A] transition-all"
        />
      </div>
    </div>
  );
}
