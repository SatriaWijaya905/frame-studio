"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Star, ArrowRight } from "lucide-react";
import { publicContainerClass } from "@/lib/utils";

export interface PricingPlan {
  id?: string;
  name: string;
  price: string;
  duration: string;
  description: string;
  features: string[];
  highlighted: boolean;
  badge?: string;
}

const fadeUp: any = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

const stagger: any = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

export default function Pricing({ plans }: { plans: PricingPlan[] }) {
  return (
    <section
      id="harga"
      className="py-[140px] relative overflow-hidden"
      style={{ background: "linear-gradient(180deg, #FFFFFF 0%, #FAFAFA 100%)" }}
    >
      <div className={publicContainerClass}>
        {/* Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeUp}
          className="text-center max-w-2xl mx-auto mb-24"
        >
          <span className="text-[11px] font-semibold text-[#C6A969] tracking-[0.3em] uppercase">
            Pilihan Paket
          </span>
          <h2 className="mt-4 text-[42px] sm:text-[52px] font-bold text-[#111827] leading-[1.15] tracking-tight">
            Investasi Momen Anda
          </h2>
          <p className="mt-6 text-[17px] text-gray-500 leading-[1.8] font-light">
            Temukan paket fotografi yang paling sesuai dengan kebutuhan Anda.
          </p>
        </motion.div>

        {/* Pricing Cards Grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={stagger}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-8 items-center"
        >
          {plans.map((plan) => (
            <Link
              key={plan.name}
              href="/booking"
              aria-label={`Booking paket ${plan.name}`}
              className={`group relative flex cursor-pointer flex-col justify-between transition-all duration-500 ${plan.highlighted
                  ? "bg-[#111827] border border-[#C6A969] rounded-[32px] p-10 sm:p-12 shadow-[0_24px_60px_rgba(17,24,39,0.15)] hover:shadow-[0_32px_80px_rgba(17,24,39,0.25)] py-14 lg:py-16 z-10"
                  : "bg-white border border-gray-200/80 rounded-[28px] p-10 sm:p-12 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:border-[#C6A969] hover:shadow-[0_20px_50px_rgba(198,169,105,0.08)]"
                }`}
            >
              {/* Luxury Badge for Popular Plan */}
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111827] border border-[#C6A969] text-white text-[10px] font-semibold tracking-[0.2em] uppercase shadow-[0_4px_16px_rgba(17,24,39,0.5)]">
                  <Star className="h-3 w-3 text-[#C6A969] fill-[#C6A969]" />
                  <span>{plan.badge}</span>
                </div>
              )}

              <div>
                {/* Plan Title */}
                <h3 className={`text-[26px] font-bold tracking-tight mb-4 ${plan.highlighted ? "text-white" : "text-[#111827]"}`}>
                  {plan.name}
                </h3>

                <p className={`text-[15px] leading-relaxed font-light min-h-[72px] ${plan.highlighted ? "text-gray-300" : "text-gray-500"}`}>
                  {plan.description}
                </p>

                {/* Price & Duration */}
                <div className={`mt-8 mb-10 pb-10 border-b ${plan.highlighted ? "border-white/10" : "border-gray-100/80"}`}>
                  <div className="flex flex-col gap-1">
                    <span className={`text-[36px] sm:text-[42px] font-bold tracking-tight ${plan.highlighted ? "text-white" : "text-[#111827]"}`}>
                      {plan.price}
                    </span>
                    <span className={`text-[14px] font-light tracking-wide ${plan.highlighted ? "text-[#C6A969]" : "text-gray-400"}`}>
                      {plan.duration}
                    </span>
                  </div>
                </div>

                {/* Features List */}
                <ul className="flex flex-col gap-5 mb-12">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-4">
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full mt-0.5">
                        <Check className="h-3.5 w-3.5 text-[#C6A969]" strokeWidth={2.5} />
                      </div>
                      <span className={`text-[15px] leading-relaxed font-light ${plan.highlighted ? "text-gray-300" : "text-gray-600"}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <div
                className={plan.highlighted
                  ? "flex h-[56px] w-full items-center justify-center gap-2 rounded-full bg-[#C98A2E] text-[15px] font-semibold tracking-[0.2px] text-[#111827] shadow-[0_8px_24px_rgba(201,138,46,0.18)] transition-all duration-300 ease-in-out hover:bg-[#B97818] hover:text-white hover:shadow-[0_12px_32px_rgba(201,138,46,0.28)] active:bg-[#A96E16]"
                  : "flex h-[52px] w-full items-center justify-center gap-2 rounded-full border border-gray-200 text-[15px] font-semibold tracking-wide text-[#111827] transition-all duration-300 group-hover:border-[#111827] group-hover:shadow-md"}
              >
                Pilih Paket
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </div>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

