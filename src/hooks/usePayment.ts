"use client";

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useMidtransSnap } from './useMidtransSnap';
import type { SnapResult } from './useMidtransSnap';
import { isCashPaymentMethod } from '@/constants/payment';

export type PaymentState =
  | 'idle'
  | 'loading'
  | 'snap_open'
  | 'success'
  | 'pending'
  | 'error'
  | 'closed';

interface UsePaymentOptions {
  /** Dipanggil setelah status payment berubah (untuk refresh UI) */
  onStatusChange?: (status: PaymentState) => void;
  onReconciled?: () => void;
  paymentMethod?: string | null;
}

interface UsePaymentReturn {
  paymentState: PaymentState;
  errorMessage: string | null;
  initiatePayment: (bookingId: string, endpoint?: '/api/payment/create' | '/api/payment/settlement') => Promise<void>;
  resetPayment: () => void;
}

/**
 * Hook untuk mengelola alur pembayaran Midtrans Snap:
 * 1. POST ke /api/payment/create → dapatkan snapToken
 * 2. Buka Midtrans Snap popup
 * 3. Handle callback: onSuccess, onPending, onError, onClose
 *
 * PENTING: Callback browser BUKAN sumber kebenaran status pembayaran.
 * Status final selalu diperbarui melalui webhook /api/payment/notification.
 */
export function usePayment(options?: UsePaymentOptions): UsePaymentReturn {
  const [paymentState, setPaymentState] = useState<PaymentState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { pay } = useMidtransSnap();

  const updateState = (state: PaymentState) => {
    setPaymentState(state);
    options?.onStatusChange?.(state);
  };

  const initiatePayment = async (
    bookingId: string,
    endpoint: '/api/payment/create' | '/api/payment/settlement' = '/api/payment/create',
  ) => {
    if (isCashPaymentMethod(options?.paymentMethod)) return;

    updateState('loading');
    setErrorMessage(null);

    try {
      // Ambil session token untuk dikirim ke API (autentikasi server-side)
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setErrorMessage('Anda harus login terlebih dahulu.');
        updateState('error');
        return;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ bookingId }),
      });

      const data = await response.json();

      // Handle error dari API
      if (!response.ok) {
        const msg = data?.error || 'Gagal memulai pembayaran.';
        const detail = data?.detail || '';
        setErrorMessage(detail ? `${msg} ${detail}` : msg);
        updateState('error');
        return;
      }

      const { token } = data;

      if (!token) {
        setErrorMessage('Snap token tidak diterima dari server.');
        updateState('error');
        return;
      }

      // Buka Midtrans Snap popup
      updateState('snap_open');

      pay(token, {
        /**
         * onSuccess: Dipanggil Snap saat user menyelesaikan pembayaran.
         * CATATAN: Ini belum tentu berarti settlement — perlu tunggu webhook.
         * Cukup update UI ke 'success' sebagai feedback sementara.
         */
        onSuccess: async (result: SnapResult) => {
          console.info('[Payment] onSuccess (browser callback):', result);
          updateState('success');

          if (result?.order_id) {
            try {
              const { data: { session } } = await supabase.auth.getSession();
              if (session) {
                const response = await fetch('/api/payment/status', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${session.access_token}`,
                  },
                  body: JSON.stringify({ order_id: result.order_id }),
                });

                const statusData = await response.json().catch(() => ({}));
                console.info('[Payment] Reconciliation status after Snap success:', {
                  ok: response.ok,
                  status: statusData,
                });
                if (response.ok) options?.onReconciled?.();
              }
            } catch (err) {
              console.error('[Payment] Gagal melakukan reconciliation status Midtrans:', err);
            }
          }
        },

        /**
         * onPending: Pembayaran pending (transfer bank, dll.)
         */
        onPending: (result: SnapResult) => {
          console.info('[Payment] onPending (browser callback):', result);
          updateState('pending');
        },

        /**
         * onError: Terjadi error saat proses pembayaran
         */
        onError: (result: SnapResult) => {
          console.error('[Payment] onError (browser callback):', result);
          setErrorMessage(
            'Terjadi kesalahan saat pembayaran. Silakan coba lagi.'
          );
          updateState('error');
        },

        /**
         * onClose: User menutup popup Snap tanpa menyelesaikan pembayaran.
         * JANGAN anggap ini sebagai pembayaran berhasil atau gagal.
         */
        onClose: () => {
          console.info('[Payment] Snap popup ditutup oleh user.');
          updateState('closed');
          setErrorMessage(
            'Pembayaran belum selesai. Anda masih bisa melanjutkan kapan saja.'
          );
        },
      });
    } catch (err: unknown) {
      console.error('[Payment] Unexpected error:', err);
      setErrorMessage('Terjadi kesalahan. Silakan coba lagi.');
      updateState('error');
    }
  };

  const resetPayment = () => {
    setPaymentState('idle');
    setErrorMessage(null);
  };

  return {
    paymentState,
    errorMessage,
    initiatePayment,
    resetPayment,
  };
}
