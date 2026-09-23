"use client";

import React, { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  Clock4,
  CheckCircle2,
  XCircle,
  Search,
  LayoutList,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Eye,
  User,
  Mail,
  Phone,
  FileText,
  Wallet,
  Camera,
  Loader2,
  Trash2,
  AlertCircle,
  MapPin,
  Package as PackageIcon,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';
import { createAdminGallery, getGalleryByBookingId } from '@/services/galleryService';
import { mapDbBookingToBooking } from '@/utils/bookingMapper';
import { createNotification } from '@/services/notificationService';
import { isCashPaymentMethod } from '@/constants/payment';
import {
  googleMapsCoordUrl,
  parseHomeServiceLocationNote,
} from '@/utils/distance';

// Define FilterTab matching real database values
type FilterTab = 'semua' | 'hari_ini' | 'Menunggu' | 'Dikonfirmasi' | 'Selesai' | 'Ditolak';

const TABS: { label: string; value: FilterTab }[] = [
  { label: 'Semua Booking',        value: 'semua' },
  { label: 'Booking Hari Ini',     value: 'hari_ini' },
  { label: 'Menunggu Konfirmasi',  value: 'Menunggu' },
  { label: 'Jadwal Dikonfirmasi',  value: 'Dikonfirmasi' },
  { label: 'Booking Selesai',      value: 'Selesai' },
  { label: 'Booking Ditolak',      value: 'Ditolak' },
];

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  'Menunggu':     { label: 'Menunggu',     className: 'bg-amber-50  text-amber-700  border border-amber-200' },
  'Dikonfirmasi': { label: 'Dikonfirmasi', className: 'bg-blue-50   text-blue-700   border border-blue-200'  },
  'Selesai':      { label: 'Selesai',      className: 'bg-green-50  text-green-700  border border-green-200' },
  'Ditolak':      { label: 'Ditolak',      className: 'bg-red-50    text-red-700    border border-red-200'   },
};

const PAYMENT_BADGE: Record<string, { label: string; className: string }> = {
  'Belum Bayar': { label: 'Belum Bayar', className: 'bg-red-50 text-red-700 border border-red-200' },
  'DP 50%':      { label: 'DP 50%',      className: 'bg-amber-50 text-amber-700 border border-amber-200' },
  'DP Dibayar':  { label: 'DP Dibayar',  className: 'bg-blue-50 text-blue-700 border border-blue-200' },
  'Lunas':       { label: 'Lunas',       className: 'bg-green-50 text-green-700 border border-green-200' },
};

const GALLERY_CATEGORY_OPTIONS = [
  { label: 'Wisuda', value: 'wisuda' },
  { label: 'Wedding', value: 'wedding' },
  { label: 'Pre-Wedding', value: 'prewedding' },
  { label: 'Family', value: 'family' },
  { label: 'Product', value: 'product' },
  { label: 'Corporate', value: 'corporate' },
] as const;

const getGalleryCategoryLabel = (value?: string | null) => {
  const normalized = String(value ?? '').trim().toLowerCase();
  const item = GALLERY_CATEGORY_OPTIONS.find((option) => option.value === normalized);
  return item?.label ?? 'Umum';
};

