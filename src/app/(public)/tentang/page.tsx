"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  Camera,
  Star,
  Award,
  ChevronRight,
  MonitorPlay,
  CheckCircle2,
  Image as ImageIcon,
  Zap,
  Package,
  Headphones,
} from "lucide-react";
import {
    FaInstagram,
    FaLinkedin,
    FaXTwitter
} from "react-icons/fa6";
import CTA from "@/components/contact/CTA";

const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
    },
  },
};

export default function TentangPage() {
  return (
    <main className="w-full bg-[#FFFFFF] text-[#111827]">
      
      {/* SECTION 1: HERO */}
      <section className="relative w-full py-[120px] overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-[radial-gradient(circle_at_top_left,_rgba(201,138,46,.08),_transparent_70%)] pointer-events-none" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[radial-gradient(circle_at_top_right,_rgba(17,24,39,.04),_transparent_70%)] pointer-events-none" />

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 lg:px-[40px]">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-[10%]">
            
            {/* LEFT */}
            <div className="w-full lg:w-[45%] flex flex-col items-start text-left">
              <motion.span
                custom={0}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="inline-block text-[12px] font-semibold text-[#111827] tracking-[0.2em] uppercase mb-4"
              >
                TENTANG KAMI
              </motion.span>

              <motion.h1
                custom={1}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="text-[48px] sm:text-[64px] font-bold leading-[1.1] tracking-tight mb-6"
              >
                Tentang<br />
                Frame Studio
              </motion.h1>

              <motion.p
                custom={2}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="text-[18px] text-gray-500 leading-[1.6] mb-10 font-light"
              >
                Kami adalah studio fotografi premium yang mendedikasikan diri untuk merangkai cerita visual terbaik. Dengan estetika editorial yang modern, setiap frame dirancang untuk memberikan impresi mendalam.
              </motion.p>

              <motion.div
                custom={3}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="flex items-center gap-6 mb-16"
              >
                <Link
                  href="/booking"
                  aria-label="Booking sekarang"
                  className="inline-flex h-[52px] items-center justify-center rounded-full bg-[#111827] px-8 text-[15px] font-medium text-white transition-all hover:bg-gray-800"
                >
                  Booking Sekarang
                </Link>
                <Link
                  href="/galeri"
                  aria-label="Lihat portofolio"
                  className="flex items-center gap-2 text-[15px] font-medium text-[#111827] transition-colors hover:text-[#C98A2E]"
                >
                  Lihat Portofolio <ChevronRight className="w-4 h-4" />
                </Link>
              </motion.div>

              {/* Stats */}
              <motion.div
                custom={4}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="flex items-center gap-12"
              >
                <div>
                  <div className="text-[32px] font-bold text-[#111827]">2018</div>
                  <div className="text-[13px] text-gray-500 mt-1">Studio Berdiri</div>
                </div>
                <div>
                  <div className="text-[32px] font-bold text-[#111827]">5000+</div>
                  <div className="text-[13px] text-gray-500 mt-1">Klien Puas</div>
                </div>
                <div>
                  <div className="text-[32px] font-bold text-[#111827]">4.9★</div>
                  <div className="text-[13px] text-gray-500 mt-1">Google Rating</div>
                </div>
              </motion.div>
            </div>

            {/* RIGHT */}
            <motion.div
              custom={5}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="w-full lg:w-[55%] relative"
            >
              <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-[4/5] w-full rounded-[32px] overflow-hidden shadow-[0_24px_60px_rgba(17,24,39,0.08)] border border-[#E5E7EB]">
                <img
                  src="/images/papyrusphoto_com/5602611adf6c2bc3.webp"
                  alt="Peralatan Studio Fotografi"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Floating Information Card */}
              <div className="absolute -bottom-8 -left-8 bg-white/70 backdrop-blur-xl border border-[#E5E7EB] shadow-[0_16px_40px_rgba(0,0,0,0.06)] rounded-[24px] p-6 w-[280px]">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[16px]">📷</span>
                    <span className="text-[14px] font-medium text-[#111827]">Berdiri Sejak 2018</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[16px]">⭐</span>
                    <span className="text-[14px] font-medium text-[#111827]">5.000+ Klien Puas</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[16px]">🏆</span>
                    <span className="text-[14px] font-medium text-[#111827]">Studio Fotografi Premium</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 2: OUR STORY */}
      <section className="py-[120px] bg-[#FAFAFA]">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-[40px]">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-[10%]">
            
            {/* LEFT IMAGE */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              custom={0}
              variants={fadeUp}
              className="w-full lg:w-1/2"
            >
              <div className="aspect-[3/4] w-full rounded-[32px] overflow-hidden shadow-[0_24px_60px_rgba(17,24,39,0.08)]">
                <img
                  src="/images/images_unsplash_com/1032e1d4b59f0d12.jpg"
                  alt="Fotografer profesional"
                  className="w-full h-full object-cover grayscale"
                />
              </div>
            </motion.div>

            {/* RIGHT CONTENT & TIMELINE */}
            <div className="w-full lg:w-1/2 flex flex-col">
              <motion.span
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={1}
                variants={fadeUp}
                className="inline-block text-[12px] font-semibold text-[#111827] tracking-[0.2em] uppercase mb-4"
              >
                CERITA KAMI
              </motion.span>
              <motion.h2
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={2}
                variants={fadeUp}
                className="text-[40px] sm:text-[48px] font-bold leading-[1.1] tracking-tight mb-8 text-[#111827]"
              >
                Perjalanan Kami,<br />Komitmen Kami.
              </motion.h2>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={3}
                variants={fadeUp}
                className="flex flex-col gap-6 text-[16px] text-gray-500 font-light leading-[1.7] mb-12"
              >
                <p>
                  Frame Studio dimulai dari sebuah passion sederhana terhadap visual storytelling. Kami percaya bahwa setiap wajah, momen, dan perayaan memiliki ceritanya sendiri yang pantas untuk diabadikan dengan keindahan yang murni.
                </p>
                <p>
                  Filosofi kami berakar pada minimalisme dan keanggunan. Kami mengadopsi pendekatan editorial dalam setiap karya, memastikan hasil akhir tidak hanya berupa foto, tetapi sebuah warisan visual yang bernilai tinggi.
                </p>
                <p>
                  Komitmen kami adalah memberikan pengalaman premium tanpa kompromi. Mulai dari set-up cahaya yang artistik hingga arahan gaya yang presisi, kami dedikasikan segalanya untuk Anda.
                </p>
              </motion.div>

              {/* TIMELINE */}
              <div className="relative border-l border-[#C98A2E] ml-2 mt-4">
                {[
                  { year: "2018", desc: "Frame Studio didirikan." },
                  { year: "2020", desc: "Layanan berkembang." },
                  { year: "2022", desc: "3.000+ klien terlayani." },
                  { year: "2025", desc: "Studio Fotografi Premium." },
                ].map((item, i) => (
                  <motion.div
                    key={item.year}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    custom={4 + i}
                    variants={fadeUp}
                    className="relative pl-8 mb-8 last:mb-0"
                  >
                    <div className="absolute -left-[5px] top-1.5 w-[9px] h-[9px] rounded-full bg-[#C98A2E]" />
                    <div className="text-[20px] font-bold text-[#111827] mb-1">{item.year}</div>
                    <div className="text-[15px] text-gray-500">{item.desc}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: OUR VALUES */}
      <section className="py-[120px] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-[40px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Fotografer Profesional", icon: Camera },
              { title: "Pengarahan Kreatif", icon: Star },
              { title: "Pengolahan Visual Premium", icon: ImageIcon },
              { title: "Kepuasan Klien Utuh", icon: Award },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="bg-white rounded-[28px] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[#E5E7EB] flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 rounded-full bg-[#FAFAFA] flex items-center justify-center mb-6">
                  <item.icon className="w-8 h-8 text-[#C98A2E]" strokeWidth={1.5} />
                </div>
                <h3 className="text-[18px] font-semibold text-[#111827]">{item.title}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: OUR TEAM */}
      <section className="py-[120px] bg-[#FAFAFA]">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-[40px]">
          <div className="text-center mb-16">
            <motion.h2
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0}
              variants={fadeUp}
              className="text-[40px] sm:text-[48px] font-bold leading-[1.1] tracking-tight text-[#111827]"
            >
              Tim Profesional Kami
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                name: "Reza Firmansyah",
                role: "Fotografer Utama",
                desc: "10+ tahun mengabadikan momen berharga.",
                img: "/images/images_unsplash_com/7361ae9eb6d4c89c.jpg"
              },
              {
                name: "Nadia Kusuma",
                role: "Direktur Kreatif",
                desc: "Ahli dalam penataan visual editorial.",
                img: "/images/images_unsplash_com/1657bbb2189c09f2.jpg"
              },
              {
                name: "Arif Santoso",
                role: "Manajer Studio",
                desc: "Memastikan alur produksi yang sempurna.",
                img: "/images/images_unsplash_com/30042be95d1dbf56.jpg"
              },
              {
                name: "Sekar Arum",
                role: "Editor Senior",
                desc: "Pakar penyelarasan warna & estetika.",
                img: "/images/images_unsplash_com/e75ec083e9b77860.jpg"
              }
            ].map((member, i) => (
              <motion.div
                key={member.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={1 + i}
                variants={fadeUp}
                className="group flex flex-col items-center"
              >
                <div className="w-full aspect-[4/5] rounded-[24px] overflow-hidden mb-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] group-hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-shadow duration-500 bg-[#E5E7EB]">
                  <img src={member.img} alt={member.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="text-[20px] font-bold text-[#111827]">{member.name}</h3>
                <p className="text-[14px] text-[#C98A2E] font-medium mb-2">{member.role}</p>
                <p className="text-[14px] text-gray-500 mb-4 text-center font-light">{member.desc}</p>
                <div className="flex items-center gap-4">
                  <a href="#" className="text-gray-400 hover:text-[#111827] transition-colors"><FaInstagram className="w-4 h-4" /></a>
                  <a href="#" className="text-gray-400 hover:text-[#111827] transition-colors"><FaXTwitter className="w-4 h-4" /></a>
                  <a href="#" className="text-gray-400 hover:text-[#111827] transition-colors"><FaLinkedin className="w-4 h-4" /></a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: WHY CHOOSE FRAME STUDIO */}
      <section className="py-[120px] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-[40px]">
          <div className="text-center mb-16">
            <motion.h2
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0}
              variants={fadeUp}
              className="text-[40px] sm:text-[48px] font-bold leading-[1.1] tracking-tight text-[#111827]"
            >
              Mengapa Memilih Frame Studio
            </motion.h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Peralatan Kelas Dunia", icon: MonitorPlay, desc: "Menggunakan kamera dan tata cahaya terbaik demi kualitas visual tanpa kompromi." },
              { title: "Fotografer Bersertifikat", icon: CheckCircle2, desc: "Tim kami terdiri dari seniman visual berpengalaman dan berprestasi." },
              { title: "Penyuntingan Premium", icon: ImageIcon, desc: "Sentuhan retouching dan grading warna presisi tinggi untuk hasil akhir sempurna." },
              { title: "Pengiriman Cepat", icon: Zap, desc: "Alur kerja yang efisien memastikan karya Anda tersaji tepat waktu." },
              { title: "Paket Fleksibel", icon: Package, desc: "Layanan yang dirancang khusus sesuai dengan kebutuhan serta preferensi Anda." },
              { title: "Dukungan Responsif", icon: Headphones, desc: "Pendampingan khusus sebelum, selama, hingga sesudah sesi fotografi." },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={1 + i}
                variants={fadeUp}
                className="bg-[#FAFAFA] rounded-[24px] p-8 border border-[#E5E7EB] hover:shadow-[0_12px_40px_rgba(0,0,0,0.05)] transition-shadow duration-300"
              >
                <feature.icon className="w-8 h-8 text-[#C98A2E] mb-6" strokeWidth={1.5} />
                <h3 className="text-[20px] font-bold text-[#111827] mb-3">{feature.title}</h3>
                <p className="text-[15px] text-gray-500 font-light leading-[1.6]">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CTA />

    </main>
  );
}


