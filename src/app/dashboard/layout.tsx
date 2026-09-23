"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/dashboard/Sidebar';
import Header from '@/components/dashboard/Header';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoggedIn, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    // Belum login → arahkan ke login
    if (!isLoggedIn || !user) {
      router.replace('/login');
      return;
    }

    // Jika admin_transaksi atau super_admin mencoba membuka dashboard customer
    // → arahkan ke dashboard admin masing-masing
    if (user.role === 'admin_transaksi') {
      router.replace('/admin');
    } else if (user.role === 'super_admin') {
      router.replace('/admin/super-admin');
    }
  }, [isLoading, isLoggedIn, user, router]);

  // Tampilkan loading spinner sementara auth dicek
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

  // Jangan render dashboard jika belum login atau bukan customer (sambil menunggu redirect)
  if (!isLoggedIn || !user || user.role !== 'customer') {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-[#FAFAFA]">
      <Sidebar />
      <div className="flex w-full flex-col lg:ml-64">
        <Header />
        <main className="flex-1 p-6 sm:p-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
