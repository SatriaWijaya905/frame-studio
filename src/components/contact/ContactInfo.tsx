"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface OperatingDay {
  label: string;
  open: string;
  close: string;
  isOpen: boolean;
}

export default function ContactInfo() {
  const [address, setAddress] = useState("Malang, Jawa Timur, Indonesia");
  const [whatsapp, setWhatsapp] = useState("+62 895-0559-1122");
  const [email, setEmail] = useState("hello@framestudio.com");
  const [hours, setHours] = useState("Senin - Minggu\n09:00 - 20:00 WIB");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data, error } = await supabase
          .from("website_settings")
          .select("studio_address, studio_city, studio_province, studio_country, contact_wa, contact_email, operating_hours")
          .eq("is_singleton", true)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          // Format alamat
          const addrParts = [data.studio_address, data.studio_city, data.studio_province, data.studio_country].filter(Boolean);
          if (addrParts.length > 0) {
            setAddress(addrParts.join(", "));
          }

          if (data.contact_email) setEmail(data.contact_email);

          // Format jam operasional
          if (data.operating_hours && Array.isArray(data.operating_hours)) {
            const list = data.operating_hours as OperatingDay[];
            const openDays = list.filter(d => d.isOpen);
            if (openDays.length === 0) {
              setHours("Tutup Sementara");
            } else {
              const first = openDays[0];
              const allSame = openDays.every(d => d.open === first.open && d.close === first.close);
              if (allSame) {
                setHours(`Senin - Minggu\n${first.open} - ${first.close} WIB`);
              } else {
                // Tampilkan info hari pertama ke hari terakhir
                setHours(`Senin - Minggu\n${first.open} - ${first.close} WIB`);
              }
            }
          }
        }
      } catch (err) {
        console.error("Gagal memuat info kontak dari database:", err);
      }
    };
    loadSettings();
  }, []);

  const contactDetails = [
    {
      icon: <MapPin className="w-6 h-6 text-[#D4AF37]" />,
      title: "Alamat Studio",
      detail: address
    },
    {
      icon: <Phone className="w-6 h-6 text-[#D4AF37]" />,
      title: "Nomor WhatsApp",
      detail: whatsapp,
      href: `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`
    },
    {
      icon: <Mail className="w-6 h-6 text-[#D4AF37]" />,
      title: "Email",
      detail: email,
      href: `mailto:${email}`
    },
    {
      icon: <Clock className="w-6 h-6 text-[#D4AF37]" />,
      title: "Jam Operasional",
      detail: hours
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <section className="bg-[#FAFAFA] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {contactDetails.map((item, index) => (
            <motion.div 
              key={index}
              variants={itemVariants}
              className="bg-white rounded-[28px] p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-4px_rgba(0,0,0,0.1)] transition-shadow duration-300 flex flex-col items-center text-center"
            >
              <div className="w-14 h-14 rounded-full bg-[#FAFAFA] flex items-center justify-center mb-6">
                {item.icon}
              </div>
              <h3 className="text-[#111827] font-semibold text-lg mb-3">{item.title}</h3>
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-[#6B7280] whitespace-pre-line hover:text-[#D4AF37]">
                  {item.detail}
                </a>
              ) : (
                <p className="text-[#6B7280] whitespace-pre-line">{item.detail}</p>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
