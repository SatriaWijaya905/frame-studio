"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Clock } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative w-full bg-[#F8F7F4] pt-[120px] pb-[80px] lg:pt-[160px] lg:pb-[120px] overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#C4A55A]/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/3"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#C4A55A]/5 rounded-full blur-[80px] pointer-events-none translate-y-1/3 -translate-x-1/4"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* KIRI - Text Content */}
          <div className="flex flex-col items-start text-left order-2 lg:order-1 lg:col-span-6">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3 mb-6"
            >
              <span className="text-[12px] font-bold text-[#C4A55A] tracking-[0.2em] uppercase">KONTAK KAMI</span>
              <div className="h-px w-12 bg-[#C4A55A]/60"></div>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-[40px] sm:text-[48px] lg:text-[64px] font-bold text-[#111827] mb-6 tracking-tight leading-[1.05]"
            >
              Hubungi <br />
              <span className="text-[#C4A55A]">Frame Studio</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[480px] text-[17px] text-[#6B7280] mb-12 leading-[1.7] font-normal"
            >
              Kami siap membantu mengabadikan setiap momen terbaik Anda. Hubungi kami untuk konsultasi, informasi paket, atau melakukan reservasi sesi fotografi.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row flex-wrap gap-x-8 gap-y-4 text-[#111827]"
            >
              <div className="flex items-center gap-2.5 group">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-sm border border-gray-100 group-hover:border-[#C4A55A]/30 transition-colors">
                  <MapPin className="w-[14px] h-[14px] text-[#C4A55A]" />
                </div>
                <span className="text-[14px] font-medium text-[#111827]">Malang, Jawa Timur, Indonesia</span>
              </div>
              <div className="flex items-center gap-2.5 group">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-sm border border-gray-100 group-hover:border-[#C4A55A]/30 transition-colors">
                  <Phone className="w-[14px] h-[14px] text-[#C4A55A]" />
                </div>
                <a href="https://wa.me/6289505591122" className="text-[14px] font-medium text-[#111827] hover:text-[#C4A55A] transition-colors">+62 895-0559-1122</a>
              </div>
              <div className="flex items-center gap-2.5 group">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-sm border border-gray-100 group-hover:border-[#C4A55A]/30 transition-colors">
                  <Clock className="w-[14px] h-[14px] text-[#C4A55A]" />
                </div>
                <span className="text-[14px] font-medium text-[#111827]">09:00 - 20:00 WIB</span>
              </div>
            </motion.div>
          </div>

          {/* KANAN - Visual Photography */}
          <div className="relative order-1 lg:order-2 lg:col-span-6 w-full mt-4 lg:mt-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[4/4] xl:aspect-[4/3] rounded-[32px] overflow-hidden shadow-[0_24px_50px_rgba(17,24,39,0.1)]"
            >
              <img
                src="/images/papyrusphoto_com/48d54278e26df47b.webp" 
                alt="Frame Studio Photography"
                className="w-full h-full object-cover transition-transform duration-[3s] hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-[#111827]/40 via-transparent to-transparent" />
            </motion.div>

            {/* Decorative Element on Image - Desktop Only */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -right-8 top-[30%] hidden lg:flex origin-top-right -rotate-90 items-center gap-3"
            >
              <span className="text-[10px] font-bold tracking-[0.3em] text-[#C4A55A] uppercase">EST. 2018</span>
              <div className="h-px w-12 bg-[#C4A55A]/50"></div>
            </motion.div>

            {/* Premium Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -bottom-6 -left-4 sm:-bottom-8 sm:-left-8 bg-white/90 backdrop-blur-md rounded-[20px] p-5 sm:p-6 shadow-[0_15px_40px_rgba(17,24,39,0.08)] flex items-center gap-4 z-20 border border-white/50"
            >
               <div className="flex flex-col">
                  <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] text-[#C4A55A] uppercase mb-1">01</span>
                  <span className="text-[14px] sm:text-[15px] font-bold text-[#111827] leading-tight">Premium<br/>Photography</span>
               </div>
            </motion.div>

          </div>
          
        </div>
      </div>
    </section>
  );
}
