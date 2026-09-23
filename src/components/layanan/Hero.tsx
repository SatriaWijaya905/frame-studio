"use client";

import Link from "next/link";
import { motion, type TargetAndTransition } from "framer-motion";
import {
  Camera,
  GraduationCap,
  HeartHandshake,
  Users,
  Star,
  Trophy,
  Sparkles,
  ChevronRight,
  ArrowRight,
  Award,
} from "lucide-react";

// ─── Types & Data ─────────────────────────────────────────────────────────────

interface Badge {
  icon: React.ReactNode;
  text: string;
}

const BADGES: Badge[] = [
  { icon: <Star className="h-4 w-4 fill-[#C98A2E] text-[#C98A2E]" />, text: "5000+ Momen Diabadikan" },
  { icon: <Camera className="h-4 w-4 text-[#C98A2E]" />, text: "Studio Fotografi Premium" },
  { icon: <Trophy className="h-4 w-4 text-[#C98A2E]" />, text: "Photographer Professional" },
];

// ─── Animation Variants ───────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const floatAnimation = (delay: number = 0): TargetAndTransition => ({
  y: [0, -12, 0],
  transition: {
    duration: 5,
    repeat: Infinity,
    delay,
    ease: "easeInOut",
  },
});

// ─── Component ────────────────────────────────────────────────────────────────

