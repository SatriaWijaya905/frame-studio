"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { publicContainerClass } from "@/lib/utils";
import { ArrowRight, ArrowUpRight } from "lucide-react";

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: "wisuda",
    title: "Wisuda",
    description: "Abadikan momen kelulusan dengan hasil profesional nan elegan.",
    // Reliable graduation photo from Unsplash
    imageUrl: "/images/awsimages_detik_net_id/6d4de1e108a5eda0.jpeg",
  },
  {
    id: "prewedding",
    title: "Prewedding",
    description: "Narasi visual romantis yang menangkap esensi cinta Anda.",
    imageUrl: "/images/images_unsplash_com/e9431da4f5206a33.jpg",
  },
  {
    id: "wedding",
    title: "Wedding",
    description: "Dokumentasi magis di hari paling bersejarah Anda.",
    imageUrl: "/images/images_unsplash_com/071ee7065bd4d17e.jpg",
  },
  {
    id: "family",
    title: "Family",
    description: "Potret kehangatan keluarga yang abadi sepanjang masa.",
    imageUrl: "/images/images_unsplash_com/b91886fae8b682f5.jpg",
  },
  {
    id: "product",
    title: "Product",
    description: "Representasi visual tajam untuk meningkatkan nilai brand Anda.",
    imageUrl: "/images/images_unsplash_com/e5509e67b2620002.jpg",
  },
  {
    id: "portrait",
    title: "Portrait",
    description: "Tampilkan karakter terbaik melalui bidikan personal branding.",
    imageUrl: "/images/images_unsplash_com/4d5bf3227440606c.jpg",
  },
];

const getGridClass = (index: number) => {
  // Wisuda: large feature card spanning 2 cols and 2 rows on desktop
  if (index === 0) return "md:col-span-2 lg:col-span-2 lg:row-span-2 h-[480px] md:h-[520px] lg:h-auto";
  // Portrait: spans 2 cols on tablet
  if (index === 5) return "md:col-span-2 lg:col-span-1 h-[320px] lg:h-auto";
  return "col-span-1 h-[320px] lg:h-auto";
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function Services() {
  return (
    <section id="layanan" className="w-full bg-[#0E1524] pt-24 pb-24 lg:pt-32 lg:pb-32">
      <div className={publicContainerClass}>

        {/* Section Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          custom={0}
          variants={fadeUp}
          className="flex flex-col md:flex-row md:items-end justify-between mb-14 lg:mb-20 gap-6"
        >
          <div>
            <span className="mb-3 block text-[11px] font-semibold tracking-[0.25em] text-[#C6A969] uppercase">
              Portfolio Layanan
            </span>
            <h2 className="text-4xl lg:text-6xl font-light tracking-tight text-white">
              <em className="font-serif not-italic font-medium">Layanan</em>{" "}
              Kami
            </h2>
          </div>

          <Link
            href="/layanan"
            className="group inline-flex items-center gap-3 text-[13px] font-medium tracking-[0.12em] uppercase text-white/70 transition-all duration-300 hover:text-[#C6A969]"
          >
            Lihat Semua Portfolio
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 transition-all duration-300 group-hover:border-[#C6A969]">
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </div>
          </Link>
        </motion.div>

        {/* Portfolio Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 lg:auto-rows-[320px]">
          {SERVICES.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative overflow-hidden bg-[#1a2236] ${getGridClass(index)}`}
            >
              {/* Photography Image */}
              <img
                src={service.imageUrl}
                alt={service.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]"
                loading="lazy"
              />

              {/* Permanent readable gradient at bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

              {/* Content layer */}
              <div className="absolute inset-0 flex flex-col justify-between p-6 lg:p-7">
                {/* Top: number + arrow */}
                <div className="flex items-start justify-between">
                  <span className="text-[11px] font-medium tracking-[0.2em] text-white/50">
                    0{index + 1}
                  </span>
                  <div className="h-8 w-8 rounded-full border border-white/25 flex items-center justify-center opacity-0 -translate-y-1 transition-all duration-400 group-hover:opacity-100 group-hover:translate-y-0 group-hover:border-[#C6A969]/60">
                    <ArrowUpRight className="h-3.5 w-3.5 text-white/80" />
                  </div>
                </div>

                {/* Bottom: title + description */}
                <div>
                  <h3 className="text-xl lg:text-2xl font-light tracking-wide text-white mb-1.5 leading-tight">
                    <em className="font-serif not-italic">{service.title}</em>
                  </h3>
                  <p className="text-[13px] leading-relaxed text-white/60 opacity-0 translate-y-2 transition-all duration-400 group-hover:opacity-100 group-hover:translate-y-0 max-w-[85%]">
                    {service.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}