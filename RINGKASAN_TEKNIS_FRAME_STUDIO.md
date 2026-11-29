# Ringkasan Teknis Website Frame Studio

**Konteks pemeriksaan:** snapshot source code dan migration lokal yang tersedia pada 26 November 2026.
**Tujuan dokumen:** bahan teknis untuk penyusunan BAB II, BAB III, dan BAB IV laporan PjBL tingkat SMK.
**Batas pemeriksaan:** tidak membuka `.env`, tidak mengakses database Supabase atau Midtrans, dan tidak menjalankan SQL/migration. Keterangan di bawah menjelaskan kode yang tersedia, bukan bukti bahwa seluruh alur telah berjalan pada server produksi.

## 1. Identitas dan Gambaran Proyek

Nama proyek yang digunakan pada antarmuka dan source code adalah **Frame Studio**, sebuah website untuk studio fotografi. Halaman publik memperkenalkan layanan fotografi dan menampilkan portofolio, sedangkan area setelah login menyediakan pemesanan sesi, status booking, informasi pembayaran, dan galeri pelanggan. Area admin menyediakan alat operasional untuk menangani booking, jadwal, galeri, user, paket, pengaturan, dan laporan.

### Tujuan dan masalah yang ditangani

Alur yang terlihat di aplikasi berusaha memindahkan sebagian proses layanan yang biasanya memerlukan komunikasi berulang menjadi proses digital yang lebih terstruktur. Customer dapat menemukan jenis layanan dan informasi paket, mengirim booking beserta jadwal/lokasi, melihat status, dan membuka hasil foto pada akun. Bagi pengelola, data booking, status jadwal, pembayaran, pesan kontak, paket, dan pendapatan tersedia melalui panel administrasi.

Dengan demikian, masalah yang dituju—sebagaimana disimpulkan dari fungsi website—adalah informasi layanan dan harga yang perlu ditanyakan satu per satu, pencatatan reservasi/jadwal yang perlu dikelola, serta kebutuhan pelanggan untuk memantau booking dan mengakses foto. Source code tidak memuat analisis kebutuhan formal atau bukti pengukuran bahwa masalah tersebut telah terselesaikan di lingkungan penggunaan sebenarnya.

### Target pengguna dan fungsi utama

- **Pengunjung umum/calon pelanggan:** melihat informasi studio, layanan, paket, galeri publik, artikel, dan kontak.
- **Customer terdaftar:** membuat booking, memilih lokasi dan waktu, memilih metode pembayaran, melihat riwayat/status, mengunduh invoice, mengelola foto favorit, dan mengakses galeri pribadi.
- **Admin Transaksi:** melihat dan memproses booking, meninjau jadwal Outdoor, mengelola galeri, pesan masuk, jadwal, laporan, dan pengaturan.
- **Super Admin:** memiliki area administrasi yang lebih luas, termasuk menu pengelolaan pelanggan dan paket serta dashboard super admin.

Fungsi inti yang terimplementasi di source code adalah katalog layanan/paket, booking online dengan validasi, autentikasi dan pembagian role, pembayaran DP melalui alur Midtrans sandbox serta instruksi Cash, dashboard customer/admin, pengelolaan galeri privat, dan laporan transaksi.

## 2. Teknologi

