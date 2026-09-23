"use client";

import { motion } from "framer-motion";
import { Calendar, Tag, User } from "lucide-react";
import { FEATURED_ITEM } from "@/data/gallery-page";

interface FeaturedGalleryProps {
  onImageClick: (id: number) => void;
}

export default function FeaturedGallery({ onImageClick }: FeaturedGalleryProps) {
  return (
    <section className="w-full bg-[#F8F8F8] py-[80px]">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-[40px]">

        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex items-center gap-3 mb-10"
        >
          <span className="h-px flex-1 max-w-[40px] bg-[#C6A969]" />
          <span className="text-[12px] font-semibold text-[#C6A969] tracking-[0.2em] uppercase">
            Featured Work
          </span>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full rounded-[32px] overflow-hidden cursor-pointer group shadow-[0_16px_60px_rgba(0,0,0,0.10)]"
          style={{ aspectRatio: "16/7" }}
          onClick={() => onImageClick(FEATURED_ITEM.id)}
        >
          {/* Photo */}
          <img
            src={FEATURED_ITEM.imageUrl}
            alt={FEATURED_ITEM.title}
            className="w-full h-full object-cover transition-transform duration-[3s] ease-out group-hover:scale-105"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Content */}
          <div className="absolute inset-0 flex flex-col justify-end p-8 sm:p-12 lg:p-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-col gap-4"
            >
              {/* Meta badges */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C6A969]/90 backdrop-blur-md text-[11px] font-semibold text-[#111827] tracking-wide uppercase">
                  <Tag className="h-3 w-3" strokeWidth={2.5} />
                  {FEATURED_ITEM.category}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-[12px] font-medium text-white">
                  <Calendar className="h-3 w-3" strokeWidth={2} />
                  {FEATURED_ITEM.date}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-[12px] font-medium text-white">
                  <User className="h-3 w-3" strokeWidth={2} />
                  {FEATURED_ITEM.photographer}
                </span>
              </div>

              {/* Title */}
              <h2 className="text-[28px] sm:text-[38px] lg:text-[48px] font-bold text-white leading-[1.1] tracking-[-0.02em] max-w-[700px]">
                {FEATURED_ITEM.title}
              </h2>
            </motion.div>
          </div>

          {/* View hint */}
          <div className="absolute top-8 right-8 sm:top-10 sm:right-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-100">
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
