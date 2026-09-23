"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useWebsiteSettings } from '@/hooks/useWebsiteSettings';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Package,
  Image as ImageIcon,
  Newspaper,
  MessageSquare,
  Clock,
  BarChart3,
  Settings,
  LogOut,
  Camera,
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    heading: 'OVERVIEW',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, href: '/admin', superAdminOnly: false },
    ],
  },
  {
    heading: 'KELOLA',
    items: [
      { label: 'Booking',   icon: CalendarDays, href: '/admin/booking',  superAdminOnly: false },
      { label: 'Pelanggan', icon: Users,        href: '/admin/customer', superAdminOnly: true  },
      { label: 'Paket Foto',icon: Package,      href: '/admin/package',  superAdminOnly: true  },
      { label: 'Galeri',    icon: ImageIcon,    href: '/admin/gallery',  superAdminOnly: false },
      { label: 'Artikel',   icon: Newspaper,    href: '/admin/article',  superAdminOnly: false },
      { label: 'Pesan Masuk', icon: MessageSquare, href: '/admin/contact-messages', superAdminOnly: false },
    ],
  },
  {
    heading: 'OPERASIONAL',
    items: [
      { label: 'Jadwal Studio', icon: Clock,      href: '/admin/schedule', superAdminOnly: false },
      { label: 'Laporan',       icon: BarChart3,  href: '/admin/report',   superAdminOnly: false },
    ],
  },
  {
    heading: 'SISTEM',
    items: [
      { label: 'Pengaturan', icon: Settings, href: '/admin/settings', superAdminOnly: false },
    ],
  },
];

export function AdminSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const { settings: siteSettings, isLoading: isSettingsLoading } = useWebsiteSettings();

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    if (href === '/admin/super-admin') return pathname === '/admin/super-admin';
    return pathname.startsWith(href);
  };

  const handleLogout = () => {
    onNavigate?.();
    logout();
  };

  return (
    <div className="flex h-full flex-col bg-[#111827]">
      {/* Logo */}
      <Link
        href="/admin"
        onClick={onNavigate}
        className="flex h-20 items-center gap-3 px-8 shrink-0 border-b border-white/5"
      >
        {isSettingsLoading ? (
          <div className="h-9 w-[120px] shrink-0 animate-pulse bg-white/10 rounded-lg" />
        ) : siteSettings.logo_url ? (
          <div className="relative h-9 w-[120px] shrink-0">
            <Image
              src={siteSettings.logo_url}
              alt={`${siteSettings.studio_name} logo`}
              fill
              className="object-contain object-left brightness-0 invert"
              priority
            />
          </div>
        ) : (
          <>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]">
              <Camera className="h-5 w-5 text-[#111827]" />
            </div>
            <div>
              <span className="block text-sm font-bold text-white tracking-tight leading-none">
                {siteSettings.studio_name}
              </span>
              <span className="block text-[10px] text-[#D4AF37] font-semibold tracking-widest uppercase mt-0.5">
                Admin Panel
              </span>
            </div>
          </>
        )}
      </Link>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-4 py-5 custom-admin-sidebar-scroll">
        <style>{`
          .custom-admin-sidebar-scroll {
            /* Firefox */
            scrollbar-width: none;
            scrollbar-color: #D4AF37 transparent;
            transition: scrollbar-color 0.3s ease;
          }
          .custom-admin-sidebar-scroll:hover {
            scrollbar-width: thin;
          }
          /* Chrome, Safari, Edge */
          .custom-admin-sidebar-scroll::-webkit-scrollbar {
            width: 6px;
            background: transparent;
          }
          .custom-admin-sidebar-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-admin-sidebar-scroll::-webkit-scrollbar-thumb {
            background: transparent;
            border-radius: 9999px;
            transition: background-color 0.3s ease;
          }
          .custom-admin-sidebar-scroll:hover::-webkit-scrollbar-thumb {
            background: #D4AF37;
          }
          .custom-admin-sidebar-scroll::-webkit-scrollbar-thumb:hover {
            background: #F1D26B;
          }
        `}</style>
        {NAV_SECTIONS.map((section) => {
          // Filter item berdasarkan role
          const visibleItems = section.items.filter(
            (item) => !item.superAdminOnly || isSuperAdmin
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.heading} className="mb-6">
              <p className="mb-3 px-3 text-[10px] font-bold tracking-widest text-white/30 uppercase">
                {section.heading}
              </p>
              {visibleItems.map((item) => {
                const actualHref = item.href === '/admin' && isSuperAdmin ? '/admin/super-admin' : item.href;
                const active = isActive(actualHref);
                return (
                  <Link
                    key={item.href}
                    href={actualHref}
                    onClick={onNavigate}
                    className={`mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? 'bg-white/10 text-[#D4AF37]'
                        : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                    }`}
                  >
                    <item.icon className={`h-4.5 w-4.5 shrink-0 ${active ? 'text-[#D4AF37]' : 'text-white/30'}`} size={18} />
                    {item.label}
                    {item.superAdminOnly && (
                      <span className="ml-auto text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37]">
                        SA
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Admin Profile & Logout */}
      <div className="border-t border-white/5 p-4 shrink-0">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-sm font-bold text-[#D4AF37] shrink-0">
            {user?.name?.substring(0, 1).toUpperCase() || 'A'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-bold text-white">{user?.name || 'Admin'}</p>
            <p className="truncate text-xs text-[#D4AF37]/60">
              {isSuperAdmin ? 'Super Admin' : 'Admin Transaksi'}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/5 px-3 py-2.5 text-sm font-medium text-white/50 transition-all hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default function AdminSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-[260px] flex-col lg:flex">
      <AdminSidebarContent />
    </aside>
  );
}
