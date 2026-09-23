"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertTriangle, CreditCard, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';
import { usePayment } from '@/hooks/usePayment';
import { isCashPaymentMethod } from '@/constants/payment';
import CashPaymentInstructions from './CashPaymentInstructions';

interface PaymentCountdownTimerProps {
  /** ISO string dari kolom payment_deadline di database (sumber kebenaran) */
  paymentDeadline: string;
  /** ID booking untuk proses expire dan pembayaran */
  bookingId: string;
  paymentMethod?: string | null;
  /** Dipanggil setelah booking berhasil diexpire (untuk refresh data parent) */
  onExpire?: () => void;
  /** Dipanggil setelah pembayaran berhasil dimulai */
  onPaymentStarted?: () => void;
}

/**
 * PaymentCountdownTimer
 *
 * Komponen countdown timer yang menampilkan sisa waktu pembayaran
 * berdasarkan payment_deadline dari database (bukan dari state lokal).
 *
 * Fitur:
 * - Hitung mundur real-time (update setiap detik)
 * - Persist-safe: dihitung dari payment_deadline DB, TIDAK dari localStorage
 * - Benar setelah refresh/reopen browser
 * - Otomatis expire ketika waktu habis (call API + update DB)
 * - Mengintegrasikan tombol "Bayar Sekarang" via Midtrans
 *
 * Desain mengikuti style premium Frame Studio (#111827, #C9A227).
 */
