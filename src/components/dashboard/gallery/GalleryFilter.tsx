"use client";

import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface Props {
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const CATEGORIES = [
  { label: 'Semua', value: 'all' },
  { label: 'Wisuda', value: 'wisuda' },
  { label: 'Wedding', value: 'wedding' },
  { label: 'Prewedding', value: 'prewedding' },
  { label: 'Family', value: 'family' },
  { label: 'Product', value: 'product' },
  { label: 'Corporate', value: 'corporate' },
];

export default function GalleryFilter({
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
}: Props) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Categories scrollable container */}
      <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => onCategoryChange(cat.value)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all whitespace-nowrap ${
              activeCategory === cat.value
                ? 'bg-[#111827] text-white shadow-sm'
                : 'bg-white border border-[#E5E7EB] text-[#6B7280] hover:border-[#111827]/30 hover:text-[#111827]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div className="relative w-full sm:w-64">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <Input
          placeholder="Cari album..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-10 rounded-xl border-[#E5E7EB] bg-white pl-9 text-sm focus-visible:ring-[#D4AF37]"
        />
      </div>
    </div>
  );
}