export default function LayananHero() {
  return (
    <section className="relative w-full pt-[150px] pb-[100px] overflow-hidden bg-white">
      {/* Subtle warm ambient + soft gold glow behind the visual */}
      <div className="absolute top-0 left-0 w-[800px] h-[600px] bg-[radial-gradient(circle_at_top_left,_rgba(201,138,46,0.07),_transparent_60%)] pointer-events-none" />
      <div className="absolute top-1/3 right-[5%] w-[700px] h-[700px] rounded-full bg-[rgba(201,138,46,0.06)] blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-[rgba(17,24,39,0.04)] blur-[120px] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 lg:px-[40px]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-10 items-center">

          {/* ── LEFT: Content ─────────────────────────────────────────────────── */}
          <div className="flex flex-col items-start text-left order-2 lg:order-1">
            <motion.span
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="inline-flex items-center gap-2 rounded-[14px] border border-[#E5E7EB] bg-white/80 backdrop-blur-md px-3.5 py-1.5 text-[12px] font-semibold text-[#C98A2E] tracking-[0.2em] uppercase mb-6"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Layanan Premium
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
              className="text-[42px] sm:text-[56px] lg:text-[64px] font-bold leading-[1.08] tracking-tight text-[#111827]"
            >
              Layanan Fotografi
              <br />
              <span className="font-light italic text-gray-400">untuk Setiap Momen</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
              className="mt-6 text-[18px] text-gray-500 leading-[1.7] font-light max-w-[540px]"
            >
              Kami menyediakan beragam layanan fotografi profesional yang dirancang
              untuk mengabadikan setiap cerita berharga Anda dengan hasil yang
              elegan, artistik, dan tak lekang oleh waktu.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
              className="mt-10 flex flex-col sm:flex-row items-center gap-5"
            >
              <Link
                href="/layanan"
                className="group inline-flex h-[52px] items-center justify-center rounded-full bg-[#111827] px-[28px] text-[15px] font-medium text-white shadow-[0_8px_24px_rgba(17,24,39,0.15)] transition-all duration-300 hover:bg-[#1f2937] hover:shadow-[0_12px_32px_rgba(17,24,39,0.2)]"
              >
                Lihat Semua Layanan
                <ArrowRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/kontak"
                className="flex items-center gap-2 text-[15px] font-medium text-[#111827] transition-colors hover:text-[#C98A2E]"
              >
                Konsultasi Gratis
                <ChevronRight className="w-4 h-4" />
              </Link>
            </motion.div>

            {/* Rating line */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="mt-12 flex items-center gap-4"
            >
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#C98A2E] text-[#C98A2E]" />
                ))}
              </div>
              <span className="text-[15px] font-medium text-[#111827]">Rating 4.9/5</span>
              <span className="text-[15px] text-gray-400 font-light">dari 500+ klien</span>
            </motion.div>
          </div>

          {/* ── RIGHT: Visual Composition ─────────────────────────────────────── */}
          <div className="relative order-1 lg:order-2">
            {/* Main image */}
            <motion.div
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[520px] mx-auto aspect-[4/5] rounded-[36px] overflow-hidden shadow-[0_30px_70px_rgba(17,24,39,0.16)] border border-[#E5E7EB]"
            >
              <img
                src="/images/papyrusphoto_com/fe2fe704458291cf.webp"
                alt="Fotografi profesional Frame Studio"
                className="w-full h-full object-cover"
              />
              {/* Soft premium overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
            </motion.div>

            {/* Floating Service Cards */}
            {/* Portrait - top left */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.4}
              className="absolute top-6 -left-2 sm:-left-6 lg:-left-10"
            >
<motion.div
                animate={floatAnimation()}
                whileHover={{ scale: 1.06 }}
                className="flex items-center gap-3 rounded-[18px] bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_12px_32px_rgba(0,0,0,0.08)] px-4 py-3"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#111827]">
                  <Camera className="h-5 w-5 text-[#C98A2E]" strokeWidth={1.75} />
                </span>
                <span className="text-[14px] font-semibold text-[#111827]">Portrait</span>
              </motion.div>
            </motion.div>

            {/* Graduation - top right */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.55}
              className="absolute top-16 -right-2 sm:-right-6 lg:-right-8"
            >
<motion.div
                animate={floatAnimation(0.8)}
                whileHover={{ scale: 1.06 }}
                className="flex items-center gap-3 rounded-[18px] bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_12px_32px_rgba(0,0,0,0.08)] px-4 py-3"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#111827]">
                  <GraduationCap className="h-5 w-5 text-[#C98A2E]" strokeWidth={1.75} />
                </span>
                <span className="text-[14px] font-semibold text-[#111827]">Graduation</span>
              </motion.div>
            </motion.div>

            {/* Wedding - bottom left */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.7}
              className="absolute bottom-16 -left-2 sm:-left-10 lg:-left-14"
            >
<motion.div
                animate={floatAnimation(1.6)}
                whileHover={{ scale: 1.06 }}
                className="flex items-center gap-3 rounded-[18px] bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_12px_32px_rgba(0,0,0,0.08)] px-4 py-3"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#111827]">
                  <HeartHandshake className="h-5 w-5 text-[#C98A2E]" strokeWidth={1.75} />
                </span>
                <span className="text-[14px] font-semibold text-[#111827]">Wedding</span>
              </motion.div>
            </motion.div>

            {/* Family - bottom right */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.85}
              className="absolute bottom-6 -right-2 sm:-right-6 lg:-right-10"
            >
<motion.div
                animate={floatAnimation(2.4)}
                whileHover={{ scale: 1.06 }}
                className="flex items-center gap-3 rounded-[18px] bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_12px_32px_rgba(0,0,0,0.08)] px-4 py-3"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#111827]">
                  <Users className="h-5 w-5 text-[#C98A2E]" strokeWidth={1.75} />
                </span>
                <span className="text-[14px] font-semibold text-[#111827]">Family</span>
              </motion.div>
            </motion.div>

            {/* Badge - top center */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.95}
              className="absolute -top-4 left-1/2 -translate-x-1/2"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-xl border border-white/70 shadow-[0_10px_24px_rgba(0,0,0,0.08)] px-4 py-2"
              >
                <Award className="h-4 w-4 text-[#C98A2E]" />
                <span className="text-[12px] font-semibold text-[#111827]">Rating 4.9 ★★★★★</span>
              </motion.div>
            </motion.div>
          </div>

        </div>

        {/* ── Mobile: compact badges row ─────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 lg:hidden"
        >
          {BADGES.map((badge) => (
            <div
              key={badge.text}
              className="flex items-center gap-3 rounded-[16px] bg-white border border-[#E5E7EB] shadow-[0_8px_20px_rgba(0,0,0,0.05)] px-4 py-3"
            >
              {badge.icon}
              <span className="text-[13px] font-medium text-[#111827]">{badge.text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
