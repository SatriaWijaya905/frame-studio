"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Menu, Search, Globe, User, LogOut, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetTrigger
} from "@/components/ui/sheet";
import { AdminSidebarContent } from './AdminSidebar';
import { useAuth } from '@/context/AuthContext';

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'FS';
}

function roleLabel(role?: string) {
  return role === 'admin_transaksi' ? 'Admin Transaksi' : role === 'super_admin' ? 'Super Admin' : role || 'Admin';
}

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/admin': { title: 'Dashboard', subtitle: 'Selamat datang kembali, Admin' },
  '/admin/super-admin': { title: 'Dashboard Super Admin', subtitle: 'Selamat datang kembali, Super Admin' },
  '/admin/booking': { title: 'Kelola Booking', subtitle: 'Kelola seluruh booking pelanggan Frame Studio.' },
  '/admin/customer': { title: 'Pelanggan', subtitle: 'Kelola data pelanggan Frame Studio.' },
  '/admin/package': { title: 'Paket Foto', subtitle: 'Kelola paket layanan fotografi Frame Studio.' },
  '/admin/gallery': { title: 'Galeri', subtitle: 'Kelola galeri dan album foto Frame Studio.' },
  '/admin/article': { title: 'Artikel', subtitle: 'Kelola artikel dan konten blog Frame Studio.' },
  '/admin/contact-messages': { title: 'Pesan Masuk', subtitle: 'Lihat dan tindak lanjuti pesan dari pelanggan.' },
  '/admin/schedule': { title: 'Jadwal Studio', subtitle: 'Kelola jadwal sesi pemotretan Frame Studio.' },
  '/admin/report': { title: 'Laporan', subtitle: 'Lihat laporan dan analitik bisnis Frame Studio.' },
  '/admin/settings': { title: 'Pengaturan Website', subtitle: 'Kelola informasi dan konfigurasi website Frame Studio.' },
  '/admin/profile': { title: 'Profil Saya', subtitle: 'Kelola foto profil dan informasi akun admin Anda.' },
};

export default function AdminHeader() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const current = PAGE_TITLES[pathname] ?? PAGE_TITLES['/admin'];

  return (
    <header className="sticky top-0 z-40 flex h-20 shrink-0 w-full items-center justify-between bg-[#FAFAFA]/80 px-6 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Trigger */}
        <div className="lg:hidden">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger>
              <Button variant="ghost" size="icon" className="h-10 w-10 text-[#111827]">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-[260px] border-r-0">
              <AdminSidebarContent onNavigate={() => setIsMobileMenuOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-center"
        >
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">{current.title}</h1>
          <p className="mt-1 text-sm text-[#6B7280]">{current.subtitle}</p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-4"
      >
        {/* Search */}
        <div className="relative hidden md:block group">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF] transition-colors group-focus-within:text-[#D4AF37]" />
          <Input
            placeholder="Search booking..."
            className="h-11 w-48 rounded-full border-transparent bg-white shadow-sm pl-10 text-sm transition-all focus-visible:ring-2 focus-visible:ring-[#D4AF37]/20 focus-visible:border-[#D4AF37] lg:w-64"
          />
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="hidden xl:flex h-11 items-center gap-2 rounded-full border border-transparent bg-white shadow-sm px-4 text-sm font-semibold text-[#6B7280] transition-all hover:border-[#E5E7EB] hover:text-[#111827]"
          >
            <Globe className="h-4 w-4" />
            Website
          </Link>

          <button className="relative flex h-11 w-11 items-center justify-center rounded-full border border-transparent bg-white shadow-sm text-[#6B7280] transition-all hover:border-[#E5E7EB] hover:text-[#111827]">
            <Bell className="h-5 w-5" />
            <span className="absolute right-3 top-3 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
            </span>
          </button>
        </div>

        {/* Status Online & Avatar */}
        <div className="hidden h-8 w-px bg-[#E5E7EB] sm:block"></div>

        {/* Dropdown Menu Container */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            className="flex items-center gap-3 rounded-2xl p-1.5 transition-colors hover:bg-white/80 focus:outline-none"
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
          >
            <div className="hidden flex-col items-end sm:flex text-right">
              <p className="text-sm font-bold text-[#111827]">{user?.name || user?.email || 'Admin'}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-green-500"></span>
                </span>
                <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">Online</span>
              </div>
            </div>

            <div className="relative">
              <Avatar className="h-11 w-11 border-2 border-white shadow-sm transition-transform group-hover:scale-105">
                <AvatarImage src={user?.avatar_url || undefined} alt={user?.name || 'Admin'} className="object-cover" />
                <AvatarFallback className="bg-[#111827] text-white font-bold">{getInitials(user?.name || user?.email || 'Admin')}</AvatarFallback>
              </Avatar>
            </div>

            <ChevronDown className={`h-4 w-4 text-[#6B7280] transition-transform duration-200 hidden sm:block ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Animated Dropdown Menu */}
          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-[#E5E7EB] bg-white p-2 shadow-xl z-50 overflow-hidden"
              >
                {/* User Header Info */}
                <div className="px-3.5 py-3 border-b border-[#F3F4F6] bg-[#FAFAFA] rounded-xl mb-1.5">
                  <p className="text-xs font-bold text-[#111827] truncate">{user?.name || 'Admin'}</p>
                  <p className="text-[11px] text-[#6B7280] truncate mt-0.5">{user?.email || '-'}</p>
                  <span className="inline-block mt-2 rounded-full bg-[#111827]/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111827]">
                    {roleLabel(user?.role)}
                  </span>
                </div>

                {/* Menu Items */}
                <div className="space-y-1">
                  <Link
                    href="/admin/profile"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#111827] transition hover:bg-[#FAFAFA]"
                  >
                    <User className="h-4 w-4 text-[#6B7280]" />
                    Profil Saya
                  </Link>

                  <div className="h-px bg-[#F3F4F6] my-1" />

                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      void logout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4 text-red-600" />
                    Keluar
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </header>
  );
}
