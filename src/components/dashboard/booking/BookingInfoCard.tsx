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
        <Row icon={CalendarDays}label="Tanggal Booking" value={booking.date} />
        {booking.time ? (
          <Row icon={Clock} label="Jam" value={`${booking.time} WIB`} />
        ) : booking.duration ? (
          <Row icon={Clock} label="Durasi" value={booking.duration} />
        ) : null}
        <Row icon={Users}       label="Jumlah Orang"    value={`${booking.people} Orang`} />
        {booking.notes && (
          <div className="sm:col-span-2">
            <Row icon={FileText} label="Catatan Pelanggan" value={booking.notes} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
