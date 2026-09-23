export type BookingStatus = 'menunggu' | 'dijadwalkan' | 'selesai' | 'dibatalkan';
export type PaymentStatus = 'belum_bayar' | 'dp_dibayar' | 'lunas' | 'dibatalkan';

export interface BookingTimeline {
  label: string;
  done: boolean;
  date?: string;
}

export interface Booking {
  id: string;
  // Customer info
  customerName: string;
  email: string;
  whatsapp: string;
  // Booking info
  package: string;
  branch: string;
  date: string;
  time: string;
  people: number;
  notes: string;
  // Photographer
  photographer: string;
  // Pricing
  price: string;
  priceRaw: number;
  dp: string;
  dpRaw: number;
  paymentStatus: PaymentStatus;
  // Status
  status: BookingStatus;
  // Timeline
  timeline: BookingTimeline[];
  // Admin note
  adminNote: string;
}

export const BOOKINGS: Booking[] = [
  {
    id: 'FS-2026-001',
    customerName: 'Putri Maharani',
    email: 'putri@email.com',
    whatsapp: '+62 895-0559-1122',
    package: 'Pre-Wedding Premium',
    branch: 'Frame Studio – Kebayoran Baru',
    date: '24 Agustus 2026',
    time: '10:00 – 16:00 WIB',
    people: 2,
    notes: 'Tema outdoor semi-formal, lokasi taman dan indoor studio.',
    photographer: 'Arief Santoso',
    price: 'Rp 6.000.000',
    priceRaw: 6000000,
    dp: 'Rp 3.000.000',
    dpRaw: 3000000,
    paymentStatus: 'dp_dibayar',
    status: 'dijadwalkan',
    adminNote: 'Jadwal sudah dikonfirmasi. Harap tiba 15 menit sebelum waktu pemotretan. Parkir tersedia di basement gedung.',
    timeline: [
      { label: 'Booking Dibuat',       done: true,  date: '10 Ags 2026, 14:32' },
      { label: 'Menunggu Konfirmasi',  done: true,  date: '10 Ags 2026, 16:00' },
      { label: 'Jadwal Dikonfirmasi',  done: true,  date: '11 Ags 2026, 09:15' },
      { label: 'Pemotretan',           done: false },
      { label: 'Editing',              done: false },
      { label: 'Selesai',              done: false },
    ],
  },
  {
    id: 'FS-2026-002',
    customerName: 'Putri Maharani',
    email: 'putri@email.com',
    whatsapp: '+62 895-0559-1122',
    package: 'Family Portrait',
    branch: 'Frame Studio – Kemang',
    date: '05 Agustus 2026',
    time: '09:00 – 12:00 WIB',
    people: 5,
    notes: 'Kostum seragam keluarga warna pastel.',
    photographer: 'Diana Putri',
    price: 'Rp 2.500.000',
    priceRaw: 2500000,
    dp: 'Rp 1.250.000',
    dpRaw: 1250000,
    paymentStatus: 'lunas',
    status: 'selesai',
    adminNote: 'Pemotretan berjalan lancar. Hasil foto sudah bisa diunduh melalui link yang dikirim ke email Anda.',
    timeline: [
      { label: 'Booking Dibuat',       done: true, date: '20 Jul 2026, 10:00' },
      { label: 'Menunggu Konfirmasi',  done: true, date: '20 Jul 2026, 11:30' },
      { label: 'Jadwal Dikonfirmasi',  done: true, date: '21 Jul 2026, 08:00' },
      { label: 'Pemotretan',           done: true, date: '05 Ags 2026, 09:00' },
      { label: 'Editing',              done: true, date: '12 Ags 2026, 15:00' },
      { label: 'Selesai',              done: true, date: '13 Ags 2026, 10:00' },
    ],
  },
  {
    id: 'FS-2026-003',
    customerName: 'Putri Maharani',
    email: 'putri@email.com',
    whatsapp: '+62 895-0559-1122',
    package: 'Personal Branding',
    branch: 'Frame Studio – Kebayoran Baru',
    date: '30 Agustus 2026',
    time: '14:00 – 16:00 WIB',
    people: 1,
    notes: 'Keperluan LinkedIn dan portfolio profesional.',
    photographer: '-',
    price: 'Rp 1.500.000',
    priceRaw: 1500000,
    dp: '-',
    dpRaw: 0,
    paymentStatus: 'belum_bayar',
    status: 'menunggu',
    adminNote: 'Booking Anda sedang dalam proses tinjauan. Kami akan menghubungi Anda dalam 1×24 jam untuk konfirmasi jadwal.',
    timeline: [
      { label: 'Booking Dibuat',       done: true, date: '15 Ags 2026, 21:05' },
      { label: 'Menunggu Konfirmasi',  done: false },
      { label: 'Jadwal Dikonfirmasi',  done: false },
      { label: 'Pemotretan',           done: false },
      { label: 'Editing',              done: false },
      { label: 'Selesai',              done: false },
    ],
  },
  {
    id: 'FS-2026-004',
    customerName: 'Putri Maharani',
    email: 'putri@email.com',
    whatsapp: '+62 895-0559-1122',
    package: 'Graduation Photo',
    branch: 'Frame Studio – Kemang',
    date: '10 Juni 2026',
    time: '11:00 – 13:00 WIB',
    people: 1,
    notes: 'Foto wisuda dengan toga resmi.',
    photographer: '-',
    price: 'Rp 900.000',
    priceRaw: 900000,
    dp: '-',
    dpRaw: 0,
    paymentStatus: 'dibatalkan',
    status: 'dibatalkan',
    adminNote: 'Booking ini telah dibatalkan atas permintaan pelanggan H-3 sebelum jadwal. Jika ingin melakukan booking ulang, silakan hubungi kami.',
    timeline: [
      { label: 'Booking Dibuat',       done: true, date: '1 Jun 2026, 09:00' },
      { label: 'Menunggu Konfirmasi',  done: true, date: '1 Jun 2026, 10:30' },
      { label: 'Jadwal Dikonfirmasi',  done: false },
      { label: 'Pemotretan',           done: false },
      { label: 'Editing',              done: false },
      { label: 'Selesai',              done: false },
    ],
  },
  {
    id: 'FS-2026-005',
    customerName: 'Putri Maharani',
    email: 'putri@email.com',
    whatsapp: '+62 895-0559-1122',
    package: 'Wedding Diamond',
    branch: 'Frame Studio – Kebayoran Baru',
    date: '15 September 2026',
    time: '07:00 – 18:00 WIB',
    people: 2,
    notes: 'Hari pernikahan sacred. Mohon tepat waktu dan profesional.',
    photographer: '-',
    price: 'Rp 12.000.000',
    priceRaw: 12000000,
    dp: '-',
    dpRaw: 0,
    paymentStatus: 'belum_bayar',
    status: 'menunggu',
    adminNote: 'Booking Anda sudah diterima. Tim kami sedang memeriksa ketersediaan jadwal dan fotografer. Harap menunggu konfirmasi.',
    timeline: [
      { label: 'Booking Dibuat',       done: true, date: '16 Ags 2026, 18:00' },
      { label: 'Menunggu Konfirmasi',  done: false },
      { label: 'Jadwal Dikonfirmasi',  done: false },
      { label: 'Pemotretan',           done: false },
      { label: 'Editing',              done: false },
      { label: 'Selesai',              done: false },
    ],
  },
];
