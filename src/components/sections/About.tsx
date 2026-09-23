"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { Camera, Star, Users, Calendar, Wand2, Sparkles, Heart, ArrowRight } from "lucide-react";
import { publicContainerClass } from "@/lib/utils";

const STATS = [
  { label: "Tahun Berdiri", value: 2018, suffix: "", icon: Calendar },
  { label: "Klien Puas", value: 5000, suffix: "+", icon: Users },
  { label: "Google Rating", value: "4.9", suffix: "", icon: Star },
  { label: "Professional Team", value: 12, suffix: "+", icon: Camera },
];

const CHECKLIST = [
  { label: "Professional Photographer", icon: Camera },
  { label: "Premium Editing", icon: Wand2 },
  { label: "Luxury Studio", icon: Sparkles },
  { label: "Customer Satisfaction", icon: Heart },
];

function Counter({ value, suffix }: { value: number | string; suffix: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const isFloat = typeof value === "string" && value.includes(".");
  const numValue = typeof value === "string" ? parseFloat(value) : value;

  const count = useMotionValue(0);
  const display = useTransform(count, (latest) => {
    if (isFloat) return latest.toFixed(1) + suffix;
    return Math.round(latest) + suffix;
  });

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, numValue, { duration: 2.5, ease: [0.16, 1, 0.3, 1] });
      return controls.stop;
    }
  }, [isInView, numValue, count]);

  return <motion.span ref={ref}>{display}</motion.span>;
}

export default function About() {
  return (
    <section id="tentang" className="w-full bg-white py-[140px] overflow-hidden">
      <div className={publicContainerClass}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 lg:gap-28 items-center">

          {/* Left Column - Premium Image Composition */}
          <div className="relative w-full">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="relative rounded-[40px] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.08)] aspect-[4/5] bg-gray-100 group"
            >
              <img
                src="/images/papyrusphoto_com/48d54278e26df47b.webp"
                alt="Behind the scenes Frame Studio"
                className="w-full h-full object-cover transition-transform duration-[3s] ease-out group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-black/5" />
            </motion.div>

            {/* Floating Experience Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-12 -left-6 sm:-left-12 z-20"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="flex items-center gap-4 rounded-[20px] bg-white/90 backdrop-blur-xl border border-white/20 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#111827]">
                  <Calendar className="h-5 w-5 text-[#C6A969]" />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-gray-500 uppercase tracking-widest">Experience</p>
                  <p className="text-[18px] font-bold text-[#111827]">Since 2018</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Bottom Floating Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-10 -right-6 sm:-right-10 z-20"
            >
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="flex items-center gap-5 rounded-[24px] bg-[#111827]/95 backdrop-blur-xl border border-white/10 p-5 shadow-[0_20px_40px_rgba(0,0,0,0.2)]"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-[#C6A969] fill-[#C6A969]" />
                    ))}
                  </div>
                  <p className="text-[15px] font-medium text-white mt-1">
                    <span className="font-bold text-[#C6A969]">5000+</span> Happy Clients
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
                  <Heart className="h-4 w-4 fill-white" />
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Right Column - Premium Content */}
          <div className="flex flex-col pt-8 lg:pt-0">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="inline-block text-[12px] font-semibold text-[#C6A969] tracking-[0.2em] uppercase mb-4">
                About Frame Studio
              </span>
              <h2 className="text-[40px] sm:text-[48px] lg:text-[56px] font-bold text-[#111827] leading-[1.1] tracking-[-0.02em]">
                Kami Mengabadikan Cerita, <br className="hidden sm:block" />
                <span className="text-gray-400 font-light italic">Bukan Sekadar Foto.</span>
              </h2>
              <p className="mt-6 text-[18px] text-gray-500 leading-[1.8] max-w-[520px] font-normal">
                Setiap momen memiliki nilai keabadian. Di Frame Studio, kami menggabungkan
                estetika visual premium dengan teknik sinematik untuk menciptakan mahakarya
                fotografi yang elegan, minimalis, dan penuh makna.
              </p>
            </motion.div>

            {/* Premium Statistics Grid */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-2 gap-4 sm:gap-6 mt-12"
            >
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="group flex flex-col p-6 rounded-[24px] bg-[#F8F8F8] hover:bg-[#111827] border border-gray-100 hover:border-[#111827] transition-all duration-500 ease-out hover:-translate-y-2 shadow-sm hover:shadow-[0_20px_40px_rgba(17,24,39,0.15)]"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-[12px] bg-white group-hover:bg-white/10 transition-colors duration-500 shadow-sm">
                    <stat.icon className="h-4 w-4 text-[#111827] group-hover:text-[#C6A969]" strokeWidth={2.5} />
                  </div>
                  <span className="text-[32px] sm:text-[36px] font-bold text-[#111827] group-hover:text-white transition-colors duration-500 tracking-tight leading-none">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </span>
                  <span className="text-[14px] sm:text-[15px] font-medium text-gray-500 group-hover:text-gray-400 transition-colors duration-500 mt-2">
                    {stat.label}
                  </span>
                </div>
              ))}
            </motion.div>

            {/* Elegant Checklist */}
            <motion.ul
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6"
            >
              {CHECKLIST.map((item, index) => (
                <li key={index} className="flex items-center gap-3.5 group">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-[#F8F8F8] group-hover:bg-[#C6A969]/10 transition-colors duration-300">
                    <item.icon className="h-3.5 w-3.5 text-[#111827] group-hover:text-[#C6A969] transition-colors duration-300" strokeWidth={2.5} />
                  </div>
                  <span className="text-[15px] font-medium text-[#111827] group-hover:text-[#C6A969] transition-colors duration-300">
                    {item.label}
                  </span>
                </li>
              ))}
            </motion.ul>

            {/* Large CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mt-14"
            >
              <Link
                href="/tentang"
                className="group inline-flex h-[56px] items-center gap-3 rounded-full bg-[#111827] px-9 text-[16px] font-semibold text-white shadow-[0_8px_20px_rgba(17,24,39,0.2)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#1f2937] hover:shadow-[0_12px_25px_rgba(17,24,39,0.25)]"
              >
                Tentang Kami
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </div>
              </Link>
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
}
