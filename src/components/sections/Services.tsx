"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { publicContainerClass } from "@/lib/utils";

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  accent: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: "wisuda",
    title: "Wisuda",
    description: "Sesi foto kelulusan yang menonjolkan kebanggaan, elegansi, dan momen spesial dengan hasil edit premium.",
    imageUrl: "/images/awsimages_detik_net_id/6d4de1e108a5eda0.jpeg",
    accent: "Kebanggaan & Elegansi",
  },
  {
    id: "prewedding",
    title: "Prewedding",
    description: "Cerita cinta Anda dituangkan dalam komposisi visual romantis, artistik, dan memikat untuk kenangan abadi.",
    imageUrl: "/images/images_unsplash_com/e9431da4f5206a33.jpg",
    accent: "Romantis & Editorial",
  },
  {
    id: "wedding",
    title: "Wedding",
    description: "Dokumentasi momen akad, resepsi, dan kebersamaan dalam gaya sinematik yang tak terlupakan.",
    imageUrl: "/images/images_unsplash_com/071ee7065bd4d17e.jpg",
    accent: "Sinematik & Lengkap",
  },
  {
    id: "family",
    title: "Family",
    description: "Sesi keluarga hangat yang menangkap ekspresi alami, kebersamaan, dan momen dekat yang ingin diingat selamanya.",
    imageUrl: "/images/images_unsplash_com/b91886fae8b682f5.jpg",
    accent: "Hangat & Personal",
  },
  {
    id: "product",
    title: "Product & UMKM",
    description: "Visual produk yang tajam, bersih, dan profesional untuk meningkatkan daya tarik brand dan penjualan Anda.",
    imageUrl: "/images/images_unsplash_com/e5509e67b2620002.jpg",
    accent: "Branding & Produk",
  },
  {
    id: "portrait",
    title: "Portrait",
    description: "Potret personal yang menampilkan karakter, kepercayaan diri, dan identitas Anda secara autentik.",
    imageUrl: "/images/images_unsplash_com/4d5bf3227440606c.jpg",
    accent: "Personal & Profesional",
  },
  {
    id: "pas-foto",
    title: "Pas Foto",
    description: "Pas foto profesional untuk kebutuhan dokumen dengan pilihan background merah, biru, atau putih serta hasil digital dan cetak.",
    imageUrl: "/images/pas-foto-placeholder.svg",
    accent: "Digital & Cetak",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function Services() {
  return (
    <section id="layanan" className="w-full bg-[#F8F7F4] pt-24 pb-24 lg:pt-32 lg:pb-32">
      <div className={publicContainerClass}>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          custom={0}
          variants={fadeUp}
          className="mb-14 flex flex-col gap-6 lg:mb-18 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <span className="mb-3 block text-[11px] font-semibold tracking-[0.25em] text-[#C4A55A] uppercase">
              Layanan Kami
            </span>
            <h2 className="text-4xl font-light tracking-tight text-[#111827] lg:text-5xl">
              Solusi fotografi untuk setiap momen penting.
            </h2>
          </div>

          <Link
            href="/layanan"
            className="group inline-flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#111827] transition-colors hover:text-[#C4A55A]"
          >
            Lihat Semua Layanan
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#111827]/15 transition-all duration-300 group-hover:border-[#C4A55A] group-hover:bg-[#C4A55A]/10">
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </div>
          </Link>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {SERVICES.map((service, index) => (
            <motion.article
              key={service.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-[0_14px_42px_rgba(17,24,39,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_52px_rgba(17,24,39,0.08)]"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={service.imageUrl}
                  alt={service.title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/80 via-[#111827]/15 to-transparent" />
                <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur-sm">
                  {service.accent}
                </div>
              </div>

              <div className="flex h-[240px] flex-col justify-between p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C4A55A]">
                      0{index + 1}
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8F7F4] text-[#111827] transition-all duration-300 group-hover:border-[#C4A55A] group-hover:text-[#C4A55A]">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </div>

                  <h3 className="text-2xl font-semibold tracking-tight text-[#111827]">{service.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#6B7280]">{service.description}</p>
                </div>

                <div className="mt-6">
                  <Link
                    href={`/layanan/${service.id === "product" ? "produk-umkm" : service.id}`}
                    className="group/cta inline-flex items-center gap-2 rounded-full bg-[#111827] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#C4A55A] hover:text-[#111827]"
                  >
                    Lihat Detail
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}