const getPaymentBadge = (status: string) => {
  return PAYMENT_BADGE[status] || {
    label: status || 'Belum Bayar',
    className: 'bg-gray-50 text-gray-700 border border-gray-200'
  };
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

export default function BookingManager() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FilterTab>('semua');
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [galleryMap, setGalleryMap] = useState<Record<string, { id: string } | null>>({});
  const [galleryForm, setGalleryForm] = useState({
    name: '',
    category: 'wedding',
    photographer: '',
    status: 'proses' as 'proses' | 'siap_diunduh' | 'selesai',
  });
  const [galleryFormError, setGalleryFormError] = useState<string | null>(null);
  const [isSubmittingGallery, setIsSubmittingGallery] = useState(false);
  const [showGalleryForm, setShowGalleryForm] = useState(false);

  // States for Admin Booking Deletion
  const [bookingToDelete, setBookingToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Fetch bookings data from Supabase without user_id filter
  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from("bookings")
        .select(`
          *,
          packages (
            title,
            price,
            duration
          )
        `)
        .order("created_at", { ascending: false });

      if (fetchError) {
        console.error("Gagal mengambil data booking:", fetchError);
        setError("Gagal memuat data booking.");
      } else {
        setBookings((data || []).map(mapDbBookingToBooking));
        setError(null);
      }
    } catch (err) {
      console.error("Unexpected error fetching bookings:", err);
      setError("Terjadi kesalahan saat memuat data.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const checkGalleryForBooking = async (bookingId: string) => {
    if (!bookingId) return null;
    const existing = await getGalleryByBookingId(bookingId);
    setGalleryMap((prev) => ({ ...prev, [bookingId]: existing }));
    return existing;
  };

  useEffect(() => {
    if (!selectedBooking) return;
    setGalleryFormError(null);
    setShowGalleryForm(false);
    checkGalleryForBooking(selectedBooking.id);
  }, [selectedBooking]);

  // Kunci scroll background saat modal terbuka
  useEffect(() => {
    if (selectedBooking || bookingToDelete) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow || 'unset';
      };
    }
  }, [selectedBooking, bookingToDelete]);

  const handleManageGallery = async () => {
    if (!selectedBooking) return;

    const existingGallery = await checkGalleryForBooking(selectedBooking.id);
    if (existingGallery) {
      router.push(`/admin/gallery/${existingGallery.id}`);
      return;
    }

    setGalleryForm({
      name: `${selectedBooking.customerName || 'Gallery'} - ${selectedBooking.package || 'Booking'}`,
      category: 'wedding',
      photographer: '',
      status: 'proses',
    });
    setGalleryFormError(null);
    setShowGalleryForm(true);
  };

  const handleCreateGallery = async () => {
    if (!selectedBooking) return;

    const trimmedName = galleryForm.name.trim();
    const trimmedCategory = galleryForm.category.trim();
    const trimmedPhotographer = galleryForm.photographer.trim();

    if (!trimmedName) {
      setGalleryFormError('Nama Gallery wajib diisi.');
      return;
    }

    if (!trimmedCategory) {
      setGalleryFormError('Kategori Gallery wajib diisi.');
      return;
    }

    setIsSubmittingGallery(true);
    setGalleryFormError(null);

    const existingGallery = await getGalleryByBookingId(selectedBooking.id);
    if (existingGallery) {
      setGalleryFormError('Booking ini sudah memiliki gallery.');
      setIsSubmittingGallery(false);
      return;
    }

    const result = await createAdminGallery({
      booking_id: selectedBooking.id,
      name: trimmedName,
      category: trimmedCategory,
      photographer: trimmedPhotographer || null,
      status: galleryForm.status,
    });

    if (!result.success || !result.data) {
      setGalleryFormError(result.error || 'Gagal membuat gallery.');
      setIsSubmittingGallery(false);
      return;
    }

    alert('Gallery berhasil dibuat.');
    setShowGalleryForm(false);
    setSelectedBooking(null);
    setIsSubmittingGallery(false);
    await fetchBookings();
    router.push(`/admin/gallery/${result.data.id}`);
  };

  // Update status booking in DB
  const handleUpdateStatus = async (bookingId: string, newStatus: 'Dikonfirmasi' | 'Ditolak') => {
    try {
      setIsUpdating(bookingId);
      const { error: updateError } = await supabase
        .from("bookings")
        .update({ booking_status: newStatus })
        .eq("id", bookingId);

      if (updateError) {
        console.error(`Gagal mengupdate status booking ke ${newStatus}:`, updateError);
        alert(`Gagal memperbarui status ke ${newStatus}. Silakan coba lagi.`);
      } else {
        // Refresh local bookings list
        const { data, error: fetchError } = await supabase
          .from("bookings")
          .select(`
            *,
            packages (
              title,
              price,
              duration
            )
          `)
          .order("created_at", { ascending: false });

        if (!fetchError && data) {
          const mapped = data.map(mapDbBookingToBooking);
          setBookings(mapped);
          
          // Create Notification
          const bookingTarget = mapped.find(b => b.id === bookingId);
          if (bookingTarget && bookingTarget.user_id) {
            await createNotification({
              userId: bookingTarget.user_id,
              bookingId: bookingId,
              title: newStatus === 'Dikonfirmasi' ? 'Booking dikonfirmasi' : 'Booking ditolak',
              message: newStatus === 'Dikonfirmasi' 
                ? 'Booking Anda telah dikonfirmasi oleh Frame Studio.' 
                : 'Booking Anda ditolak. Silakan periksa detail booking.',
              type: newStatus === 'Dikonfirmasi' ? 'booking_confirmed' : 'booking_rejected',
            });
          }

          // Update selected booking details state if it's currently open in modal
          if (selectedBooking && selectedBooking.id === bookingId) {
            const updatedItem = mapped.find(b => b.id === bookingId);
            if (updatedItem) {
              setSelectedBooking(updatedItem);
            }
          }
        }
      }
    } catch (err) {
      console.error("Unexpected error updating booking status:", err);
      alert("Terjadi kesalahan sistem saat memperbarui status.");
    } finally {
      setIsUpdating(null);
    }
  };

  // Delete booking function for Admin
  const handleConfirmDelete = async () => {
    if (!bookingToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      // 1. Dapatkan user session saat ini
      const { data: sessionData, error: authError } = await supabase.auth.getUser();
      const user = sessionData?.user;
      if (authError || !user) {
        setDeleteError('Anda harus login untuk menghapus booking.');
        return;
      }

      // 2. Verifikasi role user: apakah user adalah super_admin atau admin_transaksi
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profileError || !profile) {
        console.error('[Admin Delete Booking] Profile error:', profileError);
        setDeleteError('Gagal memverifikasi hak akses pengguna.');
        return;
      }

      if (profile.role !== 'super_admin' && profile.role !== 'admin_transaksi') {
        setDeleteError('Hanya admin yang memiliki hak akses untuk menghapus booking.');
        return;
      }

      // 3. Hapus data payment terkait terlebih dahulu
      const { error: paymentDeleteError } = await supabase
        .from('payments')
        .delete()
        .eq('booking_id', bookingToDelete.id);

      if (paymentDeleteError) {
        console.error('[Admin Delete Booking - Payments] Error:', paymentDeleteError);
        setDeleteError('Gagal menghapus data transaksi terkait.');
        return;
      }

      // 4. Hapus data booking dari database
      const { error: bookingDeleteError } = await supabase
        .from('bookings')
        .delete()
        .eq('id', bookingToDelete.id);

      if (bookingDeleteError) {
        console.error('[Admin Delete Booking - Bookings] Error:', bookingDeleteError);
        setDeleteError('Gagal menghapus data booking.');
        return;
      }

      // 5. Sukses
      alert('Booking berhasil dihapus.');
      setBookingToDelete(null);

      // Refresh list data booking
      await fetchBookings();
    } catch (err) {
      console.error('[Admin Delete Booking] Unexpected error:', err);
      setDeleteError('Terjadi kesalahan sistem saat menghapus booking.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Calculate statistics dynamically
  const stats = useMemo(() => {
    const total = bookings.length;
    const todayStr = new Date().toISOString().split('T')[0];
    const today = bookings.filter(b => b.bookingDateRaw === todayStr).length;
    const menunggu = bookings.filter(b => b.status === 'Menunggu').length;
    const selesai = bookings.filter(b => b.status === 'Selesai').length;
    return { total, today, menunggu, selesai };
  }, [bookings]);

  // Filter bookings based on activeTab and search text
  const filtered = useMemo(() => {
    return bookings.filter(b => {
      const matchTab =
        activeTab === 'semua' ? true :
        activeTab === 'hari_ini' ? b.bookingDateRaw === new Date().toISOString().split('T')[0] :
        b.status === activeTab;
      const q = search.trim().toLowerCase();
      const matchSearch =
        q === '' ||
        b.package.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.bookingCode.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [activeTab, search, bookings]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const statCards = [
    { label: 'Total Booking',        value: stats.total,    icon: LayoutList,   color: 'text-[#111827]', bg: 'bg-[#FAFAFA]' },
    { label: 'Booking Hari Ini',     value: stats.today,    icon: CalendarDays, color: 'text-blue-500',  bg: 'bg-blue-50' },
    { label: 'Menunggu Konfirmasi',  value: stats.menunggu, icon: Clock4,       color: 'text-[#D4AF37]', bg: 'bg-amber-50' },
    { label: 'Booking Selesai',      value: stats.selesai,  icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
  ];

  if (isLoading && bookings.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#FAFAFA]">
        <div className="text-center flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#111827] mb-4" />
          <p className="text-sm text-[#6B7280]">Memuat data booking Supabase...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-100 bg-red-50/50 p-8 text-center my-8">
        <p className="text-sm font-medium text-red-800">{error}</p>
        <button
          onClick={fetchBookings}
          className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-red-700"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {/* ── Statistik Cards ── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 shrink-0"
      >
        {statCards.map(s => (
          <motion.div
            key={s.label}
            variants={itemVariants}
            className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold text-[#6B7280] uppercase tracking-wider">{s.label}</p>
                <p className="mt-0.5 text-lg sm:text-xl font-bold text-[#111827]">{s.value}</p>
              </div>
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${s.bg} shrink-0`}>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Filter / Tab + Search ── */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between shrink-0"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map(tab => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setActiveTab(tab.value);
                setCurrentPage(1);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === tab.value
                  ? 'bg-[#111827] text-white shadow-sm'
                  : 'bg-white border border-[#E5E7EB] text-[#6B7280] hover:border-[#111827]/40 hover:text-[#111827]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-60 shrink-0">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]" />
          <Input
            placeholder="Cari customer, paket, kode..."
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="h-8 rounded-lg border-[#E5E7EB] bg-white pl-8 text-xs focus-visible:ring-[#D4AF37]"
          />
        </div>
      </motion.div>

      {/* ── Tabel Booking ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
        className="w-full rounded-xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden flex flex-col min-h-0"
      >
        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-275px)] min-h-[260px] w-full">
          <table className="w-full min-w-[880px] text-left text-xs text-[#6B7280]">
            <thead className="sticky top-0 z-10 bg-[#FAFAFA] border-b border-[#E5E7EB] text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
              <tr>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold">Kode Booking</th>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold">Customer</th>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold">Paket</th>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold">Tanggal</th>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold">Waktu</th>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold">Total Harga</th>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold">Status Booking</th>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold">Status Pembayaran</th>
                <th className="px-3.5 py-2 whitespace-nowrap font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {paginated.map((booking) => {
                const badge = STATUS_BADGE[booking.status] || {
                  label: booking.status,
                  className: 'bg-gray-50 text-gray-700 border border-gray-200'
                };
                const payBadge = getPaymentBadge(booking.paymentStatus);
                
                return (
                  <tr key={booking.id} className="transition-colors hover:bg-[#FAFAFA]/70">
                    <td className="whitespace-nowrap px-3.5 py-2 font-mono text-xs font-bold text-[#111827]">
                      {booking.bookingCode}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2 font-semibold text-[#111827]">
                      {booking.customerName}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2 text-[#374151] font-medium">{booking.package}</td>
                    <td className="whitespace-nowrap px-3.5 py-2 text-[#4B5563]">{booking.date}</td>
                    <td className="whitespace-nowrap px-3.5 py-2 text-[#4B5563]">{booking.time} WIB</td>
                    <td className="whitespace-nowrap px-3.5 py-2 font-bold text-[#111827]">{booking.price}</td>
                    <td className="whitespace-nowrap px-3.5 py-2">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}>
                        {booking.status === 'Ditolak' && <XCircle className="h-3 w-3" />}
                        {booking.status === 'Selesai' && <CheckCircle2 className="h-3 w-3" />}
                        {badge.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${payBadge.className}`}>
                        {payBadge.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        {booking.status === 'Menunggu' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(booking.id, 'Dikonfirmasi')}
                              disabled={isUpdating !== null}
                              className="inline-flex h-6 items-center gap-1 rounded bg-green-50 border border-green-200 px-2 text-[11px] font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50 transition-colors cursor-pointer"
                              title="Konfirmasi Booking"
                            >
                              <Check className="h-3 w-3" />
                              <span className="hidden xl:inline">Konfirmasi</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(booking.id, 'Ditolak')}
                              disabled={isUpdating !== null}
                              className="inline-flex h-6 items-center gap-1 rounded bg-red-50 border border-red-200 px-2 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 transition-colors cursor-pointer"
                              title="Tolak Booking"
                            >
                              <X className="h-3 w-3" />
                              <span className="hidden xl:inline">Tolak</span>
                            </button>
                          </>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(booking)}
                          className="inline-flex h-6 items-center gap-1 rounded bg-white border border-[#E5E7EB] px-2 text-[11px] font-medium text-[#4B5563] hover:border-[#111827]/40 hover:text-[#111827] transition-colors cursor-pointer"
                          title="Lihat Detail"
                        >
                          <Eye className="h-3 w-3 text-[#9CA3AF]" />
                          <span>Detail</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setBookingToDelete(booking);
                          }}
                          className="inline-flex h-6 items-center gap-1 rounded bg-white border border-red-200 px-2 text-[11px] font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Hapus Booking"
                        >
                          <Trash2 className="h-3 w-3 text-red-500" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAFAFA]">
              <Search className="h-4 w-4 text-[#D4AF37]" />
            </div>
            <p className="text-sm font-semibold text-[#111827]">Tidak ada booking ditemukan</p>
            <p className="max-w-sm text-xs text-[#9CA3AF]">
              Coba ubah tab filter atau kata kunci pencarian untuk melihat booking lainnya.
            </p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-[#E5E7EB] bg-white px-3.5 py-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#6B7280] shrink-0">
            <p className="text-[#9CA3AF]">
              Menampilkan <span className="font-semibold text-[#111827]">{(safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filtered.length)}</span> dari{" "}
              <span className="font-semibold text-[#111827]">{filtered.length}</span> booking
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                <span>Per halaman</span>
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-7 rounded border border-[#E5E7EB] bg-white px-2 text-xs text-[#111827] outline-none"
                >
                  {[10, 20, 30].map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Halaman sebelumnya"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded border border-[#E5E7EB] text-[#6B7280] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    aria-label={`Halaman ${page}`}
                    aria-current={safePage === page ? 'page' : undefined}
                    onClick={() => setCurrentPage(page)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded border px-1.5 text-xs font-semibold transition-colors ${
                      safePage === page
                        ? 'border-[#111827] bg-[#111827] text-white'
                        : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:bg-[#FAFAFA] hover:text-[#111827]'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Halaman berikutnya"
                  disabled={safePage === totalPages}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  className="flex h-7 w-7 items-center justify-center rounded border border-[#E5E7EB] text-[#6B7280] transition-colors hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* ── Modal Detail Booking ── */}
      <AnimatePresence>
        {selectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-[720px] max-h-[92vh] overflow-y-auto lg:overflow-visible flex flex-col rounded-xl border border-[#E5E7EB] bg-white shadow-xl"
            >
              {/* Header Modal */}
              <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 sm:px-6 py-3.5">
                <div>
                  <p className="font-mono text-xs text-[#6B7280]">{selectedBooking.bookingCode}</p>
                  <h3 className="text-base font-bold text-[#111827]">Detail Booking</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-lg p-1 text-[#9CA3AF] hover:bg-gray-100 hover:text-[#111827] transition-colors cursor-pointer"
                  title="Tutup"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Body Modal (Compact Administrative Layout) */}
              <div className="px-5 sm:px-6 py-3.5 space-y-3 text-xs">
                {/* ── 1. Data Customer ── */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
                    Data Customer
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-[#9CA3AF] block text-[11px]">Nama Pelanggan</span>
                      <p className="font-semibold text-[#111827] text-sm mt-0.5">{selectedBooking.customerName || '-'}</p>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[11px]">No. WhatsApp</span>
                      <p className="font-medium text-[#111827] mt-0.5">{selectedBooking.whatsapp || '-'}</p>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[11px]">Email</span>
                      <p className="font-medium text-[#111827] mt-0.5 truncate" title={selectedBooking.email}>
                        {selectedBooking.email || '-'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E5E7EB]" />

                {/* ── 2. Detail Booking ── */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
                    Detail Booking
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-[#9CA3AF] block text-[11px]">Paket Layanan</span>
                      <p className="font-semibold text-[#111827] mt-0.5">{selectedBooking.package}</p>
                      <p className="text-[11px] text-[#6B7280]">{selectedBooking.serviceType || 'Studio Session'}</p>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[11px]">Jadwal Sesi</span>
                      <p className="font-medium text-[#111827] mt-0.5">
                        {selectedBooking.date || '-'} {selectedBooking.time ? `• ${selectedBooking.time} WIB` : ''}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[11px]">Lokasi Layanan</span>
                      <p className="font-semibold text-[#111827] mt-0.5">
                        {selectedBooking.locationType || selectedBooking.locationName || 'Frame Studio'}
                        {selectedBooking.locationName && selectedBooking.locationName !== selectedBooking.locationType && (
                          <span className="text-[11px] text-[#6B7280] font-normal block mt-0.5">
                            {selectedBooking.locationName}
                          </span>
                        )}
                      </p>
                      {selectedBooking.locationAddress && (
                        <p className="text-[11px] text-[#4B5563] mt-0.5" title={selectedBooking.locationAddress}>
                          <span className="font-medium text-[#6B7280]">Alamat: </span>{selectedBooking.locationAddress}
                        </p>
                      )}
                      {selectedBooking.locationNote && (
                        <p className="text-[11px] text-[#4B5563] italic mt-0.5" title={selectedBooking.locationNote}>
                          <span className="font-medium text-[#6B7280] not-italic">Catatan Lokasi: </span>{selectedBooking.locationNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Info Box Khusus Cash - Home Service */}
                  {isCashPaymentMethod(selectedBooking.paymentMethod) && selectedBooking.locationType === 'Home Service' && (() => {
                    const homeMeta = parseHomeServiceLocationNote(selectedBooking.locationNote);
                    const mapsUrl = homeMeta.coords
                      ? googleMapsCoordUrl(homeMeta.coords.lat, homeMeta.coords.lon)
                      : null;
                    return (
                    <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                      <div className="flex items-center gap-1.5 font-bold text-amber-950 mb-1">
                        <MapPin className="h-3.5 w-3.5 text-[#C9A227]" />
                        <span>Informasi Layanan Home Service</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-2 border-t border-amber-200/80 text-[11.5px]">
                        <div>
                          <span className="text-[#6B7280] block text-[10px] uppercase font-semibold">Jarak dari Studio</span>
                          <p className="font-semibold text-[#111827] mt-0.5">
                            {homeMeta.distanceKm != null ? `${homeMeta.distanceKm} km` : 'Belum dihitung'}
                          </p>
                        </div>
                        <div>
                          <span className="text-[#6B7280] block text-[10px] uppercase font-semibold">Status Radius</span>
                          <p className={`font-semibold mt-0.5 ${
                            homeMeta.isWithinRadius === true
                              ? 'text-green-700'
                              : homeMeta.isWithinRadius === false
                                ? 'text-amber-700'
                                : 'text-[#111827]'
                          }`}>
                            {homeMeta.isWithinRadius === true
                              ? 'Home Service GRATIS'
                              : homeMeta.isWithinRadius === false
                                ? 'Di luar radius gratis 5 km'
                                : '—'}
                          </p>
                        </div>
                      </div>
                      {mapsUrl && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 font-semibold text-[#C9A227] hover:underline"
                        >
                          Lihat Lokasi Customer →
                        </a>
                      )}
                    </div>
                    );
                  })()}
                </div>

                <div className="border-t border-[#E5E7EB]" />

                {/* ── 3. Status & Pembayaran ── */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
                    Status & Pembayaran
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-2.5">
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-semibold">Status Booking</span>
                      <span className={`inline-flex items-center mt-1 rounded px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[selectedBooking.status]?.className || 'bg-gray-50 text-gray-700'}`}>
                        {STATUS_BADGE[selectedBooking.status]?.label || selectedBooking.status}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-semibold">Pembayaran</span>
                      <span className={`inline-flex items-center mt-1 rounded px-2 py-0.5 text-[11px] font-semibold ${getPaymentBadge(selectedBooking.paymentStatus).className}`}>
                        {getPaymentBadge(selectedBooking.paymentStatus).label}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-semibold">Total Harga</span>
                      <p className="font-bold text-[#111827] mt-1">{selectedBooking.price}</p>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-semibold">DP Dibayar</span>
                      <p className="font-semibold text-[#111827] mt-1">{selectedBooking.dp || 'Rp 0'}</p>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-semibold">Sisa Tagihan</span>
                      <p className="font-semibold text-[#111827] mt-1">
                        Rp {(selectedBooking.remainingRaw ?? Math.max(0, selectedBooking.priceRaw - selectedBooking.dpRaw)).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#9CA3AF] block text-[10px] uppercase font-semibold">Metode</span>
                      <p className="font-semibold text-[#111827] mt-1 truncate">{selectedBooking.paymentMethod || '-'}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E5E7EB]" />

                {/* ── 4. Catatan & Gallery Booking ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
                      Catatan Pelanggan
                    </h4>
                    <p className="text-[#4B5563] text-xs leading-relaxed bg-[#F9FAFB] p-2 rounded-lg border border-[#E5E7EB]">
                      {selectedBooking.notes || "Tidak ada catatan khusus dari pelanggan."}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
                      Gallery Booking
                    </h4>
                    <div className="flex items-center justify-between p-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]">
                      <div>
                        <p className="font-semibold text-[#111827] text-xs">
                          {galleryMap[selectedBooking.id] ? 'Gallery Tersedia' : 'Belum Dibuat'}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          {galleryMap[selectedBooking.id] ? 'Foto sesi siap dikelola' : 'Album foto belum dihubungkan'}
                        </p>
                      </div>
                      {galleryMap[selectedBooking.id] ? (
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/gallery/${galleryMap[selectedBooking.id]?.id}`)}
                          className="rounded bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#111827]/90 transition-colors cursor-pointer"
                        >
                          Buka Gallery
                        </button>
                      ) : (
                        !showGalleryForm && (
                          <button
                            type="button"
                            onClick={handleManageGallery}
                            className="rounded border border-[#D4AF37] bg-amber-50/70 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
                          >
                            + Buat Gallery
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Form Buat Gallery jika dibuka */}
                {showGalleryForm && (
                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-2.5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-[#111827] text-xs">Form Buat Gallery Baru</span>
                      <button
                        type="button"
                        onClick={() => { setShowGalleryForm(false); setGalleryFormError(null); }}
                        className="text-xs text-[#6B7280] hover:text-[#111827] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <label className="text-[10px] font-semibold text-[#6B7280] block mb-0.5">Nama Gallery</label>
                        <Input
                          value={galleryForm.name}
                          onChange={(e) => setGalleryForm((prev) => ({ ...prev, name: e.target.value }))}
                          className="h-7 rounded bg-white text-xs border-[#E5E7EB]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#6B7280] block mb-0.5">Fotografer</label>
                        <Input
                          value={galleryForm.photographer}
                          onChange={(e) => setGalleryForm((prev) => ({ ...prev, photographer: e.target.value }))}
                          placeholder="Nama fotografer..."
                          className="h-7 rounded bg-white text-xs border-[#E5E7EB]"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#6B7280] block mb-0.5">Kategori</label>
                        <select
                          value={galleryForm.category}
                          onChange={(e) => setGalleryForm((prev) => ({ ...prev, category: e.target.value }))}
                          className="h-7 w-full rounded border border-[#E5E7EB] bg-white px-2 text-xs text-[#111827] outline-none"
                        >
                          {GALLERY_CATEGORY_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold text-[#6B7280] block mb-0.5">Status</label>
                        <select
                          value={galleryForm.status}
                          onChange={(e) => setGalleryForm((prev) => ({ ...prev, status: e.target.value as 'proses' | 'siap_diunduh' | 'selesai' }))}
                          className="h-7 w-full rounded border border-[#E5E7EB] bg-white px-2 text-xs text-[#111827] outline-none"
                        >
                          <option value="proses">Proses</option>
                          <option value="siap_diunduh">Siap Diunduh</option>
                          <option value="selesai">Selesai</option>
                        </select>
                      </div>
                    </div>
                    {galleryFormError && (
                      <p className="mt-1.5 text-xs text-red-600 font-medium">{galleryFormError}</p>
                    )}
                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => { setShowGalleryForm(false); setGalleryFormError(null); }}
                        className="rounded border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs text-[#6B7280] hover:bg-gray-50 cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleCreateGallery}
                        disabled={isSubmittingGallery}
                        className="rounded bg-[#111827] px-3 py-1 text-xs font-semibold text-white hover:bg-[#111827]/90 disabled:opacity-60 flex items-center gap-1 cursor-pointer"
                      >
                        {isSubmittingGallery ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Simpan Gallery'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2 border-t border-[#E5E7EB] bg-[#F9FAFB] px-5 sm:px-6 py-3 rounded-b-xl">
                {selectedBooking.status === 'Menunggu' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'Ditolak')}
                      disabled={isUpdating !== null}
                      className="rounded border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                    >
                      Tolak
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'Dikonfirmasi')}
                      disabled={isUpdating !== null}
                      className="rounded bg-green-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50 cursor-pointer"
                    >
                      Konfirmasi
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="rounded border border-[#E5E7EB] bg-white px-4 py-1.5 text-xs font-semibold text-[#4B5563] hover:bg-gray-100 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Modal Konfirmasi Hapus Admin ── */}
      <AnimatePresence>
        {bookingToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl sm:rounded-3xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
                  <Trash2 className="h-7 w-7 text-red-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#111827]">Hapus Booking</h3>
                  
                  {/* WARNING INFO IF THE BOOKING IS ACTIVE OR PAID */}
                  {(bookingToDelete.status === 'Menunggu' || 
                    bookingToDelete.paymentStatus === 'Belum Bayar' || 
                    bookingToDelete.paymentStatus === 'Lunas') ? (
                    <p className="mt-2 text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-left leading-relaxed">
                      Booking ini masih aktif atau memiliki transaksi pembayaran. Pastikan Anda benar-benar ingin menghapusnya.
                    </p>
                  ) : (
                    <p className="mt-2 text-sm text-[#6B7280]">
                      Apakah Anda yakin ingin menghapus booking ini?
                    </p>
                  )}
                  
                  <p className="mt-3 text-sm font-semibold text-[#111827] bg-[#FAFAFA] border border-[#E5E7EB] rounded-xl px-3 py-2">
                    {bookingToDelete.bookingCode} — {bookingToDelete.customerName} ({bookingToDelete.package})
                  </p>
                </div>

                {deleteError && (
                  <div className="w-full flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 text-left">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>{deleteError}</span>
                  </div>
                )}

                <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => { setBookingToDelete(null); setDeleteError(null); }}
                    className="flex-1 h-11 rounded-xl border border-[#E5E7EB] px-4 text-sm font-semibold text-[#6B7280] hover:bg-[#FAFAFA] bg-white disabled:opacity-50 cursor-pointer"
                  >
                    Tidak
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={handleConfirmDelete}
                    className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menghapus...
                      </>
                    ) : 'Ya, Hapus'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
