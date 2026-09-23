"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarPlus,
  CalendarCheck,
  Image as ImageIcon,
  Heart,
  User,
  Settings,
  LogOut,
  Camera,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useWebsiteSettings } from '@/hooks/useWebsiteSettings';

// ─── Nav Sections ─────────────────────────────────────────────────────────────
const NAV_SECTIONS = [
  {
    heading: 'OVERVIEW',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    ],
  },
  {
    heading: 'BOOKING',
    items: [
      { label: 'Booking Baru', icon: CalendarPlus, href: '/booking' },
      { label: 'Booking Saya', icon: CalendarCheck, href: '/dashboard/booking' },
    ],
  },
  {
    heading: 'GALERI',
    items: [
      { label: 'Galeri Saya', icon: ImageIcon, href: '/dashboard/gallery' },
      { label: 'Foto Favorit', icon: Heart, href: '/dashboard/gallery/favorites' },
    ],
  },
  {
    heading: 'AKUN',
    items: [
      { label: 'Profil', icon: User, href: '/dashboard/profile' },
      { label: 'Pengaturan', icon: Settings, href: '/dashboard/settings' },
    ],
  },
];

// ─── Sidebar Inner Content ─────────────────────────────────────────────────────
// Exported separately so it can be used inside the mobile Sheet in Header.tsx
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { settings: siteSettings, isLoading: isSettingsLoading } = useWebsiteSettings();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === href;
    if (href === '/dashboard/gallery') {
      return pathname === href || (
        pathname.startsWith(`${href}/`) && !pathname.startsWith(`${href}/favorites`)
      );
    }
    return pathname === href;
  };

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <Link
        href="/"
        onClick={onNavigate}
        className="group flex h-20 items-center gap-3 px-8 transition-opacity hover:opacity-75 shrink-0"
      >
        {isSettingsLoading ? (
          <div className="h-9 w-[120px] shrink-0 animate-pulse bg-gray-200/70 rounded-lg" />
        ) : siteSettings.logo_url ? (
          <div className="relative h-9 w-[120px] shrink-0">
            <Image
              src={siteSettings.logo_url}
              alt={`${siteSettings.studio_name} logo`}
              fill
              className="object-contain object-left"
              priority
            />
          </div>
        ) : (
          <>
            <Camera className="h-8 w-8 text-[#111827]" />
            <span className="text-xl font-bold tracking-tight text-[#111827]">
              {siteSettings.studio_name}
            </span>
          </>
        )}
      </Link>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-4 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.heading} className="mb-6">
            {/* Section heading */}
            <p className="mb-2 px-4 text-[10px] font-bold tracking-widest text-[#9CA3AF] uppercase">
              {section.heading}
            </p>

            {section.items.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#111827] text-white'
                      : 'text-[#6B7280] hover:bg-[#FAFAFA] hover:text-[#111827]'
                  }`}
                >
                  <item.icon
                    className={`h-5 w-5 shrink-0 ${
                      active ? 'text-[#D4AF37]' : 'text-[#9CA3AF]'
                    }`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom — Logout */}
      <div className="border-t border-[#E5E7EB] px-4 py-4 shrink-0">
        <button
          onClick={() => { logout(); onNavigate?.(); }}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  );
}

// ─── Desktop Sidebar ──────────────────────────────────────────────────────────
export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-[#E5E7EB] bg-white lg:flex">
      <SidebarContent />
    </aside>
  );
}