| Teknologi | Peran yang terlihat pada proyek |
|---|---|
| Next.js 16 (App Router) | Framework aplikasi web. Folder `src/app` berisi halaman, route handler API, layout, dan callback autentikasi. |
| React 19 | Membentuk antarmuka berbasis komponen dan state di halaman interaktif. |
| TypeScript 5 | Bahasa utama source code aplikasi (`.ts`/`.tsx`) dan tipe data untuk booking, paket, galeri, dan pembayaran. |
| JavaScript / Node.js | Dipakai pada script `.mjs` dan test lokal. Route handler berjalan pada runtime Next.js; tidak ditemukan server Express terpisah. |
| Tailwind CSS 4 | Utility CSS untuk layout, warna, jarak, breakpoint responsif, dan komponen UI. |
| Supabase | Backend-as-a-Service yang dipakai melalui `@supabase/supabase-js` dan `@supabase/ssr`: autentikasi, akses PostgreSQL, Storage galeri, dan RPC/function database. |
| PostgreSQL / SQL | Database relasional yang ditargetkan melalui Supabase. Migration lokal menambahkan tabel, kolom, constraint, policy RLS, trigger, dan fungsi SQL. Tidak ada database lokal yang diperiksa atau dijalankan dalam tugas ini. |
| Next.js Route Handlers | Backend/API internal pada `src/app/api`. Melakukan validasi booking, pemeriksaan jadwal/kapasitas, membuat pembayaran, menerima notifikasi, dan geocoding. |
| Midtrans Snap (`midtrans-client`) | Integrasi pembayaran online. Kode server membuat Snap token; browser memuat Snap.js. URL status dan konfigurasi pada kode menunjukkan **sandbox**, bukan bukti transaksi produksi. |
| Framer Motion | Animasi transisi dan elemen yang muncul saat masuk viewport pada halaman dan komponen. |
| `lucide-react`, `@phosphor-icons/react`, `react-icons` | Ikon antarmuka. Source yang diperiksa memperlihatkan penggunaan Lucide dan React Icons. |
| `jspdf` | Membuat dokumen invoice booking sebagai PDF di browser. |
| Recharts | Grafik booking dan pendapatan pada laporan admin. |
| Base UI, shadcn, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css` | Dependensi dan pola pembentuk/styling komponen UI. Komponen aplikasi juga berada di `src/components/ui`. |
| `@supabase/ssr` | Pembuatan browser/server client dengan dukungan cookie/session; antara lain dipakai untuk OAuth callback. |

Font dalam `globals.css` menyetel Plus Jakarta Sans pada body. `src/app/layout.tsx` juga memuat Geist dan JetBrains Mono; konfigurasi tersebut berdampingan sehingga perlu diuji di browser jika laporan membahas font final secara rinci. Dependensi Leaflet dan `fflate` tercantum di `package.json`, tetapi pemeriksaan ini tidak mengonfirmasi penggunaan aktifnya pada alur utama.

**Autentikasi:** Supabase Auth mendukung pendaftaran dan login email/password. Ada callback OAuth yang menukar authorization code menjadi session dan mengarahkan pengguna; komponen login menyediakan pilihan social login, tetapi konfigurasi provider tidak diuji. Role dibaca dari `profiles.role`: `customer`, `admin_transaksi`, atau `super_admin`.

**Backend dan API:** tidak ditemukan aplikasi backend terpisah. Validasi sensitif booking dan pembayaran ditempatkan pada route handler Next.js, sementara beberapa operasi halaman membaca/menulis Supabase secara langsung dari browser dengan session/RLS. Sejumlah function database dipanggil melalui RPC.

## 3. Struktur Website dan Rute

Rute berikut diturunkan dari file App Router. Kehadiran file rute tidak dengan sendirinya membuktikan akses server atau integrasi eksternalnya berhasil.

### Halaman publik

| URL | Fungsi |
|---|---|
| `/` | Beranda: hero, keunggulan, layanan, galeri, paket, tentang, dan CTA. Katalog paket berusaha dimuat dari Supabase. |
| `/tentang` | Profil dan cerita studio, nilai, tim, serta ajakan booking. Isi halaman berupa konten frontend. |
| `/layanan` | Daftar layanan dan proses booking yang dijelaskan kepada pengunjung. |
| `/layanan/[slug]` | Detail satu layanan; data jenis layanan berasal dari `src/data/layanan.ts`, dengan opsi paket detail tertentu seperti Pas Foto. Tombol booking membawa slug layanan ke form. |
| `/galeri` | Galeri portofolio publik dengan kategori dan lightbox. Data yang terlihat berasal dari `src/data/gallery-page.ts`, bukan query galeri privat pelanggan. |
| `/artikel` | Daftar artikel dengan filter kategori dan pencarian; sumber datanya `dummy-data` pada frontend. |
| `/artikel/[slug]` | Halaman detail artikel berdasarkan slug. |
| `/kontak` | Informasi kontak, formulir pesan, peta, FAQ, dan CTA. |

### Halaman autentikasi

| URL | Fungsi/status |
|---|---|
| `/login` | Form login yang memakai AuthContext dan mengarahkan berdasarkan role. |
| `/register` | Form daftar customer; memanggil Supabase Auth lalu mencoba membuat profil. |
| `/auth/login`, `/auth/register` | Rute halaman autentikasi tambahan yang tersedia pada struktur App Router. |
| `/auth/callback` | Route handler GET untuk menyelesaikan OAuth, memastikan/membuat profil customer, lalu redirect. |
| `/admin/login` | Halaman form login admin tersedia di source. Karena berada di bawah `/admin/layout.tsx` yang melindungi area admin, keteraksesan mandirinya belum diverifikasi dan tidak boleh dianggap sebagai alur login admin yang teruji. |

### Dashboard customer

Rute aktif pada kelompok `/dashboard`:

- `/dashboard` — ringkasan booking, booking berikutnya, riwayat, dan cuplikan galeri milik customer.
- `/dashboard/booking` — daftar booking customer.
- `/dashboard/booking/[id]` — detail booking, status, timeline, pembayaran, instruksi Cash, tindakan, dan invoice.
- `/dashboard/gallery` — album/foto privat.
- `/dashboard/gallery/[id]` — detail album.
- `/dashboard/gallery/favorites` — foto favorit customer.
- `/dashboard/profile` dan `/dashboard/settings` — profil dan pengaturan customer.

Kelompok `/customer/dashboard`, `/customer/booking`, `/customer/riwayat-booking`, `/customer/profil`, dan `/customer/album` juga ada, tetapi halaman yang diperiksa mengembalikan `null`. Rute tersebut merupakan placeholder kosong, bukan pengganti dashboard `/dashboard`.

### Dashboard admin dan super admin

- `/admin` — dashboard admin berisi statistik, booking hari ini, kalender, booking terbaru, pembayaran terbaru, dan aktivitas.
- `/admin/dashboard` — redirect ke `/admin`.
- `/admin/super-admin` — dashboard super admin; memuat metrik dan komponen dashboard administrasi.
- `/admin/booking` — pengelolaan daftar booking dan detail/tindakan booking.
- `/admin/schedule` — pengelolaan jadwal studio.
- `/admin/gallery`, `/admin/gallery/[id]` — daftar dan detail/pengelolaan galeri.
- `/admin/contact-messages` — daftar pesan kontak dan perubahan status pesan.
- `/admin/report` — laporan dan analitik.
- `/admin/settings` — pengaturan website.
- `/admin/customer` — daftar profil pelanggan dan perubahan role; menu dibatasi ke super admin di navigasi/layout.
- `/admin/package` — pengelolaan katalog paket; menu dibatasi ke super admin.
- `/admin/article` — **placeholder pengembangan**, belum berupa editor artikel.
- `/admin/profile` — pengaturan profil admin.

Layout admin mengizinkan role `admin_transaksi` dan `super_admin`. Menu pelanggan dan paket ditandai khusus super admin. Pemeriksaan role dan redirect berlangsung pada layout client; beberapa API juga melakukan pemeriksaan role di server/database.

### API penting

| Method dan URL | Kegunaan |
|---|---|
| `POST /api/bookings` | Memvalidasi sesi, layanan, paket aktif, lokasi, tanggal/jam, jam operasional, kapasitas, dan tabrakan slot; kemudian menyimpan booking serta perhitungan DP. |
| `POST /api/admin/bookings/schedule` | Memvalidasi role admin dan meneruskan persetujuan/penolakan jadwal Outdoor ke RPC database. |
| `POST /api/payment/create` | Memeriksa kepemilikan booking/status, membuat transaksi Snap, menyimpan record pembayaran sebelum mengirim token ke browser. |
| `POST /api/payment/notification` | Endpoint notifikasi Midtrans; memeriksa signature dan memperbarui status pembayaran/booking. |
| `POST /api/payment/status` dan `GET /api/payment/status` | Rekonsiliasi status transaksi dari Midtrans untuk session terautentikasi. GET meneruskan parameter order ID ke handler status. |
| `POST /api/booking/expire` | Memastikan deadline benar-benar lewat dan kepemilikan booking valid sebelum menandai expired. |
| `POST /api/geocode` | Mencari koordinat alamat menggunakan Nominatim OpenStreetMap dan menghitung jarak Home Service dengan formula Haversine. |

Form kontak mengirim langsung ke tabel `contact_messages`; tidak ditemukan route API khusus untuk pengiriman itu. Upload foto galeri juga dilakukan melalui Supabase Storage dari service frontend.

## 4. Deskripsi Fitur yang Ditemukan

### Homepage, navigasi, katalog, dan detail layanan

Homepage merangkai komponen hero, alasan memilih studio, daftar layanan, galeri, harga/paket, bagian tentang, dan CTA. Navbar menghubungkan beranda, tentang, layanan, galeri, artikel, dan kontak. Pada halaman layanan, kartu merangkum deskripsi, durasi, lokasi, dan hasil. Ada sembilan slug dalam `src/data/layanan.ts`: Wisuda, Prewedding, Wedding, Keluarga, Personal Branding, Produk & UMKM, Pas Foto, Korporat, dan Event.

Harga/paket booking diambil melalui `packageService` dari tabel `packages`, difilter aktif dan diurutkan; hubungan layanan-paket dibaca dari `service_staff_requirements`. Halaman detail layanan menggunakan metadata konten frontend, dan halaman Pas Foto memiliki paket, harga, opsi background, ukuran, serta durasi 20 menit dalam source/migration lokal. Data katalog dinamis tetap memerlukan database terkonfigurasi agar dapat dibuktikan tampil di runtime.

### Booking, jadwal, kapasitas, dan lokasi

Form `/booking` memakai enam langkah: informasi, layanan, paket, lokasi, jadwal, dan konfirmasi. API tidak mempercayai harga atau durasi yang dikirim browser sebagai nilai final: ia membaca paket aktif dari Supabase dan menghitung harga/durasi dari record tersebut. Untuk sesi studio, API membandingkan waktu dengan `website_settings.operating_hours`; Pas Foto dan Wisuda Basic memiliki aturan interval waktu khusus. Data availability dibaca lewat RPC.

Kapasitas harian pada utility/migration didasarkan pada enam staf operasional; setiap layanan/paket memerlukan jumlah staf tertentu. Pemeriksaan dilakukan di frontend dan server, sedangkan migration terbaru menambahkan trigger database untuk mencegah kapasitas terlampaui pada insert/update. Slot durasi juga dicek terhadap booking yang tumpang tindih. Minggu diperlakukan sebagai hari tanpa staf operasional pada utilitas booking.

Pilihan lokasi bergantung pada layanan: Studio, Outdoor, venue Wedding, Kantor, atau lokasi acara. Detail nama/alamat diwajibkan untuk lokasi luar/khusus. Booking Outdoor ditandai `schedule_status: pending`, tidak langsung menahan slot seperti booking yang sudah ditinjau, dan pembayaran baru tersedia sesudah admin menyetujui jadwal. Penolakan membutuhkan alasan. Deadline pembayaran untuk Outdoor mulai diisi setelah persetujuan.

Pilihan **Home Service** pada form terkait dengan opsi pembayaran Cash. Endpoint geocode memakai layanan Nominatim publik dan kode menandai radius gratis hingga 5 km; biaya lebih dari batas tersebut disebut akan dikonfirmasi admin. Pemanggilan layanan geocoding aktual tidak diuji.

### DP, Midtrans, Cash, riwayat, dan invoice

`DP_PERCENTAGE` bernilai 50; helper membagi harga total menjadi DP dan sisa. Booking menyimpan metode pembayaran, persentase/nominal DP, sisa, status booking, status pembayaran, dan deadline bila berlaku. Kode Cash menampilkan instruksi untuk datang ke studio dan membayar DP; ada keterangan bahwa pelunasan mengikuti pengaturan/admin. Untuk Home Service Cash, UI menjelaskan petugas datang ke alamat customer.

Alur pembayaran online membuat Snap token melalui `/api/payment/create`, membuka Snap popup, menyimpan transaksi ke `payments`, dan menerima notifikasi server-side. Callback browser tidak diperlakukan sebagai sumber status final. Status provider diperiksa lewat webhook/reconciliation. Konfigurasi kode secara eksplisit menggunakan endpoint Snap/status sandbox. Karena tidak ada koneksi eksternal dalam pemeriksaan ini, transaksi nyata belum diverifikasi.

Customer dapat membuka daftar dan detail booking serta status pembayaran. Riwayat ditautkan ke dashboard dan detail booking. Tombol invoice menggunakan jsPDF untuk membuat PDF berisi kode booking, detail sesi, total, DP, sisa, metode dan status pembayaran. Invoice adalah dokumen dari data booking; keberadaan tombol bukan bukti pembayaran atau penagihan saldo telah diuji.

Kode memiliki penyimpanan `remaining_amount` dan menampilkan sisa pada invoice/instruksi. Dalam rute/API yang diperiksa tidak ditemukan alur customer terpisah untuk membuat transaksi pelunasan saldo. Karena itu, pelunasan online otomatis tidak boleh ditulis sebagai fitur yang sudah terverifikasi.

### Dashboard customer dan galeri

Dashboard memuat booking milik user yang sedang login, ringkasan booking, dan album yang ditelusuri melalui relasi `bookings.user_id` → `galleries.booking_id` → `gallery_photos.gallery_id`. Service galeri menyatakan tidak menggunakan fallback dummy untuk customer. Customer dapat membaca foto/album dan menyimpan favorit. Migration `favorites` membatasi data favorit berdasarkan user serta kepemilikan galeri melalui booking.

Galeri privat admin dapat dibuat/dikelola; service memiliki operasi untuk membuat/update/menghapus galeri, upload/hapus foto melalui bucket `gallery-photos`, dan membaca album/foto. Status galeri yang dipakai UI: `proses`, `siap_diunduh`, dan `selesai`. Sebaliknya, portofolio publik `/galeri` memakai data statis frontend sehingga bukan bukti bahwa foto pelanggan dapat diakses publik.

### Admin, artikel, kontak, dan pendapatan

Admin dapat melihat booking, mengubah status booking (konfirmasi/penolakan), meninjau permintaan jadwal Outdoor, dan menghubungkan booking dengan galeri. Admin galeri menyediakan pencarian customer/kode, filter status, pagination, dan detail. Admin pelanggan menampilkan daftar profil serta kontrol role. Admin paket mengelola data `packages`, tier, harga, deskripsi, fasilitas, status aktif, featured, thumbnail, dan kebutuhan staf.

Laporan admin membaca data booking dan pembayaran, menyediakan rentang tanggal, ringkasan jumlah/status/paket, grafik booking dan penerimaan pembayaran sukses, tabel transaksi, pagination, dan export CSV. Pendapatan dihitung dari record `payments` berstatus settlement/capture/lunas, bukan otomatis dari total harga semua booking.

Pengaturan website membaca/menulis informasi studio dan jam operasional melalui `website_settings`; source admin juga mengakses `branding`. Migration lokal yang ditinjau tidak membuat tabel `branding`, sehingga keberhasilan bagian itu bergantung pada skema yang tidak dibuktikan di snapshot migration ini. Pesan kontak dapat dikirim dan dibaca admin, lalu statusnya diubah menjadi Baru/Dibaca/Dibalas. Artikel publik saat ini bersumber dari data dummy; halaman admin artikel menyatakan masih dalam pengembangan.

## 5. Alur Sistem

1. **Registrasi:** calon customer mengisi nama, email, WhatsApp, password, konfirmasi password, dan persetujuan syarat. Kode memanggil Supabase Auth lalu mencoba membuat row `profiles` dengan role customer. Kesuksesan di server belum diuji.
2. **Login:** email/password diverifikasi melalui Supabase Auth. AuthContext membaca role dari profil dan mengarahkan customer ke `/dashboard`, admin transaksi ke `/admin`, dan super admin ke `/admin/super-admin`. Callback OAuth juga tersedia.
3. **Menemukan layanan:** customer/pengunjung menjelajahi homepage, katalog `/layanan`, atau detail `/layanan/[slug]`; tombol booking dapat membawa jenis layanan.
4. **Memilih paket:** form booking memuat paket aktif dari katalog, menampilkan fasilitas/durasi/harga, lalu customer memilih satu paket.
5. **Mengisi detail sesi:** customer menentukan jenis lokasi. Lokasi tertentu meminta nama dan alamat. Untuk Home Service Cash, frontend meminta geocode dan memperkirakan jarak.
6. **Memilih jadwal:** customer memilih tanggal dan, bila bukan booking harian, waktu. UI memuat jam operasional/availability dan kapasitas. Validasi server kemudian mengambil ulang informasi paket, jam dan kapasitas; keputusan penyimpanan tidak semata-mata mengandalkan nilai dari browser.
7. **Membuat booking:** API memverifikasi Bearer session dan input wajib, membangun kode booking, menghitung DP 50%, status awal, dan deadline. Booking Outdoor memerlukan review admin.
8. **Pembayaran DP:** online menggunakan endpoint create dan Snap sandbox; Cash memberikan instruksi pembayaran fisik. Booking Outdoor belum menerima pembayaran hingga jadwal disetujui. Deadline booking non-Outdoor umumnya diset 24 jam oleh endpoint.
9. **Konfirmasi status pembayaran:** notifikasi Midtrans memverifikasi signature sebelum memperbarui `payments` dan status pembayaran booking. Endpoint status dapat meminta status provider kembali. Untuk Cash, source menyebut admin mengonfirmasi pembayaran, tetapi tidak ditemukan alur transaksi Cash end-to-end yang diuji pada pemeriksaan ini.
10. **Pelunasan:** invoice dan instruksi menampilkan sisa pembayaran. Tidak ditemukan alur terpisah untuk membayar sisa secara online dalam source yang diperiksa; ikuti prosedur/admin di luar klaim aplikasi.
11. **Tindak lanjut admin:** Admin Transaksi menangani booking, status, catatan/lokasi dan approval Outdoor; Super Admin juga memiliki menu user dan paket. Kode menampilkan dashboard laporan berdasarkan data yang sudah tersimpan.
12. **Hasil foto:** admin membuat/mengelola galeri yang terkait booking dan mengunggah foto. Customer membuka galeri privat dari dashboard dan dapat memberi favorit. Data hasil foto nyata tidak diperiksa.

## 6. Database dan Relasi

Daftar berikut bersumber dari query source dan migration lokal; bukan hasil inspeksi database Supabase. Migration yang ada sebagian besar merupakan migration tambahan. Tidak ditemukan migration awal untuk seluruh tabel inti `profiles`, `bookings`, `packages`, `payments`, `galleries`, dan `gallery_photos`; kolom inti tabel-tabel tersebut hanya dapat dijelaskan sejauh digunakan oleh kode.

| Tabel | Fungsi dan hubungan utama yang teridentifikasi |
|---|---|
| `profiles` | Profil user dan `role`; `id` berelasi dengan `auth.users.id`. Dipakai untuk nama/telepon, dashboard role, dan manajemen user. |
| `packages` | Katalog paket: judul, slug, harga, durasi, fasilitas, kategori, thumbnail, status aktif, dan urutan tampilan. Menjadi referensi `bookings.package_id` serta kebutuhan staf. |
| `bookings` | Data reservasi, user, paket, layanan, lokasi, tanggal/jam, harga, status, metode pembayaran, rincian DP, deadline, serta status review Outdoor. Relasi yang digunakan mencakup `user_id` ke profil/auth dan `package_id` ke paket. |
| `payments` | Record transaksi terkait booking melalui `booking_id`; memuat kode pembayaran, nominal, metode/status, transaction ID, waktu bayar. Dipakai untuk rekonsiliasi dan laporan pendapatan. |
| `service_staff_requirements` | Tabel penghubung `service_type` + `package_id` dengan jumlah staf yang diperlukan; pasangan unik dan `package_id` mereferensikan `packages`. |
| `staff` | Daftar staf operasional. Migration menyediakan jadwal dasar enam staf; data seed bukan bukti bahwa semua staf nyata telah dikonfigurasi. |
| `staff_schedules` | Jadwal mingguan staf; `staff_id` mengarah ke `staff`, ada constraint hari dan waktu. |
| `staff_leaves` | Hari libur/cuti staf; memiliki `staff_id` dan tanggal. |
| `booking_staff_assignments` | Relasi booking dan staf yang ditugaskan; pasangan booking/staf unik. Source booking yang ditinjau terutama menghitung kapasitas agregat, bukan membuktikan assignment per sesi telah digunakan oleh alur operasional. |
| `galleries` | Album/galeri terkait booking melalui `booking_id`, termasuk nama/kategori, cover, status, fotografer. |
| `gallery_photos` | Foto per album melalui `gallery_id`; menyimpan nama, URL, status favorit legacy, dan waktu pembuatan. File disimpan melalui bucket Storage `gallery-photos`. |
| `favorites` | Relasi foto favorit per user (`user_id`) dan `gallery_photo_id`; constraint mencegah duplikasi. RLS memeriksa kepemilikan galeri lewat relasi booking. |
| `notifications` | Notifikasi per user; `booking_id` opsional dan menjadi NULL bila booking dihapus. Dipakai untuk status booking/pembayaran/expired. |
| `website_settings` | Konfigurasi singleton nama studio, alamat, kontak, logo, footer, dan `operating_hours` JSONB. Migration memberi akses baca publik dan pengelolaan admin. |
| `contact_messages` | Pesan formulir kontak, data kontak/kebutuhan, status, dan waktu. Migration memberi insert kepada anon/authenticated dan akses kelola untuk admin. |
| `branding` | Disebut dalam query komponen admin settings, tetapi definisi tabelnya tidak ditemukan di migration lokal yang ditinjau. Keberadaan/kolomnya tidak dapat dipastikan dari file lokal. |

Migration lokal juga memperlihatkan fungsi RPC `get_booked_slot_availability`, versi staff-aware `get_booked_slot_availability_v2`, trigger `enforce_booking_staff_capacity`, dan `review_outdoor_booking_schedule`. RLS secara eksplisit dibuat untuk tabel-tabel tambahan seperti settings, pesan kontak, staf, kebutuhan staf, notifikasi, dan favorit. Kebijakan lengkap pada tabel inti tidak tersedia di migration lokal ini sehingga tidak disimpulkan.

Migration tambahan mengubah `bookings` dengan kolom `service_type`, `location_type`, nama/alamat/catatan lokasi, `payment_deadline`, `payment_method`, `dp_percentage`, `dp_amount`, `remaining_amount`, `schedule_status`, dan `schedule_note`; booking harian dapat tidak memiliki `booking_time`. Migration katalog menyemai paket layanan; migration Pas Foto menambahkan jenis layanan dan paket Pas Foto. Seluruh migration hanya dibaca, tidak dieksekusi.

## 7. Desain dan UI/UX

Konsep visual yang tampak adalah studio fotografi premium/editorial: latar putih dan abu sangat muda, teks navy gelap, serta aksen emas. Warna yang berulang antara lain `#111827` (teks/latar panel gelap), `#FAFAFA` (latar lembut), `#E5E7EB` (border), dan beberapa variasi emas seperti `#C98A2E`, `#D4AF37`, dan `#C6A969`. Kartu memiliki sudut membulat, shadow lembut, badge status, tombol kontras, ikon, dan foto besar.

