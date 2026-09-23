"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaInstagram,
  FaWhatsapp,
  FaTiktok,
  FaFacebook,
  FaMapPin,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaCamera,
} from "react-icons/fa";
import { supabase } from "@/lib/supabase";
import { useWebsiteSettings } from "@/hooks/useWebsiteSettings";

interface OperatingDay {
  label: string;
  open: string;
  close: string;
  isOpen: boolean;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/tentang" },
  { label: "Layanan", href: "/layanan" },
  { label: "Galeri", href: "/galeri" },
  { label: "Artikel", href: "/artikel" },
  { label: "Kontak", href: "/kontak" },
];

const SERVICE_LINKS = [
  { label: "Foto Wisuda", href: "/layanan/wisuda" },
  { label: "Prewedding", href: "/layanan/prewedding" },
  { label: "Wedding", href: "/layanan/wedding" },
  { label: "Family", href: "/layanan/family" },
  { label: "Product", href: "/layanan/product" },
  { label: "Portrait", href: "/layanan/portrait" },
];

const BOTTOM_LINKS = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms of Service", href: "#" },
];

// ─── Animation Variants ───────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: "easeOut" as const },
  },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function Footer() {
  const { settings: siteSettings, isLoading: isSettingsLoading } = useWebsiteSettings();
  const [footerDesc, setFooterDesc] = useState(
    "Frame Studio adalah studio fotografi profesional yang menyediakan layanan foto wisuda, prewedding, keluarga, produk, dan berbagai momen spesial dengan kualitas terbaik."
  );
  const [copyright, setCopyright] = useState("© 2026 Frame Studio. All Rights Reserved.");
  const [address, setAddress] = useState("Malang, Jawa Timur\nIndonesia");
  const [whatsapp, setWhatsapp] = useState("+62 895-0559-1122");
  const [email, setEmail] = useState("info@framestudio.id");
  const [hours, setHours] = useState("Senin - Minggu\n09.00 - 20.00");
  const [instagram, setInstagram] = useState("#");

  const studioName = siteSettings?.studio_name || "Frame Studio";
  const logoUrl = siteSettings?.logo_url;

  useEffect(() => {
    const loadFooterData = async () => {
      try {
        const { data, error } = await supabase
          .from("website_settings")
          .select("footer_desc, footer_copyright, studio_address, studio_city, studio_province, studio_country, contact_wa, contact_email, contact_instagram, operating_hours")
          .eq("is_singleton", true)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          if (data.footer_desc) setFooterDesc(data.footer_desc);
          if (data.footer_copyright) setCopyright(data.footer_copyright);

          const addrLines = [
            data.studio_address,
            [data.studio_city, data.studio_province].filter(Boolean).join(", "),
            data.studio_country,
          ].filter(Boolean);

          if (addrLines.length > 0) {
            setAddress(addrLines.join("\n"));
          }

          if (data.contact_email) setEmail(data.contact_email);
          if (data.contact_instagram) {
            const igUser = data.contact_instagram.replace("@", "");
            setInstagram(`https://instagram.com/${igUser}`);
          }

          if (data.operating_hours && Array.isArray(data.operating_hours)) {
            const list = data.operating_hours as OperatingDay[];
            const openDays = list.filter(d => d.isOpen);
            if (openDays.length > 0) {
              const first = openDays[0];
              setHours(`Senin - Minggu\n${first.open} - ${first.close}`);
            }
          }
        }
      } catch (err) {
        console.error("Gagal mengambil data footer:", err);
      }
    };

    loadFooterData();
  }, []);

  const socialLinks = [
    { icon: FaInstagram, href: instagram, label: "Instagram" },
    { icon: FaWhatsapp, href: `https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}`, label: "WhatsApp" },
    { icon: FaTiktok, href: "#", label: "TikTok" },
    { icon: FaFacebook, href: "#", label: "Facebook" },
  ];

  const contactInfo = [
    {
      icon: FaMapPin,
      title: "Alamat",
      content: address,
    },
    {
      icon: FaPhone,
      title: "WhatsApp",
      content: whatsapp,
    },
    {
      icon: FaEnvelope,
      title: "Email",
      content: email,
    },
    {
      icon: FaClock,
      title: "Jam Operasional",
      content: hours,
    },
  ];

  return (
    <footer className="relative bg-[#0B0F17] text-white pt-20 pb-12 overflow-hidden border-t border-white/5">
      {/* Background Subtle Gradient & Grid Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-[200px] left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#C6A969]/10 blur-[120px] rounded-full" />
      </div>

      <div className="mx-auto max-w-[1280px] px-6 lg:px-8 relative z-10">
        {/* Main Footer Content */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={stagger}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16"
        >
          {/* Column 1: Brand & Description */}
          <motion.div variants={fadeUp} className="flex flex-col">
            <Link href="/" className="flex items-center gap-3 group w-fit mb-6">
              {isSettingsLoading ? (
                <div className="h-10 w-[144px] shrink-0 animate-pulse bg-white/10 rounded-lg" />
              ) : logoUrl ? (
                <div className="relative h-10 w-[144px] shrink-0">
                  <Image
                    src={logoUrl}
                    alt={`${studioName} logo`}
                    fill
                    className="object-contain object-left brightness-0 invert"
                  />
                </div>
              ) : (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6A969] transition-transform duration-300 group-hover:scale-105">
                    <FaCamera className="h-6 w-6 text-[#111827]" strokeWidth={2.5} />
                  </div>
                  <span className="text-[24px] font-bold tracking-tight text-white transition-colors duration-300 group-hover:text-[#C6A969]">
                    {studioName}
                  </span>
                </>
              )}
            </Link>
            <p className="text-[15px] text-gray-400 leading-[1.8] mb-8 max-w-sm">
              {footerDesc}
            </p>
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-gray-400 transition-all duration-300 hover:bg-[#C6A969] hover:text-[#111827] hover:-translate-y-1"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4" strokeWidth={2} />
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Column 2: Navigation */}
          <motion.div variants={fadeUp} className="flex flex-col">
            <h3 className="text-[18px] font-semibold text-white mb-6 tracking-wide">
              Navigasi
            </h3>
            <ul className="flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[15px] text-gray-400 transition-colors duration-300 hover:text-[#C6A969] flex items-center w-fit group"
                  >
                    <span className="w-0 h-px bg-[#C6A969] mr-0 transition-all duration-300 group-hover:w-4 group-hover:mr-3" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 3: Services */}
          <motion.div variants={fadeUp} className="flex flex-col">
            <h3 className="text-[18px] font-semibold text-white mb-6 tracking-wide">
              Layanan
            </h3>
            <ul className="flex flex-col gap-4">
              {SERVICE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[15px] text-gray-400 transition-colors duration-300 hover:text-[#C6A969] flex items-center w-fit group"
                  >
                    <span className="w-0 h-px bg-[#C6A969] mr-0 transition-all duration-300 group-hover:w-4 group-hover:mr-3" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 4: Contact */}
          <motion.div variants={fadeUp} className="flex flex-col">
            <h3 className="text-[18px] font-semibold text-white mb-6 tracking-wide">
              Kontak
            </h3>
            <ul className="flex flex-col gap-6">
              {contactInfo.map((info) => (
                <li key={info.title} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/5">
                    <info.icon className="h-4 w-4 text-[#C6A969]" strokeWidth={2} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-medium text-gray-300 mb-1">
                      {info.title}
                    </span>
                    <span className="text-[14px] text-gray-400 whitespace-pre-line leading-[1.6]">
                      {info.content}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        {/* Bottom Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.5 }}
          className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4"
        >
          <p className="text-[14px] text-gray-500">
            {copyright}
          </p>
          <div className="flex items-center gap-6">
            {BOTTOM_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[14px] text-gray-500 hover:text-white transition-colors duration-300"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
