"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, Tag } from "lucide-react";
import { GalleryItem, GalleryCategory } from "@/data/gallery-page";
import GalleryLightbox from "./GalleryLightbox";

interface MasonryGalleryProps {
  items: GalleryItem[];
  activeCategory: GalleryCategory;
}

// Map item.size to actual CSS aspect-ratio classes
const sizeToAspect: Record<GalleryItem["size"], string> = {
  tall: "aspect-[3/4]",
  medium: "aspect-[4/5]",
  short: "aspect-[4/3]",
};

export default function MasonryGallery({ items, activeCategory }: MasonryGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (activeCategory === "Semua") return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  const openLightbox = (indexInFiltered: number) => {
    setLightboxIndex(indexInFiltered);
  };

  return (
    <section className="w-full bg-white py-[80px]">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-[40px]">

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex items-center justify-between mb-10"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#C6A969]" />
            <span className="text-[12px] font-semibold text-[#C6A969] tracking-[0.2em] uppercase">
              Koleksi Foto
            </span>
          </div>
          <span className="text-[14px] text-gray-400 font-medium">
            {filtered.length} karya
          </span>
        </motion.div>

        {/* Masonry layout using CSS columns — not a regular grid */}
        <motion.div
          layout
          className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 lg:gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 32, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
                transition={{
                  duration: 0.55,
                  delay: (index % 8) * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mb-4 lg:mb-5 break-inside-avoid"
              >
                {/* Card */}
                <div
                  className={`
                    relative group w-full rounded-[20px] overflow-hidden
                    bg-gray-100 cursor-pointer
                    shadow-[0_2px_12px_rgba(0,0,0,0.06)]
                    hover:shadow-[0_12px_40px_rgba(0,0,0,0.14)]
                    transition-shadow duration-500
                    ${sizeToAspect[item.size]}
                  `}
                  onClick={() => openLightbox(index)}
                >
                  {/* Image */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-110"
                  />

                  {/* Dark overlay on hover */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors duration-500" />

                  {/* Hover content — slides up */}
                  <div className="absolute inset-0 p-5 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-3 group-hover:translate-y-0">

                    {/* Category pill */}
                    <span className="inline-flex items-center gap-1.5 w-fit mb-2.5 px-2.5 py-1 rounded-full bg-[#C6A969]/90 text-[10px] font-bold text-[#111827] uppercase tracking-wider">
                      <Tag className="h-2.5 w-2.5" strokeWidth={3} />
                      {item.category}
                    </span>

                    {/* Title */}
                    <h3 className="text-white text-[16px] font-bold leading-tight tracking-tight">
                      {item.title}
                    </h3>

                    <p className="text-white/60 text-[12px] font-medium mt-1">
                      {item.photographer}
                    </p>
                  </div>

                  {/* View icon — top right */}
                  <div className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-400">
                    <Eye className="h-4 w-4" strokeWidth={2} />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Empty state */}
        <AnimatePresence>
          {filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F8F8F8] mb-4">
                <Tag className="h-6 w-6 text-gray-300" strokeWidth={2} />
              </div>
              <p className="text-[16px] text-gray-400 font-medium">
                Belum ada foto untuk kategori ini.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lightbox */}
      <GalleryLightbox
        items={filtered}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(i) => setLightboxIndex(i)}
      />
    </section>
  );
}
