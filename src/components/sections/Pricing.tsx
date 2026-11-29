"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, type Variants, AnimatePresence } from "framer-motion";
import { Check, Star, ArrowRight, Camera } from "lucide-react";
import { publicContainerClass } from "@/lib/utils";
import type { PricingPlan, ServicePackageGroup } from "@/types/package";

export type { PricingPlan, ServicePackageGroup };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

interface PricingProps {
  groups?: ServicePackageGroup[];
  plans?: PricingPlan[];
  defaultServiceSlug?: string;
}

export default function Pricing({
  groups = [],
  plans = [],
  defaultServiceSlug,
}: PricingProps) {
  // Jika groups tidak disediakan tetapi plans disediakan (fallback backward compatibility)
  const effectiveGroups: ServicePackageGroup[] =
    groups.length > 0
      ? groups
      : plans.length > 0
      ? [
          {
            serviceSlug: "default",
            serviceTitle: "Katalog Paket",
            serviceDescription: "Pilihan paket fotografi terbaik untuk mengabadikan setiap momen Anda.",
            serviceDuration: "",
            serviceLocation: "",
            plans,
          },
        ]
      : [];

  const initialSlug =
    defaultServiceSlug && effectiveGroups.some((g) => g.serviceSlug === defaultServiceSlug)
      ? defaultServiceSlug
      : effectiveGroups[0]?.serviceSlug ?? "wedding";

  const [activeSlug, setActiveSlug] = useState<string>(initialSlug);

  const activeGroup =
    effectiveGroups.find((g) => g.serviceSlug === activeSlug) ?? effectiveGroups[0];

  return (
    <section
      id="harga"
      className="py-[120px] sm:py-[140px] relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #FAFAFA 100%)" }}
    >
      <div className={publicContainerClass}>
        {/* Header Section */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="text-center max-w-2xl mx-auto mb-16 sm:mb-20"
        >
          <span className="text-[11px] font-semibold text-[#C6A969] tracking-[0.3em] uppercase">
            Pilihan Paket
          </span>
          <h2 className="mt-4 text-[38px] sm:text-[52px] font-bold text-[#111827] leading-[1.15] tracking-tight">
            Investasi Momen Anda
          </h2>
          <p className="mt-4 sm:mt-6 text-[16px] sm:text-[17px] text-gray-500 leading-[1.8] font-light">
            Temukan paket fotografi yang paling sesuai dengan kebutuhan Anda. Pilih layanan di bawah ini untuk membandingkan fasilitas dan harga setiap paket.
          </p>
        </motion.div>

        {/* Navigation selector for all service package groups */}
        {effectiveGroups.length > 1 && (
          <div className="mb-14 sm:mb-16">
            <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 no-scrollbar px-2">
              {effectiveGroups.map((group) => {
                const isActive = group.serviceSlug === activeSlug;
                return (
                  <button
                    key={group.serviceSlug}
                    type="button"
                    onClick={() => setActiveSlug(group.serviceSlug)}
                    className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "bg-[#111827] text-white border border-[#C6A969] shadow-[0_4px_16px_rgba(17,24,39,0.15)] scale-[1.02]"
                        : "bg-white text-gray-600 border border-gray-200/90 hover:border-[#C6A969] hover:text-[#111827]"
                    }`}
                  >
                    {group.serviceTitle}
                  </button>
                );
              })}
            </div>

            {/* Keterangan Layanan Terpilih */}
            {activeGroup && (
              <motion.div
                key={`desc-${activeGroup.serviceSlug}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-6 text-center max-w-2xl mx-auto px-4"
              >
                <p className="text-sm sm:text-[15px] text-gray-600 font-normal leading-relaxed">
                  {activeGroup.serviceDescription}
                </p>
                {(activeGroup.serviceDuration || activeGroup.serviceLocation) && (
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-gray-400">
                    {activeGroup.serviceDuration && (
                      <span>Durasi: {activeGroup.serviceDuration}</span>
                    )}
                    {activeGroup.serviceDuration && activeGroup.serviceLocation && (
                      <span>•</span>
                    )}
                    {activeGroup.serviceLocation && (
                      <span>Lokasi: {activeGroup.serviceLocation}</span>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}

        {/* Pricing Cards Grid (3 Kartu per Layanan) */}
        {activeGroup && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeGroup.serviceSlug}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={stagger}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch"
            >
              {activeGroup.plans.map((plan) => (
                <motion.div
                  key={plan.id || plan.slug}
                  variants={fadeUp}
                  className={`group relative flex flex-col justify-between transition-all duration-500 rounded-[28px] sm:rounded-[32px] p-8 sm:p-10 ${
                    plan.highlighted
                      ? "bg-[#111827] border-2 border-[#C6A969] shadow-[0_24px_60px_rgba(17,24,39,0.18)] hover:shadow-[0_32px_80px_rgba(17,24,39,0.28)] z-10"
                      : "bg-white border border-gray-200/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:border-[#C6A969] hover:shadow-[0_20px_50px_rgba(198,169,105,0.08)]"
                  }`}
                >
                  {/* Luxury Badge untuk Paket Unggulan (e.g. MOST POPULAR) */}
                  {plan.badge && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#111827] border border-[#C6A969] text-white text-[10px] font-semibold tracking-[0.2em] uppercase shadow-[0_4px_16px_rgba(17,24,39,0.5)] z-20">
                      <Star className="h-3 w-3 text-[#C6A969] fill-[#C6A969]" />
                      <span>{plan.badge}</span>
                    </div>
                  )}

                  <div>
                    {/* Header Kartu: Judul Tier & Kategori */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3
                        className={`text-[24px] sm:text-[26px] font-bold tracking-tight ${
                          plan.highlighted ? "text-white" : "text-[#111827]"
                        }`}
                      >
                        {plan.name}
                      </h3>
                      {plan.maxPhotos !== null && plan.maxPhotos !== undefined && plan.maxPhotos > 0 && (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                            plan.highlighted
                              ? "bg-white/10 text-[#C6A969]"
                              : "bg-amber-50 text-amber-800 border border-amber-200/60"
                          }`}
                        >
                          <Camera className="h-3 w-3" />
                          {plan.maxPhotos} Foto Edit
                        </span>
                      )}
                    </div>

                    {/* Deskripsi Paket */}
                    <p
                      className={`text-[14px] sm:text-[15px] leading-relaxed font-light min-h-[56px] ${
                        plan.highlighted ? "text-gray-300" : "text-gray-500"
                      }`}
                    >
                      {plan.description || "Dokumentasi fotografi profesional dengan hasil terbaik."}
                    </p>

                    {/* Harga & Durasi */}
                    <div
                      className={`mt-6 mb-8 pb-8 border-b ${
                        plan.highlighted ? "border-white/10" : "border-gray-100/80"
                      }`}
                    >
                      <div className="flex flex-col gap-1">
                        <span
                          className={`text-[34px] sm:text-[40px] font-bold tracking-tight ${
                            plan.highlighted ? "text-white" : "text-[#111827]"
                          }`}
                        >
                          {plan.price}
                        </span>
                        <span
                          className={`text-[13px] sm:text-[14px] font-light tracking-wide ${
                            plan.highlighted ? "text-[#C6A969]" : "text-gray-400"
                          }`}
                        >
                          {plan.duration ? `Durasi: ${plan.duration}` : "Durasi disesuaikan"}
                        </span>
                      </div>
                    </div>

                    {/* Daftar Fasilitas */}
                    <ul className="flex flex-col gap-4 mb-10">
                      {plan.features.map((feature, idx) => (
                        <li key={`${plan.id}-feat-${idx}`} className="flex items-start gap-3.5">
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full mt-0.5">
                            <Check className="h-3.5 w-3.5 text-[#C6A969]" strokeWidth={2.5} />
                          </div>
                          <span
                            className={`text-[14px] sm:text-[15px] leading-relaxed font-light ${
                              plan.highlighted ? "text-gray-300" : "text-gray-600"
                            }`}
                          >
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tombol Pilih Paket ke Alur Booking */}
                  <Link
                    href={`/booking?service=${activeGroup.serviceSlug}&package=${plan.id}`}
                    aria-label={`Pilih paket ${plan.name} untuk layanan ${activeGroup.serviceTitle}`}
                    className={`flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 ${
                      plan.highlighted
                        ? "h-[54px] w-full bg-[#C98A2E] text-[15px] tracking-[0.2px] text-[#111827] shadow-[0_8px_24px_rgba(201,138,46,0.18)] hover:bg-[#B97818] hover:text-white hover:shadow-[0_12px_32px_rgba(201,138,46,0.28)] active:bg-[#A96E16]"
                        : "h-[50px] w-full border border-gray-200 text-[15px] tracking-wide text-[#111827] hover:border-[#111827] hover:shadow-md"
                    }`}
                  >
                    <span>Pilih Paket</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
