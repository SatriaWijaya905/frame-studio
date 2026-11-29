"use client";

import React from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Clock,
  Users,
  FileText,
  Camera,
  Layers,
} from 'lucide-react';
import type { Booking } from '@/utils/bookingMapper';

interface Props { booking: Booking }

const Row = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | number | null | undefined }) => (
  <div className="flex items-start gap-3.5">
    <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[#F8F7F4] border border-[#E5E7EB]/80">
      <Icon className="h-4 w-4 text-[#C4A55A]" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-[#111827] leading-snug break-words">{value ?? '-'}</p>
    </div>
  </div>
);

export default function BookingInfoCard({ booking }: Props) {
  const hasLocationDetails = Boolean(booking.locationName || booking.locationAddress || booking.locationNote);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.05 }}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
    >
      <h2 className="mb-6 text-base font-bold text-[#111827]">Informasi Booking</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Row icon={User}        label="Nama Pelanggan"  value={booking.customerName} />
        <Row icon={Mail}        label="Email"           value={booking.email} />
        <Row icon={Phone}       label="Nomor WhatsApp"  value={booking.whatsapp} />
        {/* Layanan — hanya tampil jika data tersedia (booking baru) */}
        {booking.serviceType && (
          <Row icon={Camera}    label="Layanan"         value={booking.serviceType} />
        )}
        <Row icon={Layers}      label="Paket"           value={booking.package} />
        <Row icon={MapPin}      label="Lokasi"          value={booking.locationType || booking.branch} />
        {hasLocationDetails && booking.locationName && booking.locationName !== booking.locationType && (
          <Row icon={MapPin} label="Nama Lokasi" value={booking.locationName} />
        )}
        {booking.locationAddress && (
          <Row icon={MapPin} label="Alamat" value={booking.locationAddress} />
        )}
        {booking.locationNote && (
          <Row icon={FileText} label="Catatan" value={booking.locationNote} />
        )}
        {booking.locationType === 'Outdoor' && booking.scheduleStatus && (
          <Row
            icon={CalendarDays}
            label="Status Persetujuan Jadwal"
            value={
              booking.scheduleStatus === 'approved' ? 'Disetujui'
                : booking.scheduleStatus === 'rejected' ? 'Ditolak'
                  : 'Menunggu Konfirmasi Admin'
            }
          />
        )}
        {booking.locationType === 'Outdoor' && booking.scheduleStatus && booking.scheduleNote && (
          <Row icon={FileText} label="Catatan Admin" value={booking.scheduleNote} />
        )}
        <Row icon={CalendarDays}label="Tanggal Booking" value={booking.date} />
        {booking.time ? (
          <Row icon={Clock} label="Jam" value={`${booking.time} WIB`} />
        ) : booking.duration ? (
          <Row icon={Clock} label="Durasi" value={booking.duration} />
        ) : null}
        <Row icon={Users}       label={booking.peopleLabel} value={`${booking.people} ${booking.peopleLabel}`} />
        {booking.bookingDetails?.additionalSubjectCount !== undefined && (
          <div className="sm:col-span-2 rounded-xl border border-[#E5E7EB] bg-[#FAFAF9] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Rincian biaya orang tambahan
            </p>
            <p className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-[#4B5563]">
              <span>
                {booking.bookingDetails.additionalSubjectCount} {booking.bookingDetails.subjectLabel.toLowerCase()} tambahan
                {' '}× Rp {booking.bookingDetails.additionalSubjectUnitPrice?.toLocaleString("id-ID")} per orang
              </span>
              <span className="font-semibold text-[#111827]">
                Rp {booking.bookingDetails.additionalSubjectSubtotal?.toLocaleString("id-ID")}
              </span>
            </p>
          </div>
        )}
        {booking.bookingDetails?.subjectPricingStatus === 'admin_confirmation' && (
          <div className="sm:col-span-2 rounded-xl border border-amber-200 bg-amber-50 p-4" role="status">
            <p className="text-sm font-bold text-amber-900">Menunggu Konfirmasi Harga</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900">
              Jumlah yang diminta: {booking.bookingDetails.subjectCount} {booking.bookingDetails.subjectLabel.toLowerCase()}.
              {' '}{booking.bookingDetails.subjectPricingNote ?? 'Admin akan menghubungi Anda untuk mengonfirmasi total biaya.'}
              {' '}Jumlah yang diminta belum berarti gratis; DP 50% dan sisa pembayaran dihitung setelah harga final disetujui.
            </p>
          </div>
        )}
        {booking.bookingDetails?.package.features.length ? (
          <div className="sm:col-span-2 rounded-xl border border-[#E5E7EB] bg-[#FAFAF9] p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Fasilitas paket saat booking
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-[#4B5563]">
              {booking.bookingDetails.package.features.map((feature, index) => (
                <li key={`booking-feature-${index}`}>{feature}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {booking.bookingDetails?.addons.some((addon) => addon.id !== "additional_person") ? (
          <div className="sm:col-span-2 rounded-xl border border-[#E5E7EB] bg-[#FAFAF9] p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
              Add-on dan rincian biaya
            </p>
            <ul className="space-y-1.5 text-sm text-[#4B5563]">
              {booking.bookingDetails.addons.filter((addon) => addon.id !== "additional_person").map((addon) => (
                <li key={addon.id} className="flex flex-wrap justify-between gap-2">
                  <span>{addon.label} × {addon.quantity} ({addon.unitLabel})</span>
                  <span className="font-semibold text-[#111827]">
                    Rp {addon.subtotal.toLocaleString("id-ID")}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-[#E5E7EB] pt-3 text-sm">
              <p className="flex justify-between gap-2">
                <span>Subtotal paket</span>
                <span>Rp {booking.bookingDetails.packageSubtotal.toLocaleString("id-ID")}</span>
              </p>
              <p className="mt-1 flex justify-between gap-2">
                <span>Subtotal add-on</span>
                <span>Rp {booking.bookingDetails.addonSubtotal.toLocaleString("id-ID")}</span>
              </p>
            </div>
          </div>
        ) : null}
        {booking.notes && (
          <div className="sm:col-span-2">
            <Row icon={FileText} label="Catatan Pelanggan" value={booking.notes} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
