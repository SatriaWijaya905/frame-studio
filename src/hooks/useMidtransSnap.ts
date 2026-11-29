"use client";

import { useEffect, useState } from 'react';

// Extend Window interface untuk Midtrans Snap
declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        options: {
          onSuccess?: (result: SnapResult) => void;
          onPending?: (result: SnapResult) => void;
          onError?: (result: SnapResult) => void;
          onClose?: () => void;
        }
      ) => void;
      hide: () => void;
    };
  }
}

export interface SnapResult {
  order_id: string;
  transaction_status: string;
  payment_type?: string;
  transaction_id?: string;
  fraud_status?: string;
  [key: string]: unknown;
}

interface UseMidtransSnapReturn {
  isLoaded: boolean;
  pay: (
    snapToken: string,
    options: {
      onSuccess?: (result: SnapResult) => void;
      onPending?: (result: SnapResult) => void;
      onError?: (result: SnapResult) => void;
      onClose?: () => void;
    }
  ) => void;
}

/**
 * Hook untuk memuat Midtrans Snap.js dan menyediakan fungsi pay().
 * Script hanya dimuat sekali dan di-cache.
 * TIDAK menggunakan Server Key — hanya Client Key (NEXT_PUBLIC).
 */
export function useMidtransSnap(): UseMidtransSnapReturn {
  const [isLoaded, setIsLoaded] = useState(false);
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '';

  useEffect(() => {
    // Jika client key belum ada, jangan load script
    if (!clientKey) {
      console.warn('[Snap] NEXT_PUBLIC_MIDTRANS_CLIENT_KEY belum dikonfigurasi.');
      return;
    }

    // Jika script sudah ada di DOM, skip
    const existingScript = document.getElementById('midtrans-snap-script');
    if (existingScript) {
      window.setTimeout(() => setIsLoaded(Boolean(window.snap)), 0);
      return;
    }

    const script = document.createElement('script');
    script.id = 'midtrans-snap-script';
    script.type = 'text/javascript';

    // Sandbox URL untuk development, ganti ke production saat siap live
    // Production: https://app.midtrans.com/snap/snap.js
    // Sandbox:    https://app.sandbox.midtrans.com/snap/snap.js
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);

    script.onload = () => {
      setIsLoaded(true);
    };

    script.onerror = () => {
      console.error('[Snap] Gagal memuat Midtrans Snap.js script.');
    };

    document.head.appendChild(script);

    return () => {
      // Biarkan script tetap di DOM untuk reuse (tidak di-cleanup)
    };
  }, [clientKey]);

  const pay: UseMidtransSnapReturn['pay'] = (snapToken, options) => {
    if (!clientKey) {
      console.error('[Snap] Client key tidak tersedia.');
      options.onError?.({
        order_id: '',
        transaction_status: 'error',
      });
      return;
    }

    if (!window.snap) {
      console.error('[Snap] window.snap belum tersedia. Script belum dimuat?');
      options.onError?.({
        order_id: '',
        transaction_status: 'error',
      });
      return;
    }

    window.snap.pay(snapToken, options);
  };

  return {
    isLoaded,
    pay,
  };
}