Navigasi publik berada pada navbar dan footer; dashboard customer/admin memakai sidebar dan header. Form booking menggunakan stepper agar informasi pelanggan, paket, lokasi, jadwal, dan konfirmasi tidak ditampilkan dalam satu formulir panjang. Dashboard membedakan status dengan badge warna. Laporan memakai kartu statistik, grafik, filter periode dan tabel.

Responsivitas dibentuk melalui breakpoint Tailwind seperti `sm`, `md`, `lg`, dan `xl`: grid satu kolom pada layar sempit berkembang menjadi beberapa kolom, sidebar admin disembunyikan pada tampilan kecil, tabel dapat digulir horizontal, dan konten halaman menggunakan padding adaptif. Animasi Framer Motion menambahkan transisi pada sejumlah halaman publik/form.

Dari source, pengalaman customer berfokus pada pemesanan dan pemantauan mandiri; admin berfokus pada antrean operasional dan ringkasan. Ini adalah pembacaan desain kode, bukan hasil evaluasi usability atau uji aksesibilitas.

## 8. Proses Pengembangan yang Dapat Ditelusuri

Tidak ditemukan laporan PjBL asli atau jadwal pengerjaan tim di file Markdown proyek. `README.md` masih berupa README awal create-next-app, sedangkan `TODO.md` mencatat pekerjaan integrasi booking dengan paket Supabase dan mengklaim sub-tugas tertentu telah selesai. Karena itu, tidak ada dasar untuk menyusun tanggal kegiatan tim atau menyatakan kapan tahap analisis/desain/pengujian dilakukan.

