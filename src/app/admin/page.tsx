import React from 'react';
import { supabase } from '@/lib/supabase';
import AdminStatCards from '@/components/admin/dashboard/AdminStatCards';
import TodayBookings from '@/components/admin/dashboard/TodayBookings';
import BookingCalendar from '@/components/admin/dashboard/BookingCalendar';
import RecentBookingsTable from '@/components/admin/dashboard/RecentBookingsTable';
import RecentPayments from '@/components/admin/dashboard/RecentPayments';
import RecentActivities from '@/components/admin/dashboard/RecentActivities';

export const metadata = {
  title: "Dashboard Admin | Frame Studio",
  description: "Panel administrasi Frame Studio.",
};

export default async function AdminDashboardPage() {
  // 1. Fetch total customer
  const { count: totalCustomer } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'customer');

  // 2. Fetch total booking
  const { count: totalBooking } = await supabase
    .from('bookings')
    .select('*', { count: 'exact', head: true });

  // 3. Fetch booking menunggu
  const { count: bookingMenunggu } = await supabase
    .from('bookings')
    .select('*', { count: 'exact', head: true })
    .eq('booking_status', 'Menunggu');

  // 4. Fetch pendapatan aktual dari transaksi pembayaran yang berhasil (DP & Pelunasan)
  const { data: paymentsData } = await supabase
    .from('payments')
    .select('amount, payment_status')
    .in('payment_status', ['settlement', 'capture', 'lunas', 'Lunas', 'Settlement', 'Capture']);

  const SUCCESS_PAYMENT_STATUSES = ['lunas', 'settlement', 'capture'];
  const totalPendapatan = (paymentsData || [])
    .filter((row) => SUCCESS_PAYMENT_STATUSES.includes((row.payment_status || '').toLowerCase()))
    .reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

  // 5. Fetch recent payments dengan relasi bookings & packages
  const { data: recentPaymentsData } = await supabase
    .from('payments')
    .select(`
      id,
      amount,
      payment_status,
      created_at,
      bookings (
        customer_name,
        packages (
          title
        )
      )
    `)
    .order('created_at', { ascending: false })
    .limit(5);

  // Normalisasi data: Supabase mengembalikan relasi sebagai array.
  // Ambil elemen pertama dari bookings & packages agar sesuai tipe komponen.
  const recentPayments = (recentPaymentsData || []).map((p) => {
    const rawBooking = Array.isArray(p.bookings) ? (p.bookings[0] ?? null) : (p.bookings ?? null);
    const rawPackage = rawBooking
      ? Array.isArray(rawBooking.packages) ? (rawBooking.packages[0] ?? undefined) : (rawBooking.packages ?? undefined)
      : undefined;
    return {
      id: p.id as string,
      amount: p.amount as number,
      payment_status: p.payment_status as string,
      created_at: p.created_at as string,
      bookings: rawBooking
        ? { customer_name: rawBooking.customer_name as string, packages: rawPackage ? { title: rawPackage.title as string } : undefined }
        : undefined,
    };
  });

  const stats = {
    totalCustomer: totalCustomer || 0,
    totalBooking: totalBooking || 0,
    bookingMenunggu: bookingMenunggu || 0,
    totalPendapatan
  };

  return (
    <div className="flex flex-col gap-6 pb-12 pt-2">
      {/* SECTION 1: Overview Statistik */}
      <section>
        <AdminStatCards stats={stats} />
      </section>

      {/* SECTION 2: Dua Kolom (Tabel Kiri, Kalender Kanan) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3 xl:grid-cols-4">
        <div className="lg:col-span-2 xl:col-span-3">
          <TodayBookings />
        </div>
        <div className="lg:col-span-1 xl:col-span-1">
          <BookingCalendar />
        </div>
      </section>

      {/* SECTION 3: Tiga Card Bawah */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <RecentBookingsTable />
        </div>
        <div className="lg:col-span-1">
          <RecentPayments payments={recentPayments} />
        </div>
        <div className="lg:col-span-1">
          <RecentActivities />
        </div>
      </section>
    </div>
  );
}
