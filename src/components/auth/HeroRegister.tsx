"use client";

import React from 'react';
import { motion } from 'framer-motion';

export default function HeroRegister() {
  const stats = [
    "5000+ Sesi Foto",
    "4.9 Rating",
    "8 Tahun Pengalaman"
  ];

  return (
    <div className="relative hidden lg:flex flex-col justify-between w-full h-full min-h-screen bg-[#111827] text-white p-12 lg:p-16 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/images/papyrusphoto_com/4c4332985df948e4.webp" 
          alt="Frame Studio Photography" 
          className="object-cover w-full h-full"
        />
        {/* Subtle Dark Navy Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-[#111827]/40 to-transparent" />
      </div>

      {/* Top Branding */}
      <div className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h1 className="text-xl font-semibold tracking-widest text-white">FRAME STUDIO</h1>
          <div className="w-12 h-[1px] bg-[#C4A55A] mt-4 mb-4" />
          <p className="text-xs tracking-[0.2em] text-[#C4A55A] font-medium">EST. 2016</p>
        </motion.div>
      </div>

      {/* Bottom Content */}
      <div className="relative z-10 max-w-xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
        >
          <h2 className="text-3xl md:text-4xl lg:text-[2.5rem] leading-tight font-light mb-12 text-white/95">
            &ldquo;Awali perjalanan Anda bersama<br />
            <span className="font-medium text-white">Frame Studio.</span><br />
            Setiap cerita layak diabadikan.&rdquo;
          </h2>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 text-sm text-[#F8F7F4]/90 tracking-wide">
            {stats.map((stat, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 + (index * 0.1), ease: "easeOut" }}
                className="flex items-center gap-2"
              >
                <span className="text-[#C4A55A]">✓</span>
                <span>{stat}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
