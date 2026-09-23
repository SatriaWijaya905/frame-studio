# TODO - Integrasi Halaman Booking dengan Supabase

## Tugas
1. [x] Analisis project & mapping field tabel `packages` ke UI
2. [x] Buat `src/types/package.ts` - tipe `Package` & `PackageOption` (UI shape)
3. [x] Buat `src/services/packageService.ts` - service pengambilan data packages dari Supabase
4. [x] Update `src/app/booking/page.tsx` - hapus `PACKAGES` dummy, pakai data Supabase
5. [x] Verifikasi TypeScript build bersih untuk file yang diubah
   - Tidak ada error pada file yang diubah (booking/page.tsx, services/packageService.ts, types/package.ts).
   - Error yang tersisa adalah PRE-EXISTING di file lain (customer, admin dashboard) — di luar cakupan tugas.
6. [x] Hilangkan hardcoded badge & features di halaman Booking
   - `features` diambil langsung dari kolom JSONB `features` (tanpa array hardcoded, tanpa teks buatan).
   - `badge` diambil langsung dari kolom `badge` (tampil jika terisi, hilang jika NULL/kosong).
