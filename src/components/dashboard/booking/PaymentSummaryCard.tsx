"use client";

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Loader2, CheckCircle2, Clock3, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePayment } from '@/hooks/usePayment';
import PaymentCountdownTimer from './PaymentCountdownTimer';
import CashPaymentInstructions from './CashPaymentInstructions';
import { isCashPaymentMethod } from '@/constants/payment';

interface Props { 
  booking: any;
  onRefresh?: () => void;
}

const PAYMENT_BADGE: Record<string, { label: string; className: string }> = {
  'Belum Bayar': { label: 'Belum Dibayar',      className: 'bg-amber-50/80  text-amber-800  border border-amber-200/80'  },
  'DP 50%':      { label: 'DP 50% Dibayar',     className: 'bg-blue-50   text-blue-700   border border-blue-200/80'   },
  'DP Dibayar':  { label: 'DP Dibayar',         className: 'bg-blue-50   text-blue-700   border border-blue-200/80'   },
  'Lunas':       { label: 'Lunas',              className: 'bg-emerald-50  text-emerald-700  border border-emerald-200/80'  },
  'pending':     { label: 'Menunggu Pembayaran', className: 'bg-amber-50/80  text-amber-800  border border-amber-200/80'  },
  'Gagal':       { label: 'Pembayaran Gagal',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'failed':      { label: 'Pembayaran Gagal',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'failure':     { label: 'Pembayaran Gagal',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'cancel':      { label: 'Pembayaran Gagal',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'cancelled':   { label: 'Pembayaran Gagal',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'deny':        { label: 'Pembayaran Gagal',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
  'expire':      { label: 'Pembayaran Gagal',   className: 'bg-rose-50    text-rose-700    border border-rose-200/80'    },
};

export default function PaymentSummaryCard({ booking, onRefresh }: Props) {
  const badge   = PAYMENT_BADGE[booking.paymentStatus] || {
    label: booking.paymentStatus,
    className: 'bg-gray-50 text-gray-700 border border-gray-200'
  };
  const sisa    = booking.remainingRaw ?? Math.max(0, booking.priceRaw - booking.dpRaw);
  const fmt     = (n: number) => 'Rp ' + n.toLocaleString('id-ID');

  // ── Payment state untuk feedback di halaman detail ──────────────────────────
  const [paymentFeedback, setPaymentFeedback] = useState<{
    message: string;
    type: 'success' | 'pending' | 'warning' | 'error';
  } | null>(null);

  const { paymentState, errorMessage, initiatePayment } = usePayment({
    paymentMethod: booking.paymentMethod,
    onStatusChange: (state) => {
      if (state === 'success') {
        setPaymentFeedback({
          message: 'Pembayaran berhasil diterima. Status booking akan diperbarui otomatis oleh sistem.',
          type: 'success',
        });
        onRefresh?.();
      } else if (state === 'pending') {
        setPaymentFeedback({
          message: 'Pembayaran sedang menunggu konfirmasi. Kami akan memperbarui status setelah pembayaran dikonfirmasi.',
          type: 'pending',
        });
      } else if (state === 'closed') {
        setPaymentFeedback({
          message: 'Anda menutup jendela pembayaran. Klik "Bayar Sekarang" kapan saja untuk melanjutkan.',
          type: 'warning',
        });
      }
    },
  });

  const isPaymentLoading = paymentState === 'loading' || paymentState === 'snap_open';

  const normalizedPaymentStatus = String(booking.paymentStatus || '').trim().toLowerCase();
  const isPaymentPending = normalizedPaymentStatus === 'belum bayar' ||
    normalizedPaymentStatus === 'belum dibayar' ||
    normalizedPaymentStatus === 'pending';

  // Countdown hanya untuk pembayaran online yang masih pending.
  const showCountdownTimer =
    !isCashPaymentMethod(booking.paymentMethod) &&
    booking.status === 'Menunggu' &&
    isPaymentPending &&
    booking.paymentDeadline &&
    booking.status?.toLowerCase() !== 'dibatalkan' &&
    booking.status?.toLowerCase() !== 'ditolak' &&
    booking.status?.toLowerCase() !== 'expired';

  // Tombol Bayar Sekarang: hanya jika tidak ada countdown aktif
  const showPayNowButton = !isCashPaymentMethod(booking.paymentMethod) && !showCountdownTimer &&
    (booking.paymentStatus === 'Belum Bayar' || booking.paymentStatus === 'pending') &&
    booking.status?.toLowerCase() !== 'dibatalkan' &&
    booking.status?.toLowerCase() !== 'ditolak' &&
    booking.status?.toLowerCase() !== 'expired';

  const failedStatuses = ['Gagal', 'failed', 'failure', 'cancel', 'cancelled', 'deny', 'expire'];
  const showPayAgainButton = failedStatuses.includes(booking.paymentStatus) &&
    !isCashPaymentMethod(booking.paymentMethod) &&
    booking.status?.toLowerCase() !== 'dibatalkan' &&
    booking.status?.toLowerCase() !== 'ditolak' &&
    booking.status?.toLowerCase() !== 'expired';

  const handleCountdownExpire = useCallback(() => {
    onRefresh?.();
  }, [onRefresh]);

  const feedbackStyle = {
    success: 'bg-green-50 text-green-700 border border-green-200',
    pending: 'bg-blue-50 text-blue-700 border border-blue-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    error:   'bg-red-50 text-red-700 border border-red-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 }}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
    >
      <div className="mb-6 flex items-center gap-2.5">
        <CreditCard className="h-5 w-5 text-[#C4A55A]" />
        <h2 className="text-base font-bold text-[#111827]">Ringkasan Pembayaran</h2>
      </div>

      <div className="space-y-3.5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-[#6B7280]">{booking.paymentMethod === 'Cash' ? 'Total Booking' : 'Total Harga Paket'}</span>
          <span className="font-semibold text-[#111827]">{booking.price}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#6B7280]">DP ({booking.dpPercentage ?? 50}%)</span>
          <span className="font-semibold text-[#111827]">
            {booking.dpRaw > 0 ? fmt(booking.dpRaw) : '—'}
          </span>
        </div>

        {/* Sisa Pembayaran - sedikit lebih menonjol */}
        <div className="rounded-xl bg-[#F8F7F4] border border-[#E5E7EB]/80 p-3.5 my-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Sisa Pembayaran</span>
            <span className={`text-base font-bold ${booking.paymentStatus === 'Lunas' ? 'text-emerald-600' : 'text-[#111827]'}`}>
              {booking.paymentStatus === 'Lunas' ? 'Lunas' : fmt(sisa)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[#6B7280]">Status Pembayaran</span>
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>
            {badge.label}
          </span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-[#6B7280]">Metode Pembayaran</span>
          <span className="font-semibold text-[#111827]">{booking.paymentMethod || 'Belum dipilih'}</span>
        </div>
      </div>

      {/* ── Countdown Timer (hanya jika booking pending + ada payment_deadline) ── */}
      {showCountdownTimer && (
        <PaymentCountdownTimer
          paymentDeadline={booking.paymentDeadline!}
          bookingId={booking.id}
          paymentMethod={booking.paymentMethod}
          onExpire={handleCountdownExpire}
          onPaymentStarted={onRefresh}
        />
      )}

      {/* ── Tombol Bayar Sekarang (hanya jika Belum Bayar dan tidak ada countdown) ── */}
      {showPayNowButton && (
        <div className="mt-6 space-y-3">
          <Button
            id={`pay-now-detail-btn-${booking.id}`}
            disabled={isPaymentLoading}
            onClick={() => initiatePayment(booking.id)}
            className="w-full h-11 gap-2 rounded-xl bg-[#C4A55A] text-sm font-semibold text-white hover:bg-[#B8943E] transition-all disabled:opacity-60 shadow-sm"
          >
            {isPaymentLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memproses Pembayaran...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                Bayar Sekarang
              </>
            )}
          </Button>
          <p className="text-center text-xs text-[#9CA3AF]">
            Anda akan diarahkan ke halaman pembayaran Midtrans
          </p>
        </div>
      )}

      {isCashPaymentMethod(booking.paymentMethod) && !showCountdownTimer && booking.paymentStatus !== 'Lunas' && (
        <div className="mt-6">
          <CashPaymentInstructions />
        </div>
      )}

      {/* ── Status Lunas ── */}
      {booking.paymentStatus === 'Lunas' && (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
          <span className="text-sm font-medium text-emerald-700">Pembayaran telah dikonfirmasi</span>
        </div>
      )}

      {/* ── Status Gagal ── */}
      {showPayAgainButton && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3">
            <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0" />
            <span className="text-sm font-medium text-rose-700">Pembayaran gagal atau dibatalkan</span>
          </div>
          <div className="space-y-3">
            <Button
              id={`pay-again-detail-btn-${booking.id}`}
              disabled={isPaymentLoading}
              onClick={() => initiatePayment(booking.id)}
              className="w-full h-11 gap-2 rounded-xl bg-[#C4A55A] text-sm font-semibold text-white hover:bg-[#B8943E] transition-all disabled:opacity-60 shadow-sm"
            >
              {isPaymentLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses Pembayaran...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Bayar Lagi
                </>
              )}
            </Button>
            <p className="text-center text-xs text-[#9CA3AF]">
              Anda akan diarahkan ke halaman pembayaran Midtrans
            </p>
          </div>
        </div>
      )}

      {/* ── Payment feedback (setelah interaksi Snap) ── */}
      {paymentFeedback && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${feedbackStyle[paymentFeedback.type]}`}
        >
          {paymentFeedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 mt-0.5 flex-shrink-0" />
          ) : paymentFeedback.type === 'pending' ? (
            <Clock3 className="h-4 w-4 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          )}
          <span>{paymentFeedback.message}</span>
        </motion.div>
      )}

      {/* ── Error API (misal: server key belum dikonfigurasi) ── */}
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
    </motion.div>
  );
}
