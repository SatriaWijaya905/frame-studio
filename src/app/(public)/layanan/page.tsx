"use client";

import { motion } from "framer-motion";
import {
  GraduationCap,
  Heart,
  Church,
  Users,
  UserCircle,
  Package,
  Briefcase,
  CalendarDays,
  Clock,
  ImageIcon,
  MapPin,
  ArrowRight,
  Camera,
  Sparkles,
  Clock3,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import LayananHero from "@/components/layanan/Hero";
import { SERVICES } from "@/data/layanan";
import CTA from "@/components/contact/CTA";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ServiceItem {
  icon: LucideIcon;
  title: string;
  description: string;
  duration: string;
  location: string;
  results: string;
  image: string;
}

const STEPS = [
  {
    number: "01",
    title: "Pilih Paket",
    description: "Temukan layanan dan paket yang paling sesuai dengan kebutuhan Anda.",
  },
  {
    number: "02",
    title: "Hubungi Kami",
    description: "Konsultasikan momen Anda bersama tim profesional kami secara gratis.",
  },
  {
    number: "03",
    title: "Jadwalkan Sesi",
    description: "Tentukan tanggal dan lokasi sesi foto yang paling nyaman untuk Anda.",
  },
  {
    number: "04",
    title: "Nikmati Hasil Foto",
    description: "Terima karya fotografi premium Anda dan kenang setiap momennya.",
  },
];

const WHY_US = [
  {
    icon: Camera,
    title: "Fotografer Profesional",
    description:
      "Tim fotografer berpengalaman dengan portofolio ribuan sesi yang konsisten dan berkualitas tinggi.",
  },
  {
    icon: Sparkles,
    title: "Kualitas Visual Premium",
    description:
      "Peralatan kamera, pencahayaan, dan pasca-produksi setara standar internasional.",
  },
  {
    icon: Clock3,
    title: "Pengerjaan Tepat Waktu",
    description:
      "Estimasi penyelesaian yang jelas dan selalu kami penuhi tanpa mengorbankan kualitas.",
  },
  {
    icon: ShieldCheck,
    title: "Harga Transparan",
    description:
      "Tidak ada biaya tersembunyi. Anda mendapatkan apa yang telah disepakati sejak awal.",
  },
];

// ─── Animation Variants ───────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LayananPage() {
  return (
    <main className="w-full bg-[#FFFFFF] text-[#111827]">

      {/* ── SECTION 1: HERO ──────────────────────────────────────────────────── */}
      <LayananHero />

      {/* ── SECTION 2: SERVICE CARDS ──────────────────────────────────────────── */}
      <section className="py-[120px] bg-[#FAFAFA]">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-[40px]">

          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <span className="inline-block text-[12px] font-semibold text-[#C98A2E] tracking-[0.25em] uppercase mb-4">
              APA YANG KAMI TAWARKAN
            </span>
            <h2 className="text-[38px] sm:text-[48px] font-bold text-[#111827] leading-[1.1] tracking-tight">
              Sembilan Layanan<br />
              <span className="text-gray-400 font-light italic">untuk Setiap Kebutuhan Anda</span>
            </h2>
          </motion.div>

          {/* Cards grid */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  variants={cardVariants}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all duration-400 hover:border-[#C98A2E]/40 hover:shadow-[0_12px_40px_rgba(17,24,39,0.09)]"
                >
                  <Link href={`/layanan/${service.slug}`} className="block h-full">
                    <div className="relative h-[180px] w-full shrink-0 overflow-hidden bg-gray-100">
                      <img
                        src={service.image}
                        alt={service.title}
                        className="h-full w-full object-cover transition-transform duration-[2500ms] ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/90 shadow-sm backdrop-blur-md">
                        <Icon className="h-5 w-5 text-[#C98A2E]" strokeWidth={1.75} />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="mb-2 text-[18px] font-semibold tracking-tight text-[#111827]">
                        {service.title}
                      </h3>
                      <p className="mb-5 flex-grow text-[13px] font-light leading-[1.7] text-gray-500">
                        {service.description}
                      </p>

                      <div className="mb-5 flex flex-col gap-2 border-t border-[#F3F4F6] pt-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-[#C98A2E]" strokeWidth={2} />
                          <span className="text-[12px] font-light text-gray-500">
                            <span className="font-medium text-[#111827]">Durasi: </span>
                            {service.duration}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C98A2E]" strokeWidth={2} />
                          <span className="text-[12px] font-light text-gray-500">
                            <span className="font-medium text-[#111827]">Lokasi: </span>
                            {service.location}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#C98A2E]" strokeWidth={2} />
                          <span className="text-[12px] font-light text-gray-500">
                            <span className="font-medium text-[#111827]">Jumlah hasil: </span>
                            {service.results}
                          </span>
                        </div>
                      </div>

                      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#111827] transition-colors duration-300 group-hover:text-[#C98A2E]">
                        Lihat Detail
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 3: BOOKING PROCESS ────────────────────────────────────────── */}
      <section className="py-[120px] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-[40px]">

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center max-w-xl mx-auto mb-20"
          >
            <span className="inline-block text-[12px] font-semibold text-[#C98A2E] tracking-[0.25em] uppercase mb-4">
              CARA KERJA KAMI
            </span>
            <h2 className="text-[38px] sm:text-[48px] font-bold text-[#111827] leading-[1.1] tracking-tight">
              Proses Booking<br />
              <span className="text-gray-400 font-light italic">Sangat Mudah</span>
            </h2>
          </motion.div>

          {/* Steps */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative"
          >
            {/* Connector line (desktop only) */}
            <div className="hidden lg:block absolute top-[36px] left-[12.5%] right-[12.5%] h-px bg-[#E5E7EB] z-0" />

            {STEPS.map((step, i) => (
              <motion.div
                key={step.number}
                variants={cardVariants}
                className="relative z-10 flex flex-col items-center text-center"
              >
                {/* Circle */}
                <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#111827] border-4 border-white shadow-[0_8px_24px_rgba(17,24,39,0.15)] mb-6 shrink-0">
                  <span className="text-[18px] font-bold text-[#C98A2E] tracking-tight">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-[18px] font-semibold text-[#111827] tracking-tight mb-3">
                  {step.title}
                </h3>
                <p className="text-[14px] text-gray-500 leading-[1.7] font-light max-w-[220px]">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 4: WHY FRAME STUDIO ──────────────────────────────────────── */}
      <section className="py-[120px] bg-[#FAFAFA]">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-[40px]">

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center max-w-xl mx-auto mb-16"
          >
            <span className="inline-block text-[12px] font-semibold text-[#C98A2E] tracking-[0.25em] uppercase mb-4">
              KEUNGGULAN KAMI
            </span>
            <h2 className="text-[38px] sm:text-[48px] font-bold text-[#111827] leading-[1.1] tracking-tight">
              Mengapa Memilih<br />
              <span className="text-gray-400 font-light italic">Frame Studio?</span>
            </h2>
            <p className="mt-5 text-[17px] text-gray-500 font-light leading-[1.7]">
              Kami percaya setiap momen layak diabadikan dengan kualitas terbaik dan pelayanan yang tulus.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {WHY_US.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  variants={cardVariants}
                  className="group flex flex-col items-start bg-white rounded-[28px] border border-[#E5E7EB] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:border-[#C98A2E]/40 hover:shadow-[0_12px_40px_rgba(17,24,39,0.08)] transition-all duration-400"
                >
                  <div className="flex h-[60px] w-[60px] items-center justify-center rounded-[18px] bg-[#F8F8F8] group-hover:bg-[#111827] transition-colors duration-400 mb-7">
                    <Icon className="h-7 w-7 text-[#C98A2E]" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-[18px] font-semibold text-[#111827] tracking-tight mb-3">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-gray-500 leading-[1.75] font-light">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      <CTA />

    </main>
  );
}
