"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, LogOut, Menu } from 'lucide-react';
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
  const { user, logout } = useAuth();

  const displayName = user?.name || 'User';
  const initials = getInitials(displayName);
  const avatarSrc = user?.avatar_url || undefined;

  const handleLogout = async (): Promise<void> => {
    try {
      await logout();
      window.location.assign('/');
    } catch (error) {
      console.error('[CustomerDashboardHeader] Logout failed:', error);
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-20 w-full items-center justify-between border-b border-[#E5E7EB] bg-white/80 px-6 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-4">
        {/* Mobile Menu Trigger */}
        <div className="lg:hidden">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="h-10 w-10 text-[#111827]" />
              }
            >
              <Menu className="h-5 w-5" />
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
        <button
          type="button"
          onClick={() => void handleLogout()}
          aria-label="Logout"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-red-100 bg-white text-red-600 transition-all hover:bg-red-50 hover:shadow-sm sm:h-auto sm:w-auto sm:justify-start sm:gap-2 sm:px-4 sm:py-2 sm:text-sm sm:font-medium"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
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
