"use client";

import React from 'react';
import { motion } from 'framer-motion';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Bagaimana cara booking?",
    answer: "Anda dapat melakukan booking melalui form kontak di halaman ini, atau menghubungi kami langsung melalui WhatsApp. Tim kami akan segera mengonfirmasi ketersediaan jadwal."
  },
  {
    question: "Apakah harus DP?",
    answer: "Ya, untuk mengamankan jadwal pemotretan, kami mewajibkan Down Payment (DP) sebesar 50% dari total biaya paket yang dipilih."
  },
  {
    question: "Berapa lama proses editing?",
    answer: "Proses editing memakan waktu 7-14 hari kerja, tergantung pada paket yang Anda pilih dan volume foto yang diedit."
  },
  {
    question: "Apakah bisa foto di luar kota?",
    answer: "Tentu bisa! Kami melayani sesi foto di luar kota dengan tambahan biaya akomodasi dan transportasi yang akan disesuaikan dengan lokasi."
  },
  {
    question: "Apakah bisa reschedule?",
    answer: "Reschedule dapat dilakukan maksimal H-7 sebelum hari pemotretan tanpa dikenakan biaya tambahan (bergantung pada ketersediaan jadwal baru)."
  },
  {
    question: "Bagaimana cara menerima hasil foto?",
    answer: "Hasil foto resolusi tinggi akan dikirimkan melalui link Google Drive atau platform cloud storage lainnya yang aman dan mudah diakses."
  }
];

export default function FAQ() {
  return (
    <section className="bg-[#FAFAFA] py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-[#111827] mb-4">Pertanyaan yang Sering Diajukan</h2>
          <p className="text-[#6B7280]">
            Temukan jawaban untuk pertanyaan umum seputar layanan kami.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Accordion className="w-full space-y-4">

            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-white border border-[#E5E7EB] rounded-2xl px-6 data-[state=open]:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.05)] transition-all"
              >
                <AccordionTrigger className="text-[#111827] hover:no-underline hover:text-[#D4AF37] font-semibold text-left py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-[#6B7280] pb-5 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
