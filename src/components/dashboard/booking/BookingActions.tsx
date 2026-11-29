"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Download, X, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { isCashPaymentMethod } from '@/constants/payment';
import { calculateVerifiedPaymentTotals } from '@/utils/paymentTransactions';
import type { Booking } from '@/utils/bookingMapper';

interface Props {
  booking: Booking;
  onRefresh?: () => void;
}

export default function BookingActions({ booking, onRefresh }: Props) {
  const waMessage = encodeURIComponent(
    `Halo Frame Studio, saya ingin bertanya mengenai booking ID ${booking.id} (${booking.package}).`
  );
  const waLink = `https://wa.me/6289505591122?text=${waMessage}`;

  // ── Cancel dialog state ──────────────────────────────────────────────────────
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isDownloadingInvoice, setIsDownloadingInvoice] = useState(false);

  // Cek status booking (case-insensitive) apakah masih bisa dibatalkan
  const statusLower = (booking.status ?? '').toString().toLowerCase().trim();
  const canCancel =
    statusLower !== 'dibatalkan' &&
    statusLower !== 'selesai' &&
    statusLower !== 'ditolak' &&
    statusLower !== 'expired' &&
    (statusLower === 'menunggu' || statusLower === 'dikonfirmasi');

  // ── Buka dialog konfirmasi ───────────────────────────────────────────────────
  const handleOpenCancelDialog = () => {
    console.log('[BookingActions] Tombol Batalkan diklik. Status:', booking.status);
    setCancelError(null);
    setShowCancelDialog(true);
  };

  // ── Tutup dialog konfirmasi ──────────────────────────────────────────────────
  const handleCloseCancelDialog = () => {
    if (isCancelling) return;
    setShowCancelDialog(false);
    setCancelError(null);
  };

  // ── Eksekusi pembatalan ke Supabase ─────────────────────────────────────────
  const handleConfirmCancel = async () => {
    console.log('[BookingActions] Konfirmasi pembatalan untuk booking:', booking.id);
    setIsCancelling(true);
    setCancelError(null);

    try {
      // Validasi session user yang sedang login
      const { data: sessionData, error: authError } = await supabase.auth.getUser();
      const user = sessionData?.user;

      if (authError || !user) {
        console.error('[BookingActions] Auth error:', authError);
        setCancelError('Anda harus login untuk membatalkan booking.');
        return;
      }

      console.log('[BookingActions] Update booking_status → Dibatalkan untuk id:', booking.id, 'user:', user.id);

      // Update di Supabase — filter user_id untuk keamanan
      const { error: updateError } = await supabase
        .from('bookings')
        .update({
          booking_status: 'Dibatalkan',
          updated_at: new Date().toISOString(),
        })
        .eq('id', booking.id)
        .eq('user_id', user.id);

      if (updateError) {
        console.error('[BookingActions] Supabase error:', updateError);
        setCancelError('Gagal membatalkan booking. Silakan coba lagi.');
        return;
      }

      console.log('[BookingActions] Booking berhasil dibatalkan.');
      setShowCancelDialog(false);

      // Minta parent untuk re-fetch data terbaru
      onRefresh?.();
    } catch (err) {
      console.error('[BookingActions] Unexpected error:', err);
      setCancelError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleDownloadInvoice = async () => {
    setIsDownloadingInvoice(true);

    try {
      const { jsPDF } = await import('jspdf');
      const document = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageWidth = document.internal.pageSize.getWidth();
      const margin = 20;
      const contentWidth = pageWidth - margin * 2;
      const gold = '#C4A55A';
      const navy = '#111827';
      const muted = '#6B7280';
      const amount = (value: number) => `Rp ${Math.max(0, value || 0).toLocaleString('id-ID')}`;
      const paymentStatus = booking.paymentStatus || '-';
      const paymentTotals = calculateVerifiedPaymentTotals(
        booking.priceRaw,
        booking.paymentTransactions.map((payment) => ({
          amount: payment.amount,
          payment_code: payment.paymentCode,
          payment_status: payment.paymentStatus,
          paid_at: payment.paidAt,
        })),
      );
      const dpPaidAmount = isCashPaymentMethod(booking.paymentMethod)
        ? booking.dpRaw
        : paymentTotals.dpPaid;
      const settlementPaidAmount = isCashPaymentMethod(booking.paymentMethod)
        ? 0
        : paymentTotals.settlementPaid;
      const remainingAmount = paymentStatus === 'Lunas'
        ? 0
        : isCashPaymentMethod(booking.paymentMethod)
          ? booking.remainingRaw
          : paymentTotals.remaining;
      const paymentMethod = isCashPaymentMethod(booking.paymentMethod)
        ? 'Cash'
        : 'Pembayaran Online';
      const invoiceDate = new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
      const safeBookingCode = String(booking.bookingCode || booking.id).replace(/[^a-zA-Z0-9-_]/g, '-');

      const drawLabelValue = (label: string, value: string, x: number, y: number, width: number) => {
        document.setFont('helvetica', 'normal');
        document.setFontSize(8.5);
        document.setTextColor(muted);
        document.text(label.toUpperCase(), x, y);
        document.setFont('helvetica', 'normal');
        document.setFontSize(10);
        document.setTextColor(navy);
        const lines = document.splitTextToSize(value || '-', width);
        document.text(lines, x, y + 5);
        return y + 5 + lines.length * 4.5;
      };

      document.setFillColor(navy);
      document.rect(0, 0, pageWidth, 8, 'F');
      document.setFont('helvetica', 'bold');
      document.setFontSize(22);
      document.setTextColor(navy);
      document.text('FRAME STUDIO', margin, 25);
      document.setFont('helvetica', 'normal');
      document.setFontSize(9);
      document.setTextColor(muted);
      document.text('INVOICE BOOKING', margin, 31);
      document.setDrawColor(gold);
      document.setLineWidth(1.2);
      document.line(margin, 36, pageWidth - margin, 36);

      document.setFont('helvetica', 'bold');
      document.setFontSize(11);
      document.setTextColor(navy);
      document.text(`Invoice #${booking.bookingCode || booking.id}`, pageWidth - margin, 25, { align: 'right' });
      document.setFont('helvetica', 'normal');
      document.setFontSize(9);
      document.setTextColor(muted);
      document.text(`Tanggal invoice: ${invoiceDate}`, pageWidth - margin, 31, { align: 'right' });

      let y = 51;
      document.setFont('helvetica', 'bold');
      document.setFontSize(10);
      document.setTextColor(navy);
      document.text('DITAGI KEPADA', margin, y);
      y += 8;
      y = drawLabelValue('Nama pelanggan', booking.customerName, margin, y, 78);
      y = drawLabelValue('Email', booking.email, margin, y + 3, 78);
      drawLabelValue('Nomor WhatsApp', booking.whatsapp, margin, y + 3, 78);

      let rightY = 59;
      rightY = drawLabelValue('Kode booking', booking.bookingCode || booking.id, pageWidth / 2 + 4, rightY, 78);
      rightY = drawLabelValue('Layanan', booking.serviceType || '-', pageWidth / 2 + 4, rightY + 3, 78);
      drawLabelValue('Paket', booking.package, pageWidth / 2 + 4, rightY + 3, 78);

      y = 105;
      document.setFont('helvetica', 'bold');
      document.setFontSize(10);
      document.setTextColor(navy);
      document.text('DETAIL BOOKING', margin, y);
      document.setDrawColor('#E5E7EB');
      document.setLineWidth(0.3);
      document.line(margin, y + 4, pageWidth - margin, y + 4);
      y += 14;
      const bookingRows = [
        ['Tanggal booking', booking.date || '-'],
        ['Jam booking', booking.time || 'Tidak ditentukan'],
        ['Lokasi booking', booking.locationName || booking.locationType || '-'],
      ];
      bookingRows.forEach(([label, value]) => {
        document.setFont('helvetica', 'normal');
        document.setFontSize(9.5);
        document.setTextColor(muted);
        document.text(label, margin, y);
        document.setTextColor(navy);
        document.text(value, pageWidth - margin, y, { align: 'right' });
        y += 8;
      });

      y += 5;
      document.setFont('helvetica', 'bold');
      document.setFontSize(10);
      document.setTextColor(navy);
      document.text('RINGKASAN PEMBAYARAN', margin, y);
      document.line(margin, y + 4, pageWidth - margin, y + 4);
      y += 14;
      const paymentRows = [
        ['Total harga', amount(booking.priceRaw)],
        [`DP terbayar (${booking.dpPercentage ?? 50}%)`, amount(dpPaidAmount)],
        ['Pelunasan terbayar', amount(settlementPaidAmount)],
        ['Sisa pembayaran', amount(remainingAmount)],
      ];
      paymentRows.forEach(([label, value], index) => {
        document.setFont('helvetica', index === 2 ? 'bold' : 'normal');
        document.setFontSize(index === 2 ? 10.5 : 9.5);
        document.setTextColor(index === 2 ? navy : muted);
        document.text(label, margin, y);
        document.setTextColor(navy);
        document.text(value, pageWidth - margin, y, { align: 'right' });
        y += 8;
      });

      y += 4;
      document.setFillColor('#F8F7F4');
      document.roundedRect(margin, y, contentWidth, 25, 2, 2, 'F');
      document.setFont('helvetica', 'normal');
      document.setFontSize(8.5);
      document.setTextColor(muted);
      document.text('METODE PEMBAYARAN', margin + 6, y + 8);
      document.text('STATUS PEMBAYARAN', margin + 6, y + 17);
      document.setFont('helvetica', 'bold');
      document.setFontSize(10);
      document.setTextColor(navy);
      document.text(paymentMethod, margin + 53, y + 8);
      document.text(paymentStatus, margin + 53, y + 17);

      document.setFont('helvetica', 'normal');
      document.setFontSize(9);
      document.setTextColor(muted);
      document.text('STATUS BOOKING', margin, y + 40);
      document.setFont('helvetica', 'bold');
      document.setTextColor(navy);
      document.text(booking.status || '-', margin, y + 47);
      document.setDrawColor(gold);
      document.setLineWidth(0.8);
      document.line(margin, 276, pageWidth - margin, 276);
      document.setFont('helvetica', 'normal');
      document.setFontSize(8.5);
      document.setTextColor(muted);
      document.text('Terima kasih telah mempercayakan momen Anda kepada Frame Studio.', margin, 285);
      document.text('Dokumen ini dibuat secara otomatis berdasarkan data booking.', margin, 291);

      document.save(`Invoice-${safeBookingCode}.pdf`);
    } catch (error) {
      console.error('[BookingActions] Gagal membuat invoice:', error);
    } finally {
      setIsDownloadingInvoice(false);
    }
  };

  return (
    <>
      {/* ── Card Tindakan ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25 }}
        className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
      >
        <h2 className="mb-5 text-base font-bold text-[#111827]">Tindakan</h2>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">

          {/* Hubungi Admin */}
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[160px]"
          >
            <button
              type="button"
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-[#111827] px-4 text-sm font-semibold text-white transition-all hover:bg-[#1f2937] shadow-sm hover:shadow cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              Hubungi Admin
            </button>
          </a>

          {booking.bookingDetails?.subjectPricingStatus === 'admin_confirmation' ? (
            <p className="flex-1 min-w-[160px] self-center text-center text-xs text-amber-800" role="status">
              Invoice tersedia setelah harga final dikonfirmasi.
            </p>
          ) : (
            <button
              type="button"
              onClick={handleDownloadInvoice}
              disabled={isDownloadingInvoice}
              className="flex-1 min-w-[160px] h-11 flex items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] px-4 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB] hover:border-[#D1D5DB] transition-all bg-white cursor-pointer"
            >
              {isDownloadingInvoice ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {isDownloadingInvoice ? 'Membuat Invoice...' : 'Download Invoice'}
            </button>
          )}

          {/* Batalkan Booking — tampil jika booking masih aktif */}
          {canCancel && (
            <button
              type="button"
              onClick={handleOpenCancelDialog}
              className="flex-1 min-w-[160px] h-11 flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 bg-white cursor-pointer"
            >
              <X className="h-4 w-4" />
              Batalkan Booking
            </button>
          )}
        </div>
      </motion.div>

      {/* ── Modal Dialog Konfirmasi Pembatalan ── */}
      {showCancelDialog && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {/* Overlay gelap — klik untuk tutup */}
          <div
            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
            onClick={handleCloseCancelDialog}
          />

          {/* Panel modal */}
          <div
            style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '440px', margin: '0 16px' }}
            className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex flex-col items-center gap-4 text-center">

              {/* Ikon */}
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                <X className="h-7 w-7 text-red-500" />
              </div>

              {/* Teks */}
              <div>
                <h3 className="text-lg font-bold text-[#111827]">Batalkan Booking</h3>
                <p className="mt-2 text-sm text-[#6B7280]">
                  Apakah Anda yakin ingin membatalkan booking ini?
                </p>
                <p className="mt-1 text-sm font-semibold text-[#111827]">
                  {booking.bookingCode} — {booking.package}
                </p>
                {booking.paymentStatus === 'Lunas' && (
                  <p className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    Catatan: Pembayaran yang sudah Lunas tidak akan direfund otomatis. Hubungi admin untuk proses refund.
                  </p>
                )}
              </div>

              {/* Pesan error jika ada */}
              {cancelError && (
                <div className="w-full flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 text-left">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{cancelError}</span>
                </div>
              )}

              {/* Tombol aksi */}
              <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={handleCloseCancelDialog}
                  className="flex-1 h-11 rounded-xl border border-[#E5E7EB] px-4 text-sm font-semibold text-[#6B7280] hover:bg-[#FAFAFA] bg-white disabled:opacity-50 cursor-pointer"
                >
                  Tidak
                </button>
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={handleConfirmCancel}
                  className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  {isCancelling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Membatalkan...
                    </>
                  ) : (
                    'Ya, Batalkan'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
