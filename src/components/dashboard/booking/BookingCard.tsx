"use client";

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { CalendarDays, Clock, Users, MapPin, Download, X, ChevronRight, CreditCard, Loader2, CheckCircle2, AlertCircle, Clock3, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePayment } from '@/hooks/usePayment';
import { supabase } from '@/lib/supabase';
import PaymentCountdownTimer from './PaymentCountdownTimer';
import CashPaymentInstructions from './CashPaymentInstructions';
import { isCashPaymentMethod } from '@/constants/payment';
import {
  COMPLETED_BOOKING_DELETE_ERROR,
  isBookingProtectedFromDeletion,
} from '@/utils/bookingDeletion';
import type { Booking } from '@/utils/bookingMapper';

// ── Status badge config matching DB values ───────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  'Menunggu':     { label: 'Menunggu',     className: 'bg-amber-50/80  text-amber-800  border border-amber-200/80' },
  'Dikonfirmasi': { label: 'Dikonfirmasi', className: 'bg-blue-50   text-blue-700   border border-blue-200/80'  },
  'Selesai':      { label: 'Selesai',      className: 'bg-emerald-50  text-emerald-700  border border-emerald-200/80' },
  'Ditolak':      { label: 'Ditolak',      className: 'bg-rose-50    text-rose-700    border border-rose-200/80'   },
  'Dibatalkan':   { label: 'Dibatalkan',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'   },
  'dibatalkan':   { label: 'Dibatalkan',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'   },
  'expired':      { label: 'Kedaluwarsa', className: 'bg-gray-100  text-gray-600   border border-gray-200'   },
};

// ── Payment status badge config ───────────────────────────────────────────────
const PAYMENT_CONFIG: Record<string, { label: string; className: string }> = {
  'Belum Bayar': { label: 'Belum Dibayar',      className: 'bg-amber-50/80 text-amber-800 border border-amber-200/80' },
  'DP Dibayar':  { label: 'DP Dibayar',          className: 'bg-blue-50 text-blue-700 border border-blue-200/80' },
  'Lunas':       { label: 'Lunas',               className: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80' },
  'pending':     { label: 'Menunggu Pembayaran', className: 'bg-amber-50/80 text-amber-800 border border-amber-200/80' },
  'Gagal':       { label: 'Pembayaran Gagal',    className: 'bg-rose-50   text-rose-700   border border-rose-200/80'   },
  'failed':      { label: 'Pembayaran Gagal',    className: 'bg-rose-50   text-rose-700   border border-rose-200/80'   },
  'failure':     { label: 'Pembayaran Gagal',    className: 'bg-rose-50   text-rose-700   border border-rose-200/80'   },
  'cancel':      { label: 'Pembayaran Gagal',    className: 'bg-rose-50   text-rose-700   border border-rose-200/80'   },
  'cancelled':   { label: 'Pembayaran Gagal',    className: 'bg-rose-50   text-rose-700   border border-rose-200/80'   },
  'deny':        { label: 'Pembayaran Gagal',    className: 'bg-rose-50   text-rose-700   border border-rose-200/80'   },
  'expire':      { label: 'Pembayaran Gagal',    className: 'bg-rose-50   text-rose-700   border border-rose-200/80'   },
};

// Status pembayaran yang dianggap gagal dan bisa dicoba lagi
const FAILED_PAYMENT_STATUSES = ['Gagal', 'failed', 'failure', 'cancel', 'cancelled', 'deny', 'expire'];

interface Props {
  booking: Booking;
  index?: number;
  onRefresh?: () => void;
}

export default function BookingCard({ booking, index = 0, onRefresh }: Props) {
  const statusCfg = STATUS_CONFIG[booking.status] || {
    label: booking.status,
    className: 'bg-gray-50 text-gray-700 border border-gray-200'
  };

  const isPriceConfirmationPending =
    booking.bookingDetails?.subjectPricingStatus === 'admin_confirmation';
  const paymentCfg = isPriceConfirmationPending
    ? {
        label: 'Menunggu Konfirmasi Harga',
        className: 'bg-amber-50/80 text-amber-800 border border-amber-200/80',
      }
    : PAYMENT_CONFIG[booking.paymentStatus];

  // ── Payment hook ────────────────────────────────────────────────────────────
  const [localPaymentStatus, setLocalPaymentStatus] = useState<string>(booking.paymentStatus);
  const [paymentFeedback, setPaymentFeedback] = useState<string | null>(null);

  // ── Cancel booking state ─────────────────────────────────────────────────────
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [localStatus, setLocalStatus] = useState<string>(booking.status);
  const [cancelSuccess, setCancelSuccess] = useState(false);

  // ── Delete booking state ─────────────────────────────────────────────────────
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { paymentState, errorMessage, initiatePayment } = usePayment({
    paymentMethod: booking.paymentMethod,
    onStatusChange: (state) => {
      if (state === 'success') {
        // Status akan diperbarui oleh webhook — tampilkan feedback sementara
        setPaymentFeedback('Pembayaran diterima. Status akan diperbarui otomatis.');
      } else if (state === 'pending') {
        setPaymentFeedback('Menunggu konfirmasi pembayaran dari bank/dompet digital.');
      } else if (state === 'closed') {
        setPaymentFeedback('Pembayaran belum selesai. Klik "Bayar Sekarang" untuk melanjutkan.');
      }
    },
  });

  const isPaymentLoading = paymentState === 'loading' || paymentState === 'snap_open';

  // Hitung kondisi tampilan tombol pembayaran
  const isBookingCancelledOrDone =
    localStatus?.toLowerCase() === 'dibatalkan' ||
    localStatus?.toLowerCase() === 'ditolak' ||
    localStatus?.toLowerCase() === 'selesai' ||
    localStatus?.toLowerCase() === 'expired';

  // Cek apakah booking masih pending payment + deadline aktif
  // Jika ya, tampilkan CountdownTimer (bukan tombol Bayar Sekarang biasa)
  const showCountdownTimer =
    !isPriceConfirmationPending &&
    (localStatus === 'Menunggu' || localStatus === 'Dikonfirmasi') &&
    localPaymentStatus === 'Belum Bayar' &&
    booking.paymentDeadline &&
    !isBookingCancelledOrDone;

  // Tampilkan tombol Bayar Sekarang hanya jika TIDAK ada countdown aktif
  const showPayNowButton =
    !isPriceConfirmationPending &&
    !isBookingCancelledOrDone &&
    !isCashPaymentMethod(booking.paymentMethod) &&
    !showCountdownTimer &&
    !FAILED_PAYMENT_STATUSES.includes(localPaymentStatus) &&
    (localPaymentStatus === 'Belum Bayar' || localPaymentStatus === 'pending');

  const showPayAgainButton =
    !isPriceConfirmationPending &&
    !isBookingCancelledOrDone &&
    !isCashPaymentMethod(booking.paymentMethod) &&
    FAILED_PAYMENT_STATUSES.includes(localPaymentStatus);

  // Tombol Batalkan: hanya jika booking belum selesai / bukan sudah dibatalkan/expired, dan pembayaran tidak gagal
  const canCancel =
    !isBookingCancelledOrDone &&
    !cancelSuccess &&
    !FAILED_PAYMENT_STATUSES.includes(localPaymentStatus) &&
    (localStatus?.toLowerCase() === 'menunggu' || localStatus?.toLowerCase() === 'dikonfirmasi');

  // Tombol Hapus: tampil jika booking dibatalkan/expired ATAU pembayaran gagal, dan status bukan selesai/dikonfirmasi, dan tidak lunas
  const showDeleteButton =
    !isBookingProtectedFromDeletion(localStatus, localPaymentStatus) &&
    (localStatus?.toLowerCase() === 'dibatalkan' ||
      localStatus?.toLowerCase() === 'expired' ||
      (FAILED_PAYMENT_STATUSES.includes(localPaymentStatus) &&
        localStatus?.toLowerCase() !== 'dikonfirmasi'));

  // Handler ketika timer habis: update local state dan refresh
  const handleCountdownExpire = useCallback(() => {
    setLocalStatus('expired');
    onRefresh?.();
  }, [onRefresh]);

  // ── Handle pembatalan booking ────────────────────────────────────────────────
  const handleCancelBooking = async () => {
    setIsCancelling(true);
    setCancelError(null);

    try {
      // Dapatkan user yang sedang login untuk validasi kepemilikan
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setCancelError('Anda harus login untuk membatalkan booking.');
        return;
      }

      // Update booking status dengan validasi user_id (keamanan: user hanya bisa batalkan miliknya sendiri)
      const { error: updateError } = await supabase
        .from('bookings')
        .update({
          booking_status: 'Dibatalkan',
          updated_at: new Date().toISOString(),
        })
        .eq('id', booking.id)
        .eq('user_id', user.id); // WAJIB: pastikan booking milik user yang login

      if (updateError) {
        console.error('[Cancel Booking] Error:', updateError);
        setCancelError('Gagal membatalkan booking. Silakan coba lagi.');
        return;
      }

      // Update local state
      setLocalStatus('Dibatalkan');
      setCancelSuccess(true);
      setShowCancelDialog(false);

      // Refresh data dari parent
      onRefresh?.();
    } catch (err) {
      console.error('[Cancel Booking] Unexpected error:', err);
      setCancelError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsCancelling(false);
    }
  };

  // ── Handle hapus booking ────────────────────────────────────────────────────
  const handleDeleteBooking = async () => {
    if (isBookingProtectedFromDeletion(localStatus, localPaymentStatus)) {
      setDeleteError(COMPLETED_BOOKING_DELETE_ERROR);
      return;
    }
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (sessionError || !token) {
        setDeleteError('Anda harus login untuk menghapus booking.');
        return;
      }

      const response = await fetch('/api/bookings/delete', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId: booking.id }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        setDeleteError(
          result && typeof result === 'object' && !Array.isArray(result) &&
            typeof (result as Record<string, unknown>).error === 'string'
            ? (result as Record<string, string>).error
            : 'Gagal menghapus booking. Silakan coba lagi.',
        );
        return;
      }

      // Tutup modal
      setShowDeleteDialog(false);
      
      // Tampilkan pesan sukses
      alert('Booking berhasil dihapus.');

      // Refresh data dari parent
      onRefresh?.();
    } catch (err) {
      console.error('[Delete Booking] Unexpected error:', err);
      setDeleteError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: index * 0.07 }}
        className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02)] transition-all duration-200 hover:border-[#D1D5DB] hover:shadow-[0_4px_16px_rgba(0,0,0,0.05)]"
      >
        {/* ── INFORMASI UTAMA & STATUS ── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-semibold text-[#9CA3AF] tracking-wider uppercase">
                {booking.bookingCode}
              </span>
              {booking.serviceType && (
                <span className="inline-flex items-center rounded-md bg-[#F8F7F4] px-2 py-0.5 text-[11px] font-semibold text-[#6B7280] border border-[#E5E7EB]">
                  {booking.serviceType}
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold tracking-tight text-[#111827]">
              {booking.package}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              (localStatus?.toLowerCase() === 'dibatalkan')
                ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                : statusCfg.className
            }`}>
              {localStatus?.toLowerCase() === 'dibatalkan' ? 'Dibatalkan' : statusCfg.label}
            </span>
            {/* Payment status badge (hanya tampil jika bukan Belum Bayar supaya tidak redundant dengan tombol) */}
            {(localPaymentStatus !== 'Belum Bayar' || isPriceConfirmationPending) && paymentCfg && (
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${paymentCfg.className}`}>
                {paymentCfg.label}
              </span>
            )}
          </div>
        </div>

        {/* ── INFORMASI JADWAL ── */}
        <div className="mt-4 rounded-xl bg-[#F8F7F4]/80 border border-[#E5E7EB]/80 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 text-[#374151] min-w-0">
              <MapPin className="h-3.5 w-3.5 text-[#C4A55A] flex-shrink-0" />
              <span className="font-medium text-[#111827] line-clamp-1 break-words">
                {booking.locationName ?? booking.locationType ?? booking.branch}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[#374151]">
              <CalendarDays className="h-3.5 w-3.5 text-[#C4A55A] flex-shrink-0" />
              <span className="font-semibold text-[#111827]">{booking.date}</span>
            </div>
            {booking.time ? (
              <div className="flex items-center gap-1.5 text-[#374151]">
                <Clock className="h-3.5 w-3.5 text-[#C4A55A] flex-shrink-0" />
                <span className="font-medium text-[#111827]">{booking.time} WIB</span>
              </div>
            ) : booking.duration ? (
              <div className="flex items-center gap-1.5 text-[#374151]">
                <Clock className="h-3.5 w-3.5 text-[#C4A55A] flex-shrink-0" />
                <span className="font-medium text-[#111827]">{booking.duration}</span>
              </div>
            ) : null}
            <div className="flex items-center gap-1.5 text-[#374151]">
              <Users className="h-3.5 w-3.5 text-[#C4A55A] flex-shrink-0" />
              <span className="font-medium text-[#111827]">{booking.people} {booking.peopleLabel}</span>
            </div>
            {booking.bookingDetails?.subjectPricingStatus === 'admin_confirmation' && (
              <span className="inline-flex w-fit rounded-full border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800">
                Jumlah perlu konfirmasi admin
              </span>
            )}
          </div>
        </div>

        {/* ── Countdown Timer (hanya jika booking masih pending payment + ada deadline) ── */}
        {showCountdownTimer && (
          <PaymentCountdownTimer
            paymentDeadline={booking.paymentDeadline!}
            bookingId={booking.id}
            paymentMethod={booking.paymentMethod}
            onExpire={handleCountdownExpire}
          />
        )}

        {isCashPaymentMethod(booking.paymentMethod) &&
          !isPriceConfirmationPending &&
          !showCountdownTimer &&
          localPaymentStatus !== 'Lunas' &&
          !(booking.locationType === 'Outdoor' &&
            (booking.scheduleStatus === 'pending' || booking.scheduleStatus === 'rejected')) && (
          <div className="mt-4">
            <CashPaymentInstructions />
          </div>
        )}

        {/* ── Payment feedback message (untuk kasus non-countdown) ── */}
        {paymentFeedback && !showCountdownTimer && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${
              paymentState === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : paymentState === 'pending'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            {paymentState === 'success' ? (
              <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
            ) : paymentState === 'pending' ? (
              <Clock3 className="h-4 w-4 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            )}
            <span>{paymentFeedback}</span>
          </motion.div>
        )}

        {/* ── Error message ── */}
        {errorMessage && paymentState === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </motion.div>
        )}

        {/* ── Cancel error message ── */}
        {cancelError && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>{cancelError}</span>
          </motion.div>
        )}

        {/* ── INFORMASI PEMBAYARAN & AKSI ── */}
        <div className="mt-5 flex flex-col gap-3.5 border-t border-[#F3F4F6] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF] block">
              {isPriceConfirmationPending ? 'Subtotal sementara' : 'Total Pembayaran'}
            </span>
            <p className="text-lg sm:text-xl font-bold tracking-tight text-[#111827]">
              {booking.price}
            </p>
            {isPriceConfirmationPending && (
              <p className="mt-1 max-w-md text-xs leading-relaxed text-amber-800">
                Menunggu Konfirmasi Harga. Admin akan menghubungi Anda untuk mengonfirmasi total biaya; DP belum ditetapkan.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {booking.status === 'Selesai' && (
              <Button
                size="sm"
                variant="outline"
                className="h-9 gap-1.5 rounded-xl border-[#E5E7EB] text-xs sm:text-sm font-medium text-[#4B5563] hover:text-[#111827] hover:bg-[#F9FAFB] transition-all"
              >
                <Download className="h-4 w-4" />
                Download Foto
              </Button>
            )}

            {/* ── Tombol Batalkan (hanya jika booking masih bisa dibatalkan) ── */}
            {canCancel && (
              <button
                type="button"
                onClick={() => {
                  console.log('[BookingCard] Tombol Batalkan diklik. Status:', localStatus);
                  setCancelError(null);
                  setShowCancelDialog(true);
                }}
                className="h-9 flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 text-xs sm:text-sm font-medium text-red-600 hover:bg-red-50 bg-white cursor-pointer transition-colors"
              >
                <X className="h-4 w-4" />
                Batalkan
              </button>
            )}

            {/* ── Tombol Hapus (jika status dibatalkan atau pembayaran gagal) ── */}
            {showDeleteButton && (
              <button
                type="button"
                onClick={() => {
                  console.log('[BookingCard] Tombol Hapus diklik.');
                  setDeleteError(null);
                  setShowDeleteDialog(true);
                }}
                className="h-9 flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 text-xs sm:text-sm font-medium text-red-600 hover:bg-red-50 bg-white cursor-pointer transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                Hapus
              </button>
            )}

            {/* ── Tombol Bayar Sekarang (tampil jika payment_status = 'Belum Bayar' / 'pending') ── */}
            {showPayNowButton && (
              <Button
                id={`pay-now-btn-${booking.id}`}
                size="sm"
                disabled={isPaymentLoading}
                onClick={() => initiatePayment(booking.id)}
                className="h-9 gap-1.5 rounded-xl bg-[#C4A55A] text-xs sm:text-sm font-semibold text-white hover:bg-[#B8943E] transition-all disabled:opacity-60 shadow-sm"
              >
                {isPaymentLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Bayar Sekarang
                  </>
                )}
              </Button>
            )}

            {/* ── Tombol Bayar Lagi (tampil jika payment gagal) ── */}
            {showPayAgainButton && (
              <Button
                id={`pay-again-btn-${booking.id}`}
                size="sm"
                disabled={isPaymentLoading}
                onClick={() => initiatePayment(booking.id)}
                className="h-9 gap-1.5 rounded-xl bg-[#C4A55A] text-xs sm:text-sm font-semibold text-white hover:bg-[#B8943E] transition-all disabled:opacity-60 shadow-sm"
              >
                {isPaymentLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Bayar Lagi
                  </>
                )}
              </Button>
            )}

            <Link href={`/dashboard/booking/${booking.id}`}>
              <Button
                size="sm"
                className="h-9 gap-1.5 rounded-xl bg-[#111827] text-xs sm:text-sm font-medium text-white hover:bg-[#1f2937] transition-all shadow-sm"
              >
                Detail
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* ── Dialog Konfirmasi Pembatalan ── */}
      {showCancelDialog && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Overlay */}
          <div
            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
            onClick={() => !isCancelling && setShowCancelDialog(false)}
          />
          {/* Panel */}
          <div
            style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '440px', margin: '0 16px' }}
            className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                <X className="h-7 w-7 text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#111827]">Batalkan Booking</h3>
                <p className="mt-2 text-sm text-[#6B7280]">
                  Apakah Anda yakin ingin membatalkan booking ini?
                </p>
                <p className="mt-1 text-sm font-semibold text-[#111827]">
                  {booking.bookingCode} — {booking.package}
                </p>
                {booking.paymentStatus === 'Lunas' && (
                  <p className="mt-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    Catatan: Pembayaran yang sudah Lunas tidak akan direfund otomatis. Hubungi admin untuk proses refund.
                  </p>
                )}
              </div>
              {cancelError && (
                <div className="w-full flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 text-left">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{cancelError}</span>
                </div>
              )}
              <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={() => { setShowCancelDialog(false); setCancelError(null); }}
                  className="flex-1 h-11 rounded-xl border border-[#E5E7EB] px-4 text-sm font-semibold text-[#6B7280] hover:bg-[#FAFAFA] bg-white disabled:opacity-50 cursor-pointer"
                >
                  Tidak
                </button>
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={handleCancelBooking}
                  className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  {isCancelling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Membatalkan...
                    </>
                  ) : 'Ya, Batalkan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Dialog Konfirmasi Hapus Booking ── */}
      {showDeleteDialog && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Overlay */}
          <div
            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
            onClick={() => !isDeleting && setShowDeleteDialog(false)}
          />
          {/* Panel */}
          <div
            style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '440px', margin: '0 16px' }}
            className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                <Trash2 className="h-7 w-7 text-red-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#111827]">Hapus Booking</h3>
                <p className="mt-2 text-sm text-[#6B7280]">
                  Apakah Anda yakin ingin menghapus booking ini?
                </p>
                <p className="mt-1 text-sm font-semibold text-[#111827]">
                  {booking.bookingCode} — {booking.package}
                </p>
              </div>
              {deleteError && (
                <div className="w-full flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 text-left">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{deleteError}</span>
                </div>
              )}
              <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => { setShowDeleteDialog(false); setDeleteError(null); }}
                  className="flex-1 h-11 rounded-xl border border-[#E5E7EB] px-4 text-sm font-semibold text-[#6B7280] hover:bg-[#FAFAFA] bg-white disabled:opacity-50 cursor-pointer"
                >
                  Tidak
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDeleteBooking}
                  className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menghapus...
                    </>
                  ) : 'Ya, Hapus'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
