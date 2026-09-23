"use client";

import { motion } from "framer-motion";
import { Camera, Images } from "lucide-react";
import { HERO_MOSAIC } from "@/data/gallery-page";
import { cn, publicContainerClass } from "@/lib/utils";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] as const },
});

export default function GalleryHero() {
  return (
    <section className="relative w-full bg-white overflow-hidden pt-[100px] pb-[96px] lg:pt-[128px]">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-15%] left-[-5%] w-[800px] h-[800px] rounded-full bg-[rgba(198,169,105,0.07)] blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-[rgba(17,24,39,0.04)] blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-[40px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center">

          {/* ── Left: Text ─────────────────────────────────────────── */}
          <div className="flex flex-col items-start lg:col-span-5">

            {/* Badge */}
            <motion.div
              {...fadeUp(0)}
              className="inline-flex items-center gap-2 rounded-[14px] border border-[#E5E7EB] bg-white/80 backdrop-blur-md px-3.5 py-1.5 text-[13px] font-medium tracking-wide text-[#111827] mb-6"
            >
              <Camera className="h-3.5 w-3.5 text-[#C6A969]" strokeWidth={2.5} />
              <span>Frame Studio — Koleksi Karya</span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              {...fadeUp(0.1)}
              className="text-[42px] sm:text-[54px] lg:text-[68px] font-bold leading-[1.08] tracking-[-0.03em] text-[#111827]"
            >
              Visual{" "}
              <span className="font-light italic text-gray-400">Stories</span>
              <br />
              Yang Abadi.
            </motion.h1>

            {/* Sub */}
            <motion.p
              {...fadeUp(0.2)}
              className="mt-6 max-w-[480px] text-[18px] font-normal leading-[1.75] text-gray-500"
            >
              Setiap gambar adalah narasi. Setiap momen adalah mahakarya.
              Jelajahi koleksi karya terbaik Frame Studio dari berbagai sesi
              fotografi premium.
            </motion.p>

            {/* Stats row */}
            <motion.div
              {...fadeUp(0.35)}
              className="mt-12 flex items-center gap-10"
            >
              {[
                { label: "Karya Foto", value: "2.5K+" },
                { label: "Kategori", value: "6" },
                { label: "Klien Puas", value: "500+" },
              ].map((s) => (
                <div key={s.label} className="flex flex-col gap-1">
                  <span className="text-[26px] font-bold tracking-tight text-[#111827]">
                    {s.value}
                  </span>
                  <span className="text-[13px] text-gray-500 font-medium">{s.label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right: Mosaic Composition ────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-7 w-full"
          >
            {/* Mosaic grid — asymmetric layout */}
            <div className="grid grid-cols-12 grid-rows-6 gap-3 h-[480px] sm:h-[560px] lg:h-[620px]">

              {/* Large — top-left */}
              <div className="col-span-7 row-span-4 rounded-[24px] overflow-hidden group shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
                <img
                  src={HERO_MOSAIC[0].url}
                  alt={HERO_MOSAIC[0].alt}
                  className="w-full h-full object-cover transition-transform duration-[2.5s] ease-out group-hover:scale-105"
                />
              </div>

              {/* Tall — top-right */}
              <div className="col-span-5 row-span-6 rounded-[24px] overflow-hidden group shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
                <img
                  src={HERO_MOSAIC[2].url}
                  alt={HERO_MOSAIC[2].alt}
                  className="w-full h-full object-cover transition-transform duration-[2.5s] ease-out group-hover:scale-105"
                />
              </div>

              {/* Bottom-left left */}
              <div className="col-span-4 row-span-2 rounded-[24px] overflow-hidden group shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
                <img
                  src={HERO_MOSAIC[1].url}
                  alt={HERO_MOSAIC[1].alt}
                  className="w-full h-full object-cover transition-transform duration-[2.5s] ease-out group-hover:scale-105"
                />
              </div>

              {/* Bottom-left right */}
              <div className="col-span-3 row-span-2 rounded-[24px] overflow-hidden group shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
                <img
                  src={HERO_MOSAIC[3].url}
                  alt={HERO_MOSAIC[3].alt}
                  className="w-full h-full object-cover transition-transform duration-[2.5s] ease-out group-hover:scale-105"
                />
              </div>
            </div>

            {/* Floating badge — total photos */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -bottom-5 -left-4 sm:-left-8 z-20"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="flex items-center gap-3.5 rounded-[20px] bg-white/90 backdrop-blur-xl border border-[#E5E7EB] p-4 shadow-[0_8px_32px_rgba(0,0,0,0.10)]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#111827]">
                  <Images className="h-4 w-4 text-[#C6A969]" strokeWidth={2} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
                    Total Karya
                  </span>
                  <span className="text-[18px] font-bold text-[#111827] leading-none mt-0.5">
                    2,500+ Foto
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
