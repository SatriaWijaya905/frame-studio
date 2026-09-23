"use client";

import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Calendar, Tag, User } from "lucide-react";
import { GalleryItem } from "@/data/gallery-page";

interface LightboxProps {
  items: GalleryItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function GalleryLightbox({
  items,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const isOpen = currentIndex !== null;
  const item = isOpen ? items[currentIndex] : null;

  const goPrev = useCallback(() => {
    if (currentIndex === null) return;
    onNavigate(currentIndex === 0 ? items.length - 1 : currentIndex - 1);
  }, [currentIndex, items.length, onNavigate]);

  const goNext = useCallback(() => {
    if (currentIndex === null) return;
    onNavigate(currentIndex === items.length - 1 ? 0 : currentIndex + 1);
  }, [currentIndex, items.length, onNavigate]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose, goPrev, goNext]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && item && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/92 backdrop-blur-sm p-4 sm:p-8"
          onClick={onClose}
        >
          {/* Main content — stop click propagation */}
          <motion.div
            key={`lightbox-item-${item.id}`}
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -16 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-5xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image container */}
            <div className="relative flex-1 rounded-[24px] overflow-hidden bg-[#0d0d0d] shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full max-h-[70vh] object-contain"
              />

              {/* Gradient bottom */}
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

              {/* Info overlay */}
              <div className="absolute bottom-0 inset-x-0 p-6 flex flex-col gap-2">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C6A969]/90 text-[11px] font-semibold text-[#111827] uppercase tracking-wide">
                    <Tag className="h-3 w-3" strokeWidth={2.5} />
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[12px] text-white">
                    <Calendar className="h-3 w-3" strokeWidth={2} />
                    {item.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[12px] text-white">
                    <User className="h-3 w-3" strokeWidth={2} />
                    {item.photographer}
                  </span>
                </div>
                <h3 className="text-[22px] sm:text-[28px] font-bold text-white leading-tight tracking-[-0.01em]">
                  {item.title}
                </h3>
              </div>
            </div>

            {/* Counter + thumbnail strip */}
            <div className="mt-4 flex items-center justify-center gap-2">
              {items.map((_, i) => (
                <button
                  key={i}
                  onClick={() => onNavigate(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentIndex
                      ? "w-6 bg-[#C6A969]"
                      : "w-1.5 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          </motion.div>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white transition-all duration-300 hover:bg-white/20 hover:scale-105 z-10"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>

          {/* Prev button */}
          <button
            onClick={(e) => { e.stopPropagation(); goPrev(); }}
            className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white transition-all duration-300 hover:bg-white/20 hover:scale-105 z-10"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={2} />
          </button>

          {/* Next button */}
          <button
            onClick={(e) => { e.stopPropagation(); goNext(); }}
            className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white transition-all duration-300 hover:bg-white/20 hover:scale-105 z-10"
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6" strokeWidth={2} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
