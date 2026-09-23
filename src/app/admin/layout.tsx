"use client";

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';

// Role yang diizinkan mengakses area admin
const ALLOWED_ADMIN_ROLES = ["admin_transaksi", "super_admin"] as const;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoggedIn, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    // Belum login → arahkan ke halaman login
    if (!isLoggedIn || !user) {
      router.replace('/login');
      return;
    }

    // Sudah login tapi bukan admin → arahkan ke dashboard customer
    if (!ALLOWED_ADMIN_ROLES.includes(user.role as typeof ALLOWED_ADMIN_ROLES[number])) {
      router.replace('/dashboard');
      return;
    }

    // Role protection untuk Super Admin dan Admin Transaksi
    if (user.role === 'admin_transaksi') {
      if (pathname?.startsWith('/admin/super-admin') || pathname?.startsWith('/admin/customer') || pathname?.startsWith('/admin/package')) {
        router.replace('/admin');
        return;
      }
    }

    if (user.role === 'super_admin') {
      if (pathname === '/admin' || pathname === '/admin/' || pathname === '/admin/dashboard') {
        router.replace('/admin/super-admin');
        return;
      }
    }
  }, [isLoading, isLoggedIn, user, router, pathname]);

  // Tampilkan loading sementara auth dicek
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-[#111827] border-t-transparent" />
          <p className="text-sm text-[#6B7280]">Memeriksa status login...</p>
        </div>
      </div>
    );
  }

  // Jangan render admin panel jika belum login atau bukan admin (sambil menunggu redirect)
  if (!isLoggedIn || !user || !ALLOWED_ADMIN_ROLES.includes(user.role as typeof ALLOWED_ADMIN_ROLES[number])) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-[#FAFAFA]">
      <AdminSidebar />
      <div className="flex w-full flex-col min-w-0 lg:ml-64">
        <AdminHeader />
        <main className="flex-1 min-w-0 p-3 sm:p-4 lg:px-6 lg:py-3.5">
          <div className="mx-auto max-w-7xl w-full min-w-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
