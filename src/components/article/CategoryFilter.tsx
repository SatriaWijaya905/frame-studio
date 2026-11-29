"use client";

import { ARTICLE_CATEGORIES } from "@/services/articleService";

interface CategoryFilterProps {
  active: string;
  onChange: (category: string) => void;
}

export default function CategoryFilter({ active, onChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap justify-center gap-3 mt-8">
      {ARTICLE_CATEGORIES.map((category) => (
        <button
          key={category}
          onClick={() => onChange(category)}
          className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300 border ${
            active === category
              ? "bg-[#111827] text-white border-[#111827]"
              : "bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#111827] hover:text-[#111827]"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
