"use client";

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Clock, MapPin, CalendarCheck, CreditCard, RefreshCw, FileText, CheckCircle2 } from 'lucide-react';

interface TermsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ServiceTermItem {
  id: string;
  name: string;
  duration: string;
  location: string;
  booking: string;
  payment: string;
  cancellation: string;
}

const SERVICE_TERMS: ServiceTermItem[] = [
  {
    id: 'wedding',
    name: '1. Wedding',
    duration: 'Wedding memiliki durasi pelayanan minimal setengah hari hingga seharian penuh sesuai paket/ketentuan layanan.',
    location: 'Venue pilihan Anda. Pengguna wajib memberikan detail dan alamat lokasi yang akurat saat reservasi.',
    booking: 'Jadwal hanya dapat diamankan sesuai status booking dan konfirmasi pada sistem Frame Studio.',
    payment: 'Ketentuan pembayaran mengikuti informasi yang ditampilkan pada saat proses booking.',
    cancellation: 'Perubahan atau pembatalan booking mengikuti ketentuan yang ditampilkan pada saat proses booking.',
  },
  {
    id: 'prewedding',
    name: '2. Prewedding',
    duration: '2–4 jam (mengikuti paket yang dipilih).',
    location: 'Studio & outdoor sesuai preferensi yang dipilih pengguna.',
    booking: 'Jadwal sesi diamankan setelah melakukan pemesanan melalui sistem Frame Studio.',
    payment: 'Ketentuan pembayaran mengikuti informasi yang ditampilkan pada saat proses booking.',
    cancellation: 'Perubahan atau pembatalan booking mengikuti ketentuan yang ditampilkan pada saat proses booking.',
  },
  {
    id: 'wisuda',
    name: '3. Wisuda',
    duration: '1–2 jam (mengikuti paket yang dipilih).',
    location: 'Studio & outdoor sesuai preferensi yang dipilih pengguna.',
    booking: 'Reservasi jadwal sesi pemotretan wisuda dilakukan melalui sistem booking Frame Studio.',
    payment: 'Ketentuan pembayaran mengikuti informasi yang ditampilkan pada saat proses booking.',
    cancellation: 'Perubahan atau pembatalan booking mengikuti ketentuan yang ditampilkan pada saat proses booking.',
  },
  {
    id: 'keluarga',
    name: '4. Keluarga',
    duration: '1–2 jam (mengikuti paket yang dipilih).',
    location: 'Studio & outdoor sesuai preferensi yang dipilih pengguna.',
    booking: 'Reservasi jadwal sesi foto keluarga dilakukan melalui sistem Frame Studio.',
    payment: 'Ketentuan pembayaran mengikuti informasi yang ditampilkan pada saat proses booking.',
    cancellation: 'Perubahan atau pembatalan booking mengikuti ketentuan yang ditampilkan pada saat proses booking.',
  },
  {
    id: 'personal-branding',
    name: '5. Personal Branding',
    duration: '1,5–3 jam (mengikuti paket yang dipilih).',
    location: 'Studio & outdoor sesuai konsep yang dipilih.',
    booking: 'Pemesanan sesi pemotretan personal branding dilakukan melalui formulir booking resmi Frame Studio.',
    payment: 'Ketentuan pembayaran mengikuti informasi yang ditampilkan pada saat proses booking.',
    cancellation: 'Perubahan atau pembatalan booking mengikuti ketentuan yang ditampilkan pada saat proses booking.',
  },
  {
    id: 'produk-umkm',
    name: '6. Produk & UMKM',
    duration: '2–4 jam (mengikuti paket yang dipilih).',
    location: 'Studio Frame Studio.',
    booking: 'Booking sesi foto produk dilakukan melalui sistem reservasi Frame Studio.',
    payment: 'Ketentuan pembayaran mengikuti informasi yang ditampilkan pada saat proses booking.',
    cancellation: 'Perubahan atau pembatalan booking mengikuti ketentuan yang ditampilkan pada saat proses booking.',
  },
  {
    id: 'korporat',
    name: '7. Korporat',
    duration: '2–6 jam (mengikuti paket yang dipilih).',
    location: 'Kantor atau studio sesuai kebutuhan pengguna/perusahaan.',
    booking: 'Reservasi jadwal pemotretan tim atau korporat dilakukan melalui sistem booking Frame Studio.',
    payment: 'Ketentuan pembayaran mengikuti informasi yang ditampilkan pada saat proses booking.',
    cancellation: 'Perubahan atau pembatalan booking mengikuti ketentuan yang ditampilkan pada saat proses booking.',
  },
  {
    id: 'event',
    name: '8. Event',
    duration: 'Sesuai durasi acara (mengikuti paket dan kebutuhan acara yang dipilih).',
    location: 'Lokasi acara. Pengguna wajib menyertakan detail tempat dan alamat acara dengan lengkap.',
    booking: 'Reservasi jadwal acara dilakukan melalui sistem Frame Studio sesuai tanggal pelaksanaan acara.',
    payment: 'Ketentuan pembayaran mengikuti informasi yang ditampilkan pada saat proses booking.',
    cancellation: 'Perubahan atau pembatalan booking mengikuti ketentuan yang ditampilkan pada saat proses booking.',
  },
];

