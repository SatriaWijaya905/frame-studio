"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Menu, Globe } from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import Sidebar, { SidebarContent } from './Sidebar';
import { useAuth } from '@/context/AuthContext';
import NotificationDropdown from './NotificationDropdown';

/** Ambil 1-2 huruf pertama dari nama untuk avatar fallback */
function getInitials(name: string): string {
  return name
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  const displayName = user?.name || 'User';
  const initials = getInitials(displayName);
  const avatarSrc = user?.avatar_url || undefined;

  return (
    <header className="sticky top-0 z-40 flex h-20 w-full items-center justify-between border-b border-[#E5E7EB] bg-white/80 px-6 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Trigger */}
        <div className="lg:hidden">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger>
              <Button variant="ghost" size="icon" className="h-10 w-10 text-[#111827]">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64 border-r-0">
              <SidebarContent onNavigate={() => setIsMobileMenuOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-xl font-bold text-[#111827] sm:text-2xl">Halo, {displayName}</h1>
          <p className="text-sm text-[#6B7280]">Selamat Datang Kembali</p>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-3"
      >
        <Link
          href="/"
          className="hidden sm:flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#6B7280] transition-all hover:bg-[#FAFAFA] hover:shadow-sm hover:text-[#111827]"
        >
          <Globe className="h-4 w-4" />
          Kembali ke Website
        </Link>
        <NotificationDropdown />
        
        <Avatar className="h-10 w-10 border border-[#E5E7EB] cursor-pointer hover:shadow-sm transition-shadow">
          {avatarSrc ? (
            <AvatarImage src={avatarSrc} alt={displayName} className="object-cover" />
          ) : null}
          <AvatarFallback className="bg-[#111827] text-white text-sm font-semibold">{initials}</AvatarFallback>
        </Avatar>
      </motion.div>
    </header>
  );
}
