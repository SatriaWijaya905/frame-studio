"use client";

import { Camera, MapPin, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { LocationWithTerms } from '@/utils/bookingLocationSelection';

const LOCATION_TERMS: Record<LocationWithTerms, { title: string; items: string[] }> = {
  Studio: {
    title: 'Ketentuan Pemotretan di Studio',
    items: [
      'Pemotretan dilakukan langsung di studio Frame Studio.',
      'Pelanggan wajib hadir sesuai tanggal dan waktu yang telah dipilih.',
      'Jadwal pemotretan mengikuti jam operasional dan ketersediaan studio.',
      'Pelanggan disarankan datang 10–15 menit sebelum sesi dimulai.',
      'Perubahan jadwal harus dikomunikasikan dan mengikuti konfirmasi admin.',
    ],
  },
  Outdoor: {
    title: 'Ketentuan Pemotretan Outdoor',
    items: [
      'Pemotretan dilakukan di lokasi luar studio sesuai kesepakatan antara pelanggan dan pihak Frame Studio.',
      'Pelanggan wajib memberikan alamat atau titik lokasi pemotretan secara lengkap dan benar.',
      'Lokasi dan jadwal harus diperiksa serta mendapatkan persetujuan admin terlebih dahulu.',
      'Booking Outdoor berstatus menunggu persetujuan sampai admin menyetujui jadwal.',
      'Batas pembayaran 24 jam mulai berjalan setelah jadwal Outdoor disetujui oleh admin.',
      'Ketentuan biaya transportasi, tiket masuk, dan izin lokasi akan dikonfirmasi oleh admin sebelum booking disetujui.',
    ],
  },
};

interface LocationTermsModalProps {
  location: LocationWithTerms | null;
  onAccept: () => void;
  onCancel: () => void;
}

export default function LocationTermsModal({
  location,
  onAccept,
  onCancel,
}: LocationTermsModalProps) {
  const terms = location ? LOCATION_TERMS[location] : null;

  return (
    <Dialog
      open={Boolean(location)}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      {location && terms && (
        <DialogContent
          showCloseButton={false}
          className="grid max-h-[min(90vh,680px)] w-[calc(100%-2rem)] max-w-[520px] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-[22px] border border-[#E9E5DA] bg-white p-0 text-sm shadow-2xl duration-200 sm:max-w-[520px]"
        >
          <header className="flex items-start gap-4 border-b border-[#EEECE6] px-5 py-5 sm:px-7">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C9A227]/10 text-[#A88412]">
              {location === 'Studio' ? <Camera size={21} /> : <MapPin size={21} />}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A88412]">
                Ketentuan Lokasi
              </p>
              <DialogTitle
                id="location-terms-title"
                className="text-lg font-bold leading-snug text-[#111827] sm:text-xl"
              >
                {terms.title}
              </DialogTitle>
            </div>
            <button
              type="button"
              aria-label="Tutup ketentuan lokasi"
              onClick={onCancel}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
            >
              <X size={19} />
            </button>
          </header>

          <ol className="min-h-0 space-y-3 overflow-y-auto px-5 py-5 sm:px-7">
            {terms.items.map((item, index) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-[#4B5563]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C9A227]/10 text-xs font-bold text-[#9A7B1B]">
                  {index + 1}
                </span>
                <span className="pt-0.5">{item}</span>
              </li>
            ))}
          </ol>

          <footer className="flex flex-col-reverse gap-2 border-t border-[#EEECE6] bg-[#FCFBF8] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
            <button
              type="button"
              onClick={onCancel}
              className="h-11 rounded-xl border border-[#D1D5DB] bg-white px-5 text-sm font-semibold text-[#4B5563] transition-colors hover:bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#C9A227]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onAccept}
              className="h-11 rounded-xl bg-[#111827] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#263244] focus:outline-none focus:ring-2 focus:ring-[#C9A227] focus:ring-offset-2"
            >
              Saya Mengerti, Lanjutkan
            </button>
          </footer>
        </DialogContent>
      )}
    </Dialog>
  );
}