Urutan berikut hanya menggambarkan perkembangan teknis yang dapat dibaca dari tanggal/nama migration, bukan jadwal kerja siswa:

1. **Fondasi operasional slot (18 Agustus 2026):** function pencarian booking berdasarkan tanggal.
2. **Pengaturan dan kontak (23 Agustus 2026):** migration tabel `contact_messages` dan `website_settings`.
3. **Aturan booking (16–17 September 2026):** deadline pembayaran, notifikasi, tipe layanan/lokasi, rincian lokasi, detail DP, availability berdasarkan durasi, dan dukungan waktu NULL.
4. **Favorit foto (18 September 2026):** tabel favorit privat dan policy RLS.
5. **Kapasitas staf (22 September 2026):** tabel staf/jadwal/cuti/assignment/kebutuhan staf dan update fungsi availability.
6. **Outdoor dan konsolidasi kapasitas (12 November 2026):** review approval Outdoor dan aturan kapasitas di database.
7. **Katalog paket (13 November 2026):** migration seed paket layanan.
8. **Pas Foto (24 November 2026):** perluasan daftar layanan, paket Pas Foto, kebutuhan staf, dan halaman/slot khusus.

Tahapan laporan yang aman ditulis sebagai gambaran rekayasa perangkat lunak adalah analisis kebutuhan yang tercermin dari role dan alur, implementasi UI dan route, integrasi Supabase/payment, validasi jadwal serta migrasi, kemudian pengujian otomatis lokal. Tanggal mulai/akhir proyek, pembagian tugas, wawancara pengguna, deployment, dan uji manual tidak dapat disimpulkan dari bukti yang diperiksa.

