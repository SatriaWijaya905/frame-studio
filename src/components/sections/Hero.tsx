"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Camera } from "lucide-react";
import { cn, publicContainerClass } from "@/lib/utils";

const collageImages = [
  {
    src: "/images/papyrusphoto_com/e25feb2b5060aa54.webp",
    alt: "Wedding couple portrait by Frame Studio",
    className:
      "absolute inset-[8%_9%_12%_8%] sm:inset-[10%_12%_12%_10%] lg:inset-[10%_12%_10%_9%]",
  },
  {
    src: "/images/images_unsplash_com/edf5c6a497498b2f.jpg",
    alt: "Wedding photography detail",
    className:
      "absolute right-[2%] top-[5%] w-[38%] sm:w-[40%] rotate-[-4deg] border-[3px] border-white/80 shadow-[0_24px_50px_rgba(17,24,39,0.16)]",
  },
  {
    src: "/images/papyrusphoto_com/f57982ec16290649.webp",
    alt: "Graduation portrait",
    className:
      "absolute left-[3%] bottom-[4%] w-[34%] sm:w-[36%] rotate-[3deg] border-[3px] border-white/80 shadow-[0_24px_50px_rgba(17,24,39,0.16)]",
  },
];

export default function Hero() {
  return (
    <section
      id="beranda"
      className="relative w-full bg-[#FFFFFF] pt-[96px] pb-[96px] lg:pt-[120px] lg:min-h-screen"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[-10%] top-[-12%] h-[700px] w-[700px] rounded-full bg-[rgba(198,169,105,0.08)] blur-[120px]" />
        <div className="absolute bottom-[-12%] right-[-8%] h-[800px] w-[800px] rounded-full bg-[rgba(17,24,39,0.04)] blur-[140px]" />
      </div>

      <div className={cn(publicContainerClass, "relative z-10")}> 
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col items-start lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white/90 px-3.5 py-1.5 text-[13px] font-medium tracking-[0.16em] text-[#111827] uppercase"
            >
              <Camera className="h-4 w-4 text-[#C6A969]" strokeWidth={2} />
              <span>Premium Photography</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-[38px] font-bold leading-[1.08] tracking-[-0.04em] text-[#111827] sm:text-[48px] lg:text-[62px]"
            >
              Abadikan Momen <br />
              <span className="font-light italic text-[#6B7280]">Berharga Anda.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-[560px] text-[17px] font-normal leading-[1.7] text-[#4B5563]"
            >
              Frame Studio merupakan pilihan tepat untuk mengabadikan momen
              berharga dengan layanan fotografi yang profesional dan mudah dipesan.

            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row"
            >
              <Link
                href="/booking"
                className="inline-flex h-[48px] w-full items-center justify-center rounded-[14px] bg-[#111827] px-[24px] text-[15px] font-semibold text-white transition-all duration-300 hover:bg-[#1f2937] sm:w-auto"
              >
                Booking Sekarang
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="mt-12 flex w-full max-w-[560px] items-center gap-8 sm:gap-10"
            >
              {[
                { label: "Klien Puas", value: "500+" },
                { label: "Pengalaman", value: "10 Thn" },
                { label: "Sesi Foto", value: "2.5K+" },
              ].map((stat) => (
                <div key={stat.label} className="flex min-w-0 flex-col gap-1">
                  <span className="text-[22px] font-bold tracking-[-0.04em] text-[#111827] sm:text-[24px]">
                    {stat.value}
                  </span>
                  <span className="text-[12px] font-medium text-[#6B7280] sm:text-[14px]">
                    {stat.label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>

          <div className="relative lg:col-span-7">
            <div className="relative mx-auto h-[430px] w-full max-w-[620px] overflow-visible sm:h-[520px] lg:h-[700px]">
              <div className="absolute inset-[4%_2%_2%_2%] rounded-[30px] bg-[#F5F2EC] shadow-[0_30px_80px_rgba(15,23,42,0.08)]" />

              {collageImages.map((image, index) => (
                <motion.img
                  key={image.alt}
                  initial={{ opacity: 0, scale: 1.02, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    duration: 0.9,
                    delay: 0.25 + index * 0.15,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  src={image.src}
                  alt={image.alt}
                  className={`${image.className} h-[58%] rounded-[28px] object-cover sm:h-[60%] lg:h-[68%]`}
                />
              ))}

              <div className="absolute left-[-2%] top-8 flex origin-top-left -rotate-90 items-center gap-2 text-[10px] font-medium tracking-[0.28em] text-[#C6A969] uppercase sm:text-[11px]">
                <span className="h-px w-8 bg-[#C6A969]/70" />
                Frame
              </div>

              <div className="absolute right-3 bottom-8 flex items-center gap-2.5 text-[9px] font-medium tracking-[0.24em] text-[#111827]/70 uppercase sm:bottom-10 sm:right-6 sm:text-[10px]">
                <span className="text-[#C6A969]">01</span>
                <span className="h-px w-9 bg-[#111827]/20 sm:w-12" />
                Capturing Your Moments
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}