export default function PaymentCountdownTimer({
  paymentDeadline,
  bookingId,
  paymentMethod,
  onExpire,
  onPaymentStarted,
}: PaymentCountdownTimerProps) {
  // Hitung sisa waktu dari deadline (sumber kebenaran dari DB)
  const getRemainingMs = useCallback(() => {
    const deadlineMs = new Date(paymentDeadline).getTime();
    return Math.max(0, deadlineMs - Date.now());
  }, [paymentDeadline]);

  const [remainingMs, setRemainingMs] = useState<number>(getRemainingMs());
  const [isExpired, setIsExpired] = useState<boolean>(getRemainingMs() <= 0);
  const [isExpiring, setIsExpiring] = useState<boolean>(false);
  const [expireError, setExpireError] = useState<string | null>(null);
  const [paymentFeedback, setPaymentFeedback] = useState<string | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasExpiredRef = useRef<boolean>(false); // Prevent double-expire

  // ── Payment hook (Midtrans) ─────────────────────────────────────────────────
  const { paymentState, errorMessage, initiatePayment } = usePayment({
    paymentMethod,
    onStatusChange: (state) => {
      if (state === 'success') {
        setPaymentFeedback('Pembayaran diterima! Status akan diperbarui otomatis.');
        onPaymentStarted?.();
      } else if (state === 'pending') {
        setPaymentFeedback('Pembayaran sedang diproses. Tunggu konfirmasi.');
        onPaymentStarted?.();
      } else if (state === 'closed') {
        setPaymentFeedback('Jendela pembayaran ditutup. Klik "Bayar Sekarang" untuk melanjutkan.');
      }
    },
  });

  const isPaymentLoading = paymentState === 'loading' || paymentState === 'snap_open';

  // ── Handle expire booking (call server API) ──────────────────────────────────
  const handleExpire = useCallback(async () => {
    if (hasExpiredRef.current) return; // Hindari double-expire
    hasExpiredRef.current = true;

    setIsExpiring(true);
    setExpireError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch('/api/booking/expire', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({ bookingId }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        console.log('[Countdown] Booking expired successfully:', bookingId);
        setIsExpired(true);
        onExpire?.();
      } else if (response.status === 422 && result.remainingMs) {
        // Server menolak: deadline belum habis (frontend out-of-sync)
        // Sinkronkan ulang countdown dari server
        hasExpiredRef.current = false;
        setRemainingMs(result.remainingMs);
        setIsExpired(false);
      } else {
        console.error('[Countdown] Expire failed:', result);
        setExpireError(result.message || 'Gagal memperbarui status booking.');
        setIsExpired(true); // Tetap tampilkan expired di UI
        onExpire?.();
      }
    } catch (err) {
      console.error('[Countdown] Network error during expire:', err);
      setExpireError('Koneksi bermasalah. Halaman akan diperbarui.');
      setIsExpired(true);
      onExpire?.();
    } finally {
      setIsExpiring(false);
    }
  }, [bookingId, onExpire]);

  // ── Countdown tick ───────────────────────────────────────────────────────────
  useEffect(() => {
    // Cek langsung saat mount: apakah sudah expired?
    const initial = getRemainingMs();
    if (initial <= 0) {
      setIsExpired(true);
      setRemainingMs(0);
      handleExpire();
      return;
    }

    setRemainingMs(initial);
    setIsExpired(false);

    // Set interval: hitung ulang dari DB deadline setiap detik
    // (bukan decrement lokal — ini memastikan refresh-proof)
    intervalRef.current = setInterval(() => {
      const remaining = getRemainingMs();
      setRemainingMs(remaining);

      if (remaining <= 0) {
        // Hentikan interval dan trigger expire
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setIsExpired(true);
        handleExpire();
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [paymentDeadline, getRemainingMs, handleExpire]);

  // ── Format sisa waktu ke HH:MM:SS ────────────────────────────────────────────
  const formatCountdown = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  // ── Hitung urgency level untuk styling ─────────────────────────────────────
  const urgencyLevel = remainingMs < 60_000 ? 'critical' : remainingMs < 5 * 60_000 ? 'warning' : 'normal';

  // ── Render: Expired state ────────────────────────────────────────────────────
  if (isExpired) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-[14px] border border-red-200 bg-red-50 p-4"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-red-700">Waktu Pembayaran Habis</p>
              <p className="mt-0.5 text-xs font-medium text-red-600 leading-relaxed">
                Waktu pembayaran telah habis. Booking ini telah dibatalkan otomatis dan slot telah dilepas.
              </p>
              {isExpiring && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Memperbarui status...
                </p>
              )}
              {expireError && (
                <p className="mt-1 text-xs text-red-500">{expireError}</p>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // ── Render: Active countdown ─────────────────────────────────────────────────
  const borderColor = urgencyLevel === 'critical'
    ? 'border-red-200 bg-red-50'
    : urgencyLevel === 'warning'
    ? 'border-amber-200 bg-amber-50'
    : 'border-[#E5E7EB] bg-[#F8F8F7]';

  const timerColor = urgencyLevel === 'critical'
    ? 'text-red-600'
    : urgencyLevel === 'warning'
    ? 'text-amber-600'
    : 'text-[#111827]';

  const labelColor = urgencyLevel === 'critical'
    ? 'text-red-600'
    : urgencyLevel === 'warning'
    ? 'text-amber-700'
    : 'text-[#6B7280]';

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mt-4 rounded-[14px] border p-4 ${borderColor}`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Clock className={`h-4 w-4 flex-shrink-0 ${urgencyLevel === 'critical' ? 'text-red-500' : urgencyLevel === 'warning' ? 'text-amber-500' : 'text-[#C4A55A]'}`} />
        <span className={`text-xs font-bold uppercase tracking-wider ${labelColor}`}>
          Menunggu Pembayaran
        </span>
      </div>

      {/* Countdown display */}
      <div className="flex flex-col items-center mb-4">
        <p className={`text-xs font-medium mb-1.5 ${labelColor}`}>
          Selesaikan pembayaran dalam:
        </p>
        <motion.div
          key={Math.floor(remainingMs / 1000)}
          animate={urgencyLevel === 'critical' ? { scale: [1, 1.04, 1] } : {}}
          transition={{ duration: 0.3 }}
          className={`text-4xl font-black tabular-nums tracking-tight ${timerColor}`}
        >
          {formatCountdown(remainingMs)}
        </motion.div>
        {urgencyLevel === 'critical' && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-1 text-xs font-semibold text-red-500"
          >
            ⚠ Segera selesaikan sebelum habis!
          </motion.p>
        )}
      </div>

      {isCashPaymentMethod(paymentMethod) ? (
        <CashPaymentInstructions />
      ) : (
        <Button
          id={`countdown-pay-btn-${bookingId}`}
          disabled={isPaymentLoading || isExpired}
          onClick={() => initiatePayment(bookingId)}
          className="w-full h-10 gap-2 rounded-xl bg-[#111827] text-sm font-semibold text-white hover:bg-[#1f2937] transition-all disabled:opacity-60"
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

      {/* Payment feedback */}
      {paymentFeedback && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`mt-2 text-xs font-medium text-center ${
            paymentState === 'success'
              ? 'text-green-600'
              : paymentState === 'pending'
              ? 'text-blue-600'
              : 'text-[#6B7280]'
          }`}
        >
          {paymentFeedback}
        </motion.p>
      )}

      {/* Midtrans error */}
      {errorMessage && paymentState === 'error' && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2 text-xs font-medium text-red-600 text-center"
        >
          {errorMessage}
        </motion.p>
      )}
    </motion.div>
  );
}