## 9. Status Implementasi dan Pengujian

**Cara membaca status:** “Ada di kode” berarti source memiliki komponen/alur; belum tentu service eksternal berhasil. “Automated test” hanya mengacu pada perintah lokal yang dijalankan dalam pemeriksaan ini. **Tidak dilakukan pengujian manual melalui browser**, dan tidak ada akses ke data Supabase/Midtrans.

| Fitur | Status implementasi | Bukti file terkait | Status pengujian | Catatan/kekurangan |
|---|---|---|---|---|
| Homepage dan navigasi | Ada di kode | `src/app/(public)/page.tsx`, `src/components/layout/Navbar.tsx` | Belum diuji manual | Paket homepage bergantung pada Supabase. |
| Katalog dan detail layanan | Ada di kode | `src/app/(public)/layanan/page.tsx`, `src/app/(public)/layanan/[slug]/page.tsx`, `src/data/layanan.ts`, `src/services/packageService.ts` | Test Pas Foto terkait lulus | Katalog dinamis tetap memerlukan database; halaman detail berasal dari data lokal. |
| Registrasi, login, role | Ada di kode | `src/components/auth/RegisterForm.tsx`, `src/context/AuthContext.tsx`, `src/app/auth/callback/route.ts` | Belum diuji terhadap Auth provider | Konfigurasi OAuth dan alur email nyata tidak diverifikasi. |
| Booking dan validasi paket | Ada di kode | `src/app/booking/page.tsx`, `src/app/api/bookings/route.ts` | Test mock booking lulus | Tidak membuktikan insert/constraint pada DB nyata. |
| Jadwal, durasi, kapasitas staf | Ada di kode | `src/utils/bookingDuration.ts`, `src/utils/staffCapacity.ts`, `src/utils/bookingTimeAvailability.ts`, migrations staff | Test staff lulus; test overlap Pas Foto lulus | Satu skrip scratch durasi gagal karena mengharapkan tepat 8 layanan, sementara source kini memiliki 9 termasuk Pas Foto. |
| Outdoor approval | Ada di kode | `src/components/admin/booking/BookingManager.tsx`, `src/app/api/admin/bookings/schedule/route.ts`, migration `202611120001...` | Belum diuji end-to-end | Memerlukan policy/RPC dan sesi admin yang sesuai. |
| Home Service dan geocoding | Ada di kode | `src/components/booking/HomeServiceLocationPicker.tsx`, `src/app/api/geocode/route.ts`, `src/utils/distance.ts` | Belum diuji terhadap Nominatim | Request layanan peta tidak dijalankan; radius/hasil alamat belum diverifikasi operasional. |
| DP, Midtrans dan status | Ada di kode; sandbox | `src/app/api/payment/create/route.ts`, `src/app/api/payment/notification/route.ts`, `src/app/api/payment/status/route.ts`, `src/hooks/usePayment.ts` | Test handler/status dan persistence lulus | Tidak ada transaksi eksternal; production tidak diverifikasi. |
| Pembayaran Cash/pelunasan | Instruksi Cash ada; alur pelunasan terpisah belum terverifikasi | `src/components/dashboard/booking/CashPaymentInstructions.tsx`, `src/constants/payment.ts`, `src/components/dashboard/booking/BookingActions.tsx` | Belum diuji manual | Ada kalkulasi dan tampilan sisa, tetapi tidak ditemukan endpoint/aksi customer untuk transaksi saldo. |
| Riwayat/detail/invoice | Ada di kode | `src/app/dashboard/booking/page.tsx`, `src/app/dashboard/booking/[id]/page.tsx`, `src/components/dashboard/booking/BookingActions.tsx` | Tidak ada test invoice yang dijalankan | Pembuatan PDF belum dicoba di browser. |
| Dashboard customer dan notifikasi | Ada di kode | `src/app/dashboard/page.tsx`, `src/components/dashboard/NotificationDropdown.tsx`, `src/services/notificationService.ts` | Belum diuji dengan session/database | Rute legacy `/customer/*` berisi halaman kosong (`return null`). |
| Galeri privat/favorit | Ada di kode | `src/services/galleryService.ts`, `src/app/dashboard/gallery/`, migration favorit | Belum diuji dengan Storage/RLS | Tidak ada upload/download nyata selama pemeriksaan. |
| Galeri publik | Ada, berbasis data frontend | `src/app/(public)/galeri/page.tsx`, `src/data/gallery-page.ts` | Belum diuji manual | Bukan galeri privat customer dan tidak membuktikan data galeri dinamis. |
| Admin booking dan jadwal | Ada di kode | `src/components/admin/booking/BookingManager.tsx`, `src/components/admin/schedule/ScheduleManager.tsx` | Belum diuji manual | Perubahan status memerlukan role/policy yang benar. |
| Admin package dan user | Ada di kode | `src/app/admin/package/page.tsx`, `src/app/admin/customer/page.tsx`, `src/services/packageService.ts` | Belum diuji dengan database | Pengelolaan user/paket tersedia pada menu super admin. |
| Laporan pendapatan | Ada di kode | `src/components/admin/report/ReportDashboard.tsx`, `src/app/admin/page.tsx` | Skrip revenue lokal lulus | Data yang dipakai berasal dari `payments`; belum dibandingkan dengan transaksi nyata. |
| Pengaturan website | Sebagian ada di kode | `src/components/admin/AdminWebsiteSettings.tsx`, `src/context/WebsiteSettingsContext.tsx` | Belum diuji | Query `branding` tidak memiliki definisi migration lokal pada snapshot. |
| Pesan kontak | Ada di kode | `src/components/contact/ContactForm.tsx`, `src/app/admin/contact-messages/page.tsx`, migration kontak | Belum diuji terhadap database | Source menunjukkan submit dan ubah status; tidak ada pengiriman eksternal/email yang diverifikasi. |
| Artikel publik/admin | Publik statis; editor admin belum selesai | `src/app/(public)/artikel/page.tsx`, `src/components/article/dummy-data.ts`, `src/app/admin/article/page.tsx` | Belum diuji manual | Admin artikel secara eksplisit memakai placeholder pengembangan. |

