import { formatIDR } from "@/services/packageService";
import { calculatePaymentBreakdown, DP_PERCENTAGE } from "@/constants/payment";

export interface BookingTimelineItem {
  label: string;
  done: boolean;
  date?: string;
}

export interface Booking {
  id: string;
  user_id?: string | null;
  customerName: string;
  email: string;
  whatsapp: string;
  package: string;
  branch: string;
  date: string;
  time: string;
  people: number;
  notes: string;
  photographer: string;
  price: string;
  priceRaw: number;
  dp: string;
  dpRaw: number;
  paymentStatus: string;
  paymentMethod: string | null;
  dpPercentage: number;
  remainingRaw: number;
  status: string;
  timeline: BookingTimelineItem[];
  adminNote: string | null;
  bookingDateRaw: string;
  bookingTimeRaw: string;
  bookingCode: string;
  /** ISO string dari kolom payment_deadline di database (waktu absolut UTC). 
   * Frontend menghitung countdown: paymentDeadline - Date.now()
   * Null untuk booking lama yang dibuat sebelum fitur ini ada. */
  paymentDeadline: string | null;
  /** Slug jenis layanan fotografi (wisuda, prewedding, wedding, dll.)
   * Null untuk booking lama yang dibuat sebelum fitur ini ada. */
  serviceType: string | null;
  /** Jenis lokasi yang dipilih pelanggan (Studio, Outdoor, Venue pilihan Anda, dll.) */
  locationType: string | null;
  /** Nama lokasi aktual (nama venue, nama kantor, nama lokasi outdoor, dll.) */
  locationName: string | null;
  /** Alamat lengkap lokasi aktual */
  locationAddress: string | null;
  /** Catatan tambahan lokasi aktual */
  locationNote: string | null;
  /** Durasi layanan untuk paket daily (misal: "Full Day", "6 Jam", dll.) */
  duration?: string | null;
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  
  if (monthIdx < 0 || monthIdx > 11) return dateStr;
  return `${day} ${months[monthIdx]} ${year}`;
}

/**
 * Format booking_time dari DB ("08:00:00" / "08:00") → tampilan user-friendly "08:00".
 * Mengembalikan string kosong jika input null/kosong agar komponen dapat menyembunyikan baris jam
 * untuk booking harian (Wedding, dll.) yang tidak memiliki jam spesifik.
 */
export function formatBookingTime(timeStr: string | null | undefined): string {
  if (!timeStr) return "";
  // Potong detik jika format HH:MM:SS
  const parts = timeStr.split(":");
  if (parts.length >= 2) return `${parts[0]}:${parts[1]}`;
  return timeStr;
}

export function mapDbBookingToBooking(db: any): Booking {
  const priceRaw = db.total_price || 0;
  const price = formatIDR(priceRaw);
  
  const breakdown = calculatePaymentBreakdown(priceRaw);
  const dpPercentage = Number(db.dp_percentage ?? DP_PERCENTAGE);
  const dpRaw = Number(db.dp_amount ?? breakdown.dpAmount);
  const remainingRaw = Number(db.remaining_amount ?? Math.max(0, priceRaw - dpRaw));
  const dp = formatIDR(dpRaw);
  
  const created_at = db.created_at || new Date().toISOString();
  const updated_at = db.updated_at || created_at;

  const formattedCreated = new Date(created_at).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
  
  const formattedUpdated = new Date(updated_at).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  // Timeline
  let timeline = [];
  if (db.booking_status === 'Ditolak') {
    timeline = [
      { label: 'Booking Dibuat', done: true, date: formattedCreated },
      { label: 'Menunggu Konfirmasi', done: true },
      { label: 'Booking Ditolak', done: true, date: formattedUpdated },
    ];
  } else {
    timeline = [
      { label: 'Booking Dibuat', done: true, date: formattedCreated },
      { label: 'Menunggu Konfirmasi', done: true, date: db.booking_status !== 'Menunggu' ? formattedUpdated : undefined },
      { label: 'Jadwal Dikonfirmasi', done: db.booking_status === 'Dikonfirmasi' || db.booking_status === 'Selesai', date: (db.booking_status === 'Dikonfirmasi' || db.booking_status === 'Selesai') ? formattedUpdated : undefined },
      { label: 'Pemotretan & Selesai', done: db.booking_status === 'Selesai', date: db.booking_status === 'Selesai' ? formattedUpdated : undefined },
    ];
  }

  // Fallback to title/duration if packages relation exists
  const pkgTitle = db.packages?.title || "Paket Kustom";

  // Map service slug → display label (backward compat: null for old bookings)
  const SERVICE_LABELS: Record<string, string> = {
    'wisuda': 'Wisuda',
    'prewedding': 'Prewedding',
    'wedding': 'Wedding',
    'keluarga': 'Keluarga',
    'personal-branding': 'Personal Branding',
    'produk-umkm': 'Produk & UMKM',
    'korporat': 'Korporat',
    'event': 'Event',
  };
  const serviceType: string | null = db.service_type || null;
  const serviceLabel: string | null = serviceType ? (SERVICE_LABELS[serviceType] ?? serviceType) : null;
  const locationType: string | null = db.location_type || null;
  const locationName: string | null = db.location_name || db.location_type || null;
  const locationAddress: string | null = db.location_address || null;
  const locationNote: string | null = db.location_note || null;

  return {
    id: db.id, // Primary key for detail page URL linking
    user_id: db.user_id, // Keep user_id for authorization check
    customerName: db.customer_name || "",
    email: db.email || "",
    whatsapp: db.phone || "",
    package: pkgTitle,
    branch: "Frame Studio",
    date: formatIndonesianDate(db.booking_date),
    time: formatBookingTime(db.booking_time),
    people: 1,
    notes: db.notes || "",
    photographer: "-",
    price,
    priceRaw,
    dp,
    dpRaw,
    paymentStatus: db.payment_status as any, // Cast to any to allow DB values
    paymentMethod: db.payment_method || null,
    dpPercentage,
    remainingRaw,
    status: db.booking_status as any, // Cast to any to allow DB values
    timeline,
    adminNote: db.admin_note || null,
    bookingDateRaw: db.booking_date || "",
    bookingTimeRaw: db.booking_time || "",
    bookingCode: db.booking_code || "",
    paymentDeadline: db.payment_deadline || null,
    serviceType: serviceLabel,
    locationType,
    locationName,
    locationAddress,
    locationNote,
    duration: db.duration || db.packages?.duration || null,
  } as any;
}
