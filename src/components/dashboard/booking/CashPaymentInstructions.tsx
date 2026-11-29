"use client";

import { MapPin, ExternalLink } from 'lucide-react';
import { DP_PERCENTAGE } from '@/constants/payment';

const STUDIO_MAPS_URL = 'https://www.google.com/maps/dir//SMK+Negeri+4+Kota+Malang,+Jl.+Tanimbar+No.22,+Kasin,+Kec.+Klojen,+Kota+Malang,+Jawa+Timur+65117/@-7.9512781,112.6317837,15z/data=!3m1!4b1!4m8!4m7!1m0!1m5!1m1!1s0x2dd6281b75ea5485:0x90fd5c6fcedf6acf!2m2!1d112.6273107!2d-7.9898343?entry=ttu';

export default function CashPaymentInstructions() {
  return (
    <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-4 text-sm text-amber-900">
      <p className="font-bold">Pembayaran Cash</p>
      <p className="mt-2 leading-relaxed">
        Anda memilih pembayaran secara tunai.<br />
        DP sebesar {DP_PERCENTAGE}% dari total harga wajib dibayarkan sebelum sesi foto.
      </p>
      <p className="mt-3 leading-relaxed">
        Untuk pembayaran Cash, silakan datang ke Frame Studio untuk melakukan pembayaran DP secara tunai. Setelah pembayaran diterima, admin akan melakukan konfirmasi pembayaran.
      </p>
      <div className="mt-4 border-t border-amber-200/80 pt-4">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#C4A55A]" />
          <div>
            <p className="font-bold text-[#111827]">Lokasi Frame Studio</p>
            <p className="mt-1 leading-relaxed">
              Jl. Tanimbar No. 22, Kasin, Kec. Klojen,<br />
              Kota Malang, Jawa Timur 65117
            </p>
            <a
              href={STUDIO_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1f2937]"
            >
              Lihat Lokasi Studio
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
      <p className="mt-4 border-t border-amber-200 pt-3 text-xs font-semibold leading-relaxed text-amber-700">
        Sisa pembayaran {100 - DP_PERCENTAGE}% dapat dilunasi sesuai ketentuan pelunasan dan akan dikonfirmasi oleh admin.
      </p>
      <p className="mt-2 text-xs font-semibold leading-relaxed text-amber-700">
        Booking akan ditahan maksimal 24 jam. Jika DP belum dibayarkan dan dikonfirmasi dalam batas waktu tersebut, booking dapat kedaluwarsa.
      </p>
    </div>
  );
}
