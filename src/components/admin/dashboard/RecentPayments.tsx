"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface PaymentItem {
  id: string;
  amount: number;
  payment_status: string;
  created_at: string;
  bookings?: {
    customer_name: string;
    packages?: { title: string };
  };
}

interface RecentPaymentsProps {
  payments?: PaymentItem[];
}

const statusStyles = {
  berhasil: 'bg-green-50 text-green-600',
  menunggu: 'bg-amber-50 text-amber-600',
  gagal: 'bg-red-50 text-red-600',
};

const statusLabels = {
  berhasil: 'Berhasil',
  menunggu: 'Menunggu',
  gagal: 'Gagal',
};

export default function RecentPayments({ payments = [] }: RecentPaymentsProps) {
  const formatIDR = (n: number) => `Rp ${new Intl.NumberFormat('id-ID').format(n)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="flex h-full flex-col rounded-[24px] border border-[#E5E7EB] bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-[#E5E7EB] p-6">
        <div>
          <h3 className="text-lg font-bold text-[#111827]">Pembayaran</h3>
          <p className="mt-1 text-sm text-[#6B7280]">Transaksi masuk terbaru.</p>
        </div>
        <button className="text-sm font-semibold text-[#D4AF37] hover:underline">
          Lihat Semua
        </button>
      </div>

      <div className="flex flex-col p-6 space-y-6">
        {payments.length === 0 ? (
          <p className="text-sm text-center text-gray-500 py-4">Belum ada pembayaran.</p>
        ) : (
          payments.map((payment) => {
            const customerName = payment.bookings?.customer_name || 'Tanpa Nama';
            const packageName = payment.bookings?.packages?.title || 'Paket Custom';
            // normalisasikan status midtrans
            const isSuccess = payment.payment_status === 'settlement' || payment.payment_status === 'capture' || payment.payment_status === 'Lunas';
            const isPending = payment.payment_status === 'pending' || payment.payment_status === 'Menunggu' || payment.payment_status === 'Belum Bayar';
            const statusKey = isSuccess ? 'berhasil' : isPending ? 'menunggu' : 'gagal';
            
            return (
              <div key={payment.id} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border border-[#E5E7EB]">
                    <AvatarFallback className="bg-[#111827] text-white">
                      {customerName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold text-[#111827]">{customerName}</p>
                    <p className="text-xs text-[#6B7280] mt-0.5">{packageName}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-sm font-bold ${isSuccess ? 'text-green-600' : 'text-[#111827]'}`}>
                    {isSuccess ? '+' : ''}{formatIDR(payment.amount)}
                  </span>
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${statusStyles[statusKey]}`}>
                    {statusLabels[statusKey]}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