export default function TermsDialog({ open, onOpenChange }: TermsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="!flex !flex-col w-[92vw] sm:!max-w-2xl md:!max-w-3xl h-[88vh] max-h-[560px] rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-7 shadow-2xl border border-[#E5E7EB] text-[#111827] outline-none overflow-hidden gap-0"
        showCloseButton={true}
      >
        {/* Header Modal */}
        <DialogHeader className="pb-3 border-b border-[#F3F4F6] shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F8F7] text-[#111827] border border-[#E5E7EB]">
              <FileText className="h-5 w-5 text-[#D4AF37]" />
            </div>
            <div>
              <DialogTitle className="text-lg sm:text-xl font-bold text-[#111827]">
                Syarat &amp; Ketentuan Frame Studio
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                Harap membaca ketentuan umum dan detail 8 jenis layanan sebelum mendaftar.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Konten Ketentuan (Scrollable dengan min-h-0) */}
        <div className="flex-1 min-h-0 overflow-y-auto my-3 pr-2 space-y-3.5 text-sm text-[#374151] leading-relaxed [scrollbar-width:thin] [scrollbar-color:#D4AF37_#F3F4F6]">
          {/* Ketentuan Umum (Ringkas & Efisien) */}
          <section className="bg-[#FAFAFA] rounded-2xl p-3.5 sm:p-4 border border-[#E5E7EB]/80 text-xs text-[#4B5563]">
            <h3 className="text-xs sm:text-sm font-bold text-[#111827] flex items-center gap-1.5 mb-2">
              <CheckCircle2 className="h-4 w-4 text-[#D4AF37]" />
              Ketentuan Umum Akun &amp; Registrasi
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[12px] leading-relaxed">
              <p>• Data profil (Nama, Email, WhatsApp) wajib valid untuk konfirmasi booking.</p>
              <p>• Akun berhak mereservasi sesi pemotretan dan mengakses galeri foto pribadi.</p>
              <p>• Pengguna wajib menjaga keamanan dan kerahasiaan kata sandi akun.</p>
              <p>• Frame Studio berhak memverifikasi akun jika ditemukan ketidaksesuaian data.</p>
            </div>
          </section>

          {/* Ketentuan Berdasarkan Jenis Pelayanan */}
          <section className="space-y-2.5">
            <div className="sticky top-0 bg-white/95 backdrop-blur-xs py-1.5 z-10 border-b border-[#F3F4F6]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
                Ketentuan Berdasarkan Jenis Pelayanan
              </h3>
            </div>

            <div className="space-y-3.5 pt-1">
              {SERVICE_TERMS.map((service) => (
                <div
                  key={service.id}
                  className="rounded-2xl border border-[#E5E7EB] bg-white p-4 transition-colors hover:border-[#D4AF37]/50"
                >
                  <h4 className="text-sm sm:text-base font-bold text-[#111827] mb-2.5 pb-2 border-b border-[#F3F4F6]">
                    {service.name}
                  </h4>
                  <div className="space-y-2 text-xs sm:text-[13px]">
                    <div className="flex items-start gap-2.5">
                      <Clock className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#111827]">Durasi: </span>
                        <span className="text-[#4B5563]">{service.duration}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#111827]">Lokasi: </span>
                        <span className="text-[#4B5563]">{service.location}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <CalendarCheck className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#111827]">Ketentuan Booking: </span>
                        <span className="text-[#4B5563]">{service.booking}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <CreditCard className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#111827]">Ketentuan Pembayaran: </span>
                        <span className="text-[#4B5563]">{service.payment}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <RefreshCw className="h-4 w-4 text-[#C9A227] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-[#111827]">Perubahan / Pembatalan: </span>
                        <span className="text-[#4B5563]">{service.cancellation}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer Modal */}
        <DialogFooter className="pt-3 border-t border-[#F3F4F6] shrink-0">
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto h-10 px-6 bg-[#111827] text-white hover:bg-[#1f2937] rounded-xl text-sm font-medium transition-colors"
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
