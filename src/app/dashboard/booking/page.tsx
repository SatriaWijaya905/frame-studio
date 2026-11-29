"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import BookingStats from '@/components/dashboard/booking/BookingStats';
import BookingFilter from '@/components/dashboard/booking/BookingFilter';
import BookingCard from '@/components/dashboard/booking/BookingCard';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { mapDbBookingToBooking } from '@/utils/bookingMapper';
import type { Booking, DbBookingInput } from '@/utils/bookingMapper';
import { isCashPaymentMethod } from '@/constants/payment';

type FilterTab = 'semua' | 'Menunggu' | 'Dikonfirmasi' | 'Selesai' | 'Ditolak' | 'expired';

export default function BookingPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<FilterTab>('semua');
  const [search, setSearch] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reconcilePendingPayments = useCallback(async (bookingRows: (DbBookingInput & {
    payments?: { payment_code: string | null; payment_status?: string | null; created_at: string }[] | null;
  })[]) => {
    if (!bookingRows.length) return [];

    const pendingRows = bookingRows.filter((bookingRow) => {
      const paymentStatus = bookingRow.payment_status ?? 'Belum Bayar';
      const hasPendingPayment = Array.isArray(bookingRow.payments) &&
        bookingRow.payments.some((p) => p.payment_status === 'pending');
      return !isCashPaymentMethod(bookingRow.payment_method) &&
        (paymentStatus === 'Belum Bayar' || paymentStatus === 'pending' || hasPendingPayment);
    });

    if (!pendingRows.length) return bookingRows;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) return bookingRows;

    const authToken = session.access_token;

    for (const bookingRow of pendingRows) {
      const latestPayment = Array.isArray(bookingRow.payments) && bookingRow.payments.length > 0
        ? [...bookingRow.payments].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
        : null;

      if (!latestPayment?.payment_code) continue;

      try {
        const response = await fetch('/api/payment/status', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ order_id: latestPayment.payment_code }),
        });

        if (response.ok) {
          console.info('[DashboardBooking] Reconciled pending payment for booking:', bookingRow.id);
        }
      } catch (error) {
        console.error('[DashboardBooking] Reconciliation failed for booking:', bookingRow.id, error);
      }
    }

    return bookingRows;
  }, []);

  // Definisikan fetchBookings sebagai useCallback agar bisa dipakai sebagai onRefresh
  const fetchBookings = useCallback(async () => {
    if (!user) return;
    const userId = user.id;

    try {
      const { data, error: fetchError } = await supabase
        .from("bookings")
        .select(`
          *,
          packages (
            title,
            price,
            duration
          ),
          payments (
            id,
            payment_code,
            payment_status,
            created_at
          )
        `)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (fetchError) {
        console.error("Gagal mengambil data booking:", fetchError);
        setError("Gagal memuat data booking Anda.");
      } else {
        const bookingRows = (data || []) as (DbBookingInput & {
          payments?: { payment_code: string | null; created_at: string }[] | null;
        })[];

        // Reconciliation harus selesai sebelum data lama dirender.
        await reconcilePendingPayments(bookingRows);

        const { data: refreshedData, error: refreshedError } = await supabase
          .from("bookings")
          .select(`
            *,
            packages (
              title,
              price,
              duration
            ),
            payments (
              id,
              payment_code,
              payment_status,
              created_at
            )
          `)
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (refreshedError) {
          console.error('[DashboardBooking] Gagal refresh data setelah reconciliation:', refreshedError);
          setBookings((bookingRows || []).map(mapDbBookingToBooking));
        } else {
          setBookings((refreshedData || []).map(mapDbBookingToBooking));
        }

        setError(null);
      }
    } catch (err) {
      console.error("Unexpected error fetching bookings:", err);
      setError("Terjadi kesalahan saat memuat data.");
    } finally {
      setIsLoading(false);
    }
  }, [reconcilePendingPayments, user]);

  useEffect(() => {
    void Promise.resolve().then(fetchBookings);
  }, [fetchBookings]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-[#111827] border-t-transparent" />
          <p className="text-sm text-[#6B7280]">Memuat data booking...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-100 bg-red-50/50 p-8 text-center my-8">
        <p className="text-sm font-medium text-red-800">{error}</p>
        <p className="text-xs text-red-600/80 mt-1">Silakan coba muat ulang halaman ini.</p>
      </div>
    );
  }

  // Filtering — sertakan Dibatalkan sebagai opsi yang tetap tampil di tab 'semua'
  const filtered = bookings.filter(b => {
    const matchTab = activeTab === 'semua' || b.status === activeTab;
    const matchSearch = b.package.toLowerCase().includes(search.toLowerCase()) ||
                        b.bookingCode.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">Booking Saya</h1>
        <p className="mt-1.5 text-sm text-[#6B7280]">
          Kelola seluruh reservasi studio fotografi Anda dalam satu tempat.
        </p>
      </motion.div>

      {/* Stats */}
      <BookingStats bookings={bookings} />

      {/* Filter */}
      <BookingFilter
        active={activeTab}
        onChange={setActiveTab}
        search={search}
        onSearch={setSearch}
      />

      {/* Booking List */}
      {filtered.length > 0 ? (
        <div className="flex flex-col gap-4">
          {filtered.map((booking, i) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              index={i}
              onRefresh={fetchBookings}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-white py-16 text-center">
          <p className="text-sm font-medium text-[#9CA3AF]">
            {bookings.length === 0 ? "Belum ada booking." : "Tidak ada booking ditemukan."}
          </p>
        </div>
      )}
    </div>
  );
}
