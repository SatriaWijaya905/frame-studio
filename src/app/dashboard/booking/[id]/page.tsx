"use client";

import React, { useState, useEffect, useCallback, use } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, CalendarDays, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BookingInfoCard     from '@/components/dashboard/booking/BookingInfoCard';
import PaymentSummaryCard  from '@/components/dashboard/booking/PaymentSummaryCard';
import BookingTimeline     from '@/components/dashboard/booking/BookingTimeline';
import AdminNoteCard       from '@/components/dashboard/booking/AdminNoteCard';
import BookingActions      from '@/components/dashboard/booking/BookingActions';
import { supabase } from '@/lib/supabase';
import { mapDbBookingToBooking } from '@/utils/bookingMapper';
import { isCashPaymentMethod } from '@/constants/payment';
import type { Booking } from '@/utils/bookingMapper';

// ── Status badge config matching DB values ───────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  'Menunggu':     { label: 'Menunggu Konfirmasi', className: 'bg-amber-50/80  text-amber-800  border border-amber-200/80'  },
  'Dikonfirmasi': { label: 'Dijadwalkan',         className: 'bg-blue-50   text-blue-700   border border-blue-200/80'   },
  'Selesai':      { label: 'Selesai',             className: 'bg-emerald-50  text-emerald-700  border border-emerald-200/80'  },
  'Ditolak':      { label: 'Ditolak',             className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'Dibatalkan':   { label: 'Dibatalkan',          className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'dibatalkan':   { label: 'Dibatalkan',          className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'expired':      { label: 'Kedaluwarsa',         className: 'bg-gray-100  text-gray-600   border border-gray-200'       },
};

export default function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reconcileBookingPaymentStatus = useCallback(async (bookingId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) return null;

      const { data: paymentData, error: paymentLookupError } = await supabase
        .from('payments')
        .select('payment_code, payment_status, created_at')
        .eq('booking_id', bookingId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (paymentLookupError) {
        console.error('[BookingDetail] Gagal membaca payment untuk reconciliation:', paymentLookupError);
        return null;
      }

      const { data: bookingData, error: bookingLookupError } = await supabase
        .from('bookings')
        .select('payment_method')
        .eq('id', bookingId)
        .maybeSingle();

      if (bookingLookupError || isCashPaymentMethod(bookingData?.payment_method)) return null;

      if (!paymentData?.payment_code) return null;

      const response = await fetch('/api/payment/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ order_id: paymentData.payment_code }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        console.warn('[BookingDetail] Reconciliation status failed:', result);
        return null;
      }

      return await response.json().catch(() => null);
    } catch (reconciliationError) {
      console.error('[BookingDetail] Reconciliation payment status gagal:', reconciliationError);
      return null;
    }
  }, []);

  // Fungsi fetch sebagai callback agar bisa dipanggil kembali setelah refresh
  const fetchBookingDetail = useCallback(async () => {
    if (!id) return;

    try {
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

      if (authError || !authUser?.id) {
        setBooking(null);
        setError("Anda harus login untuk melihat detail booking.");
        return;
      }

      // Reconciliation harus dipanggil sebelum render status lama agar status yang tampil cepat selaras dengan Midtrans.
      await reconcileBookingPaymentStatus(id);

      const { data, error: fetchError } = await supabase
        .from("bookings")
        .select(`
          *,
          packages (
            title,
            price,
            duration
          )
        `)
        .eq("id", id)
        .eq("user_id", authUser.id)
        .maybeSingle();

      if (fetchError) {
        console.error("Gagal mengambil detail booking:", fetchError);
        setError("Gagal memuat detail booking.");
      } else if (data) {
        const { data: paymentRows, error: paymentError } = await supabase
          .from('payments')
          .select('amount, payment_code, payment_status, paid_at')
          .eq('booking_id', id)
          .order('created_at', { ascending: true });

        if (paymentError) {
          console.error('[BookingDetail] Gagal membaca riwayat pembayaran:', paymentError);
          setError('Gagal memuat riwayat pembayaran.');
          return;
        }

        setBooking({
          ...mapDbBookingToBooking(data),
          paymentTransactions: (paymentRows || []).map((payment) => ({
            amount: Number(payment.amount),
            paymentCode: payment.payment_code,
            paymentStatus: payment.payment_status,
            paidAt: payment.paid_at,
          })),
        });
      } else {
        setBooking(null);
      }
    } catch (err) {
      console.error("Unexpected error fetching booking detail:", err);
      setError("Terjadi kesalahan.");
    } finally {
      setIsLoading(false);
    }
  }, [id, reconcileBookingPaymentStatus]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    void Promise.resolve().then(fetchBookingDetail);
  }, [fetchBookingDetail]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-[#111827] border-t-transparent" />
          <p className="text-sm text-[#6B7280]">Memuat detail booking...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-xl font-bold text-[#111827] mb-2">{error || "Booking tidak ditemukan"}</h2>
        <p className="text-sm text-[#6B7280] mb-6">Jadwal atau ID booking yang Anda cari tidak terdaftar.</p>
        <Link href="/dashboard/booking">
          <Button className="bg-[#111827] hover:bg-[#111827]/90 text-white rounded-xl">
            Kembali ke Booking Saya
          </Button>
        </Link>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[booking.status] || {
    label: booking.status,
    className: 'bg-gray-50 text-gray-700 border border-gray-200'
  };

  return (
    <div className="flex flex-col gap-8 pb-16">

      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <Link
          href="/dashboard/booking"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#6B7280] transition-colors hover:text-[#111827]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Booking Saya
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">{booking.bookingCode}</span>
              {booking.serviceType && (
                <span className="inline-flex items-center rounded-md bg-[#F8F7F4] px-2 py-0.5 text-[11px] font-semibold text-[#6B7280] border border-[#E5E7EB]">
                  {booking.serviceType}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">{booking.package}</h1>
            
            {/* Ringkasan Jadwal Utama di Header */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                <CalendarDays className="h-4 w-4 text-[#C4A55A]" />
                {booking.date}
              </span>
              {booking.time ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                  <Clock className="h-4 w-4 text-[#C4A55A]" />
                  {booking.time} WIB
                </span>
              ) : booking.duration ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                  <Clock className="h-4 w-4 text-[#C4A55A]" />
                  {booking.duration}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                <MapPin className="h-4 w-4 text-[#C4A55A]" />
                {booking.locationName ?? booking.locationType ?? booking.branch}
              </span>
            </div>
          </div>

          <span className={`inline-flex self-start sm:self-center items-center rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap ${statusCfg.className}`}>
            {statusCfg.label}
          </span>
        </div>
      </motion.div>

      {/* ── Body Grid: 2-col on desktop ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Left column – wider */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          <BookingInfoCard    booking={booking} />
          <AdminNoteCard      booking={booking} />
          <BookingActions     booking={booking} onRefresh={fetchBookingDetail} />
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6 lg:col-span-1">
          <PaymentSummaryCard booking={booking} onRefresh={fetchBookingDetail} />
          <BookingTimeline    booking={booking} />
        </div>

      </div>
    </div>
  );
}
