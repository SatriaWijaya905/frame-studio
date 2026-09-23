"use client";

import { motion } from "framer-motion";
import { publicContainerClass } from "@/lib/utils";

interface FeatureItem {
  title: string;
  description: string;
}

const FEATURES: FeatureItem[] = [
  {
    title: "Fotografer Profesional",
    description: "Tim ahli dengan ketajaman artistik dan pengalaman bertahun-tahun dalam mengabadikan momen berharga.",
  },
  {
    title: "Kualitas Premium",
    description: "Didukung peralatan kelas atas dan proses kurasi editorial untuk hasil akhir yang sempurna.",
  },
  {
    title: "Proses Cepat",
    description: "Alur kerja yang efisien memastikan karya terbaik tiba di tangan Anda tepat pada waktunya.",
  },
  {
    title: "Harga Transparan",
    description: "Integritas tanpa biaya tersembunyi, memberikan ketenangan di setiap tahap perencanaan Anda.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function WhyChooseUs() {
  return (
    <section id="tentang" className="w-full bg-[#FAFAF9] pt-24 pb-20 lg:pt-32 lg:pb-28">
      <div className={publicContainerClass}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center">

          {/* LEFT: Typography & Feature List */}
          <div className="lg:col-span-6 lg:pr-6">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              custom={0}
              variants={fadeUp}
            >
              <span className="mb-4 block text-[11px] font-semibold tracking-[0.25em] text-[#C6A969] uppercase">
                Keunggulan Kami
              </span>
              <h2 className="text-4xl lg:text-5xl font-light tracking-tight text-[#0E1524] leading-tight mb-6">
                Mengapa Memilih{" "}
                <br className="hidden md:block" />
                <em className="font-serif not-italic font-medium">Frame Studio?</em>
              </h2>
              <p className="text-[15px] leading-relaxed text-zinc-500 max-w-md mb-14">
                Lebih dari sekadar dokumentasi — kami menyajikan karya visual bernilai seni tinggi dengan pendekatan sinematik yang menceritakan kisah Anda secara autentik.
              </p>
            </motion.div>

            {/* Feature List */}
            <div>
              {FEATURES.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  custom={0.1 * (index + 1)}
                  variants={fadeUp}
                  className="group flex items-start gap-5 py-5 border-t border-zinc-200/80 last:border-b last:border-zinc-200/80"
                >
                  <span className="shrink-0 text-[11px] font-semibold tracking-widest text-[#C6A969] pt-0.5">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-medium tracking-wide text-[#0E1524] mb-1 transition-colors duration-300 group-hover:text-[#C6A969]">
                      {feature.title}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-zinc-500 max-w-xs">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* RIGHT: Photography Visual */}
          <div className="lg:col-span-6 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full aspect-[4/5] overflow-hidden"
            >
              <img
                src="/images/cdn_shopify_com/9effed41a6df869e.jpg"
                alt="Fotografer profesional di balik layar"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {/* Very subtle cool overlay */}
              <div className="absolute inset-0 bg-[#0E1524]/8" />
            </motion.div>

            {/* Thin gold accent frame — very subtle, editorial detail */}
            <div className="absolute -bottom-5 -right-5 w-[78%] h-[88%] border border-[#C6A969]/25 pointer-events-none hidden lg:block" />
          </div>

        </div>
      </div>
    </section>
  );
}