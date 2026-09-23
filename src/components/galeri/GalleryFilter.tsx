"use client";

import { motion } from "framer-motion";
import { GalleryCategory, GALLERY_CATEGORIES } from "@/data/gallery-page";
import { publicContainerClass } from "@/lib/utils";

interface GalleryFilterProps {
  activeCategory: GalleryCategory;
  onCategoryChange: (category: GalleryCategory) => void;
  counts: Record<string, number>;
}

export default function GalleryFilter({
  activeCategory,
  onCategoryChange,
  counts,
}: GalleryFilterProps) {
  return (
    <section className="w-full bg-white pb-4 sticky top-[68px] z-40">
      {/* Subtle top separator */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E5E7EB] to-transparent" />

      <div className="mx-auto max-w-[1280px] px-6 lg:px-[40px]">
        <div className="py-5 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {GALLERY_CATEGORIES.map((cat) => {
            const isActive = cat === activeCategory;
            const count = counts[cat] ?? 0;

            return (
              <motion.button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                layout
                whileTap={{ scale: 0.96 }}
                className={`
                  relative flex-shrink-0 flex items-center gap-2
                  px-5 py-2.5 rounded-full text-[14px] font-medium
                  transition-colors duration-300 focus:outline-none
                  ${
                    isActive
                      ? "bg-[#111827] text-white shadow-[0_4px_16px_rgba(17,24,39,0.20)]"
                      : "bg-[#F8F8F8] text-gray-600 hover:bg-gray-100 hover:text-[#111827]"
                  }
                `}
              >
                <span>{cat}</span>
                {cat !== "Semua" && (
                  <span
                    className={`
                      text-[11px] font-semibold px-1.5 py-0.5 rounded-full leading-none
                      ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-gray-200 text-gray-500"
                      }
                    `}
                  >
                    {count}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom separator */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E5E7EB] to-transparent" />
    </section>
  );
}
