"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, Check, BellRing } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { Notification } from '@/types/notification';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationDropdown() {
  const { user } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const loadNotifications = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) {
        console.error('Failed to fetch notifications:', error);
        return;
      }
      setNotifications(data as Notification[]);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadNotifications(user.id);
    });
    return () => { active = false; };
  }, [user, loadNotifications]);

  // Handle clicking outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAsRead = async (id: string, bookingId: string | null) => {
    if (!user) return;

    // Optimistic UI update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );

    // Update in DB
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);

    setIsOpen(false);
    
    // Redirect if it has a booking_id
    if (bookingId) {
      router.push(`/dashboard/booking/${bookingId}`);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;

    // Optimistic update
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));

    // Update in DB
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);
  };

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' tahun lalu';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' bulan lalu';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' hari lalu';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' jam lalu';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' menit lalu';
    
    return Math.floor(seconds) + ' detik lalu';
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen && user) void loadNotifications(user.id);
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111827] transition-all hover:bg-[#FAFAFA] hover:shadow-sm focus:outline-none"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border-2 border-white ring-1 ring-red-500/20">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-[#E5E7EB] overflow-hidden z-50"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3">
              <div className="flex items-center gap-2">
                <BellRing className="h-4 w-4 text-[#111827]" />
                <h3 className="font-bold text-[#111827] text-sm">Notifikasi</h3>
                {unreadCount > 0 && (
                  <span className="bg-[#111827] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {unreadCount} Baru
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs font-semibold text-[#C9A227] hover:text-[#A6831C] transition-colors"
                >
                  Tandai semua dibaca
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-[400px] overflow-y-auto bg-white">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FAFAFA] text-[#9CA3AF] mb-3">
                    <Bell className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-[#111827]">Belum ada notifikasi</p>
                  <p className="text-xs text-[#6B7280] mt-1">Notifikasi mengenai booking Anda akan muncul di sini.</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E5E7EB]">
                  {notifications.map((notif) => (
                    <button
                      key={notif.id}
                      onClick={() => markAsRead(notif.id, notif.booking_id)}
                      className={`w-full text-left p-4 hover:bg-[#FAFAFA] transition-colors flex items-start gap-3 ${
                        !notif.is_read ? 'bg-[#FAFAFA]/50' : 'bg-white'
                      }`}
                    >
                      <div className="mt-0.5 flex-shrink-0">
                        {!notif.is_read ? (
                          <div className="h-2 w-2 rounded-full bg-[#C9A227] mt-1.5" />
                        ) : (
                          <Check className="h-4 w-4 text-[#9CA3AF]" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm ${!notif.is_read ? 'font-bold text-[#111827]' : 'font-medium text-[#4B5563]'}`}>
                          {notif.title}
                        </p>
                        <p className={`text-xs mt-1 leading-snug ${!notif.is_read ? 'text-[#4B5563]' : 'text-[#6B7280]'}`}>
                          {notif.message}
                        </p>
                        <p className="text-[10px] text-[#9CA3AF] font-medium mt-2">
                          {timeAgo(notif.created_at)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t border-[#E5E7EB] bg-[#FAFAFA] p-2 text-center">
                <span className="text-[10px] text-[#9CA3AF] font-medium">Hanya menampilkan 20 notifikasi terbaru</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
