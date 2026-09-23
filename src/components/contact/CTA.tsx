"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Phone } from 'lucide-react';

export default function CTA() {
  return (
    <section className="bg-[#FAFAFA] py-20 pb-32">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="relative bg-[#111827] rounded-[40px] p-12 md:p-20 text-center overflow-hidden shadow-2xl"
        >
          {/* Subtle gold radial glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#D4AF37]/10 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Siap Mengabadikan Momen Terbaik Anda?
            </h2>
            <p className="text-[#9CA3AF] max-w-2xl mx-auto text-lg mb-10">
              Jangan biarkan momen berharga berlalu begitu saja. Percayakan pada kami untuk menjadikannya kenangan abadi yang berkesan.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link href="/booking" className="inline-flex h-14 w-full items-center justify-center rounded-full bg-[#D4AF37] px-8 text-base font-semibold text-[#111827] hover:bg-[#D4AF37]/90 sm:w-auto">
                Booking Sekarang
              </Link>
              <a href="https://wa.me/6289505591122" target="_blank" rel="noreferrer" className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-transparent px-8 text-base font-semibold text-white hover:bg-white/10 sm:w-auto">
                <Phone className="w-5 h-5" />
                Hubungi WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