### Hasil automated test lokal

- `node --test` untuk `route.test.mjs`, `paymentPersistence.test.mjs`, dan `pas-foto.test.mjs`: **23 test lulus, 0 gagal**. Test memakai mock untuk sebagian operasi; beberapa assert memanggil handler booking dengan client mock, bukan Supabase produksi.
- `node scratch/test-staff-requirements.mjs`: lulus.
- `node scratch/test-revenue-calculation.mjs`: lulus.
- `node scratch/test-booking-duration.mjs`: **gagal** pada assert `SERVICES.length === 8`; nilai aktual 9. Source saat ini memiliki layanan Pas Foto sebagai tambahan. Ini mengindikasikan ekspektasi skrip tersebut tertinggal dari katalog terbaru; bukan hasil uji browser.
- `npm run lint`, `npm run build`, serta pengujian manual tidak dijalankan. `package.json` tidak mendefinisikan script test khusus.

## 10. Rekomendasi Screenshot BAB IV

Gunakan akun demo dan data sintetis/anonim. Jangan menampilkan email, nomor telepon, alamat rumah, token, kredensial, transaksi, atau foto pelanggan sungguhan.

1. **Homepage (`/`)** — navbar, hero, layanan, paket, dan CTA sebagai gambaran produk.
2. **Katalog layanan (`/layanan`)** — kartu-kartu layanan, kategori, durasi, dan lokasi.
3. **Detail layanan (`/layanan/pas-foto` atau layanan lain)** — detail, fasilitas/paket, dan tombol booking.
4. **Form booking (`/booking`)** — ambil beberapa gambar stepper: pilihan paket, lokasi, jadwal, lalu ringkasan/konfirmasi; gunakan data dummy.
5. **Pembayaran** — screenshot layar ringkasan DP 50% dan metode Cash/Online. Bila memperlihatkan Snap, gunakan sandbox dan data uji, bukan transaksi produksi.
6. **Dashboard customer (`/dashboard`)** — ringkasan booking dan cuplikan galeri menggunakan akun/data demonstrasi.
7. **Dashboard admin (`/admin`)** — kartu statistik dan booking hari ini; samarkan seluruh identitas pelanggan.
8. **Pengelolaan galeri (`/admin/gallery` dan detail album)** — daftar, status, upload/metadata menggunakan foto dummy.
9. **Laporan pendapatan (`/admin/report`)** — grafik, filter periode, tabel dan export CSV dengan data transaksi sintetis.

## Ringkasan Kesimpulan

Frame Studio adalah aplikasi web full-stack berbasis Next.js yang menggabungkan antarmuka React/TypeScript, Supabase Auth/PostgreSQL/Storage, API route handler, serta integrasi pembayaran Midtrans pada sandbox. Implementasi paling nyata dalam source adalah pemesanan layanan dan paket, validasi jadwal/kapasitas, dashboard role, pengelolaan galeri, serta laporan. Namun galeri publik dan artikel publik masih menggunakan data frontend, artikel admin masih placeholder, route lama `/customer/*` kosong, dan pelunasan saldo terpisah belum terbukti. Test otomatis lokal memberi bukti pada beberapa fungsi terbatas, bukan pengganti uji manual, uji integrasi layanan, ataupun konfirmasi deployment.
