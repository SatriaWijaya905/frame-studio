// ─── Admin Dashboard Dummy Data ───────────────────────────────────────────────

// ─── Statistik ─────────────────────────────────────────────────────────────────
export const ADMIN_STATS = {
  totalBooking: 128,
  bookingHariIni: 7,
  totalCustomer: 94,
  pendapatanBulanIni: 'Rp 48.750.000',
  pendapatanRaw: 48750000,
};

// ─── Booking Hari Ini (tabel section 2 kiri) ──────────────────────────────────
export interface TodayBooking {
  id: string;
  time: string;
  customerName: string;
  package: string;
  status: 'dijadwalkan' | 'selesai' | 'berlangsung';
}

export const TODAY_BOOKINGS: TodayBooking[] = [
  { id: 'TB-001', time: '09:00', customerName: 'Ahmad Faisal', package: 'Family Portrait', status: 'selesai' },
  { id: 'TB-002', time: '11:00', customerName: 'Diana & Reza', package: 'Pre-Wedding Premium', status: 'berlangsung' },
  { id: 'TB-003', time: '14:00', customerName: 'Budi Santoso', package: 'Personal Branding', status: 'dijadwalkan' },
  { id: 'TB-004', time: '16:30', customerName: 'Siti Nurhaliza', package: 'Graduation Photo', status: 'dijadwalkan' },
];

// ─── Booking Terbaru (tabel section 3 kiri) ───────────────────────────────────
export type AdminBookingStatus = 'menunggu' | 'dijadwalkan' | 'selesai' | 'dibatalkan';

export interface AdminBookingRow {
  id: string;
  customerName: string;
  package: string;
  date: string;
  dp: string;
  status: AdminBookingStatus;
}

export const RECENT_BOOKINGS: AdminBookingRow[] = [
  { id: 'FS-2026-005', customerName: 'Rizky Ramadhan',  package: 'Wedding Diamond',    date: '15 Sep 2026', dp: '-', status: 'menunggu' },
  { id: 'FS-2026-004', customerName: 'Siti Nurhaliza',  package: 'Graduation Photo',   date: '10 Jun 2026', dp: 'Rp 450.000', status: 'dibatalkan' },
  { id: 'FS-2026-003', customerName: 'Budi Santoso',    package: 'Personal Branding',  date: '30 Ags 2026', dp: 'Rp 750.000', status: 'menunggu' },
  { id: 'FS-2026-002', customerName: 'Putri Maharani',  package: 'Family Portrait',    date: '05 Ags 2026', dp: 'Lunas', status: 'selesai' },
  { id: 'FS-2026-001', customerName: 'Kevin Mahardika', package: 'Pre-Wedding Premium',date: '24 Ags 2026', dp: 'Rp 3.000.000', status: 'dijadwalkan' },
];

// ─── Pembayaran Terbaru (list section 3 tengah) ───────────────────────────────
export interface RecentPayment {
  id: string;
  avatar: string;
  name: string;
  package: string;
  amount: string;
  status: 'berhasil' | 'menunggu' | 'gagal';
}

export const RECENT_PAYMENTS: RecentPayment[] = [
  { id: 'PAY-01', avatar: '/images/i_pravatar_cc/1ee93bcfae5cff53.jpg', name: 'Putri Maharani', package: 'Pelunasan Family Portrait', amount: '+ Rp 1.250.000', status: 'berhasil' },
  { id: 'PAY-02', avatar: '/images/i_pravatar_cc/4488cdc258dc5c9d.jpg', name: 'Kevin Mahardika', package: 'DP Pre-Wedding', amount: '+ Rp 3.000.000', status: 'berhasil' },
  { id: 'PAY-03', avatar: '/images/i_pravatar_cc/db5c208febeeff08.jpg', name: 'Budi Santoso', package: 'DP Personal Branding', amount: 'Rp 750.000', status: 'menunggu' },
  { id: 'PAY-04', avatar: '/images/i_pravatar_cc/6c0ec663c05e72cd.jpg', name: 'Ahmad Faisal', package: 'Pelunasan Family Portrait', amount: '+ Rp 1.250.000', status: 'berhasil' },
];

// ─── Aktivitas Terbaru (timeline section 3 kanan) ──────────────────────────────
export type ActivityType = 'booking' | 'payment' | 'customer' | 'article' | 'gallery';

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  time: string;
}

export const RECENT_ACTIVITIES: Activity[] = [
  {
    id: 'act-001',
    type: 'booking',
    title: 'Booking Baru',
    description: 'Rizky Ramadhan membuat booking Wedding Diamond',
    time: '5 menit lalu',
  },
  {
    id: 'act-002',
    type: 'payment',
    title: 'Pembayaran Diterima',
    description: 'Pelunasan Family Portrait dari Putri Maharani',
    time: '45 menit lalu',
  },
  {
    id: 'act-003',
    type: 'customer',
    title: 'Customer Baru',
    description: 'Budi Santoso mendaftar akun baru',
    time: '2 jam lalu',
  },
  {
    id: 'act-004',
    type: 'article',
    title: 'Artikel Diterbitkan',
    description: '"Tips Persiapan Pre-Wedding" telah online',
    time: '3 jam lalu',
  },
  {
    id: 'act-005',
    type: 'gallery',
    title: 'Galeri Baru',
    description: 'Album "Wisuda Siti" berhasil diupload (25 foto)',
    time: '1 hari lalu',
  },
];

export const BOOKING_MONTHLY = [
  { month: 'Jan', booking: 12, pendapatan: 15000000 },
  { month: 'Feb', booking: 18, pendapatan: 22000000 },
  { month: 'Mar', booking: 15, pendapatan: 18500000 },
  { month: 'Apr', booking: 22, pendapatan: 29000000 },
  { month: 'Mei', booking: 25, pendapatan: 34000000 },
  { month: 'Jun', booking: 20, pendapatan: 27500000 },
  { month: 'Jul', booking: 28, pendapatan: 41000000 },
  { month: 'Ags', booking: 32, pendapatan: 48750000 },
];

export const PENDING_BOOKINGS = [
  {
    id: 'BK-20260810-101',
    customerName: 'Budi Santoso',
    package: 'Personal Branding',
    branch: 'Frame Studio Jakarta Pusat',
    date: '30 Ags 2026',
    time: '14:00 WIB',
    whatsapp: '+62 895-0559-1122',
    price: 'Rp 1.500.000',
  },
  {
    id: 'BK-20260810-102',
    customerName: 'Rizky Ramadhan',
    package: 'Wedding Diamond',
    branch: 'Frame Studio Bandung',
    date: '15 Sep 2026',
    time: '09:00 WIB',
    whatsapp: '+62 895-0559-1122',
    price: 'Rp 6.000.000',
  },
];


