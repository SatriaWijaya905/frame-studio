"use client";

import { motion } from "framer-motion";
import { Search } from "lucide-react";
import CategoryFilter from "./CategoryFilter";

interface HeroProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function Hero({ searchQuery, onSearchChange, activeCategory, onCategoryChange }: HeroProps) {
  return (
    <section className="relative py-24 md:py-32 bg-[#FAFAFA] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
      {/* Radial Glow Gold Tipis */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#D4AF37]/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-4xl mx-auto"
      >
        <p className="text-xs font-bold tracking-widest text-[#6B7280] uppercase mb-6">
          Artikel Frame Studio
        </p>

        <h1 className="text-5xl md:text-7xl font-light tracking-tight text-[#111827] mb-8 leading-tight">
          Inspirasi,<br />
          Tips &<br />
          <span className="font-serif italic text-[#D4AF37]">Cerita Fotografi</span>
        </h1>

        <p className="text-[#6B7280] text-lg md:text-xl max-w-2xl mx-auto mb-12">
          Temukan berbagai tips fotografi, inspirasi pemotretan, dan cerita menarik dari dunia fotografi profesional.
        </p>

        <div className="max-w-2xl mx-auto relative mb-12">
          <div className="relative flex items-center w-full h-14 rounded-full bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#E5E7EB] focus-within:border-[#D4AF37] transition-colors duration-300 overflow-hidden pr-2">
            <div className="pl-6 text-[#6B7280]">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Cari artikel..."
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              className="w-full h-full bg-transparent px-4 outline-none text-[#111827] placeholder:text-[#6B7280]"
            />
            <button className="bg-[#111827] text-white px-8 py-2 rounded-full font-medium hover:bg-[#111827]/90 transition-colors">
              Cari
            </button>
          </div>
        </div>

        <CategoryFilter active={activeCategory} onChange={onCategoryChange} />
      </motion.div>
    </section>
  );
}
