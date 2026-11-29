import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

import { createNotification } from '@/services/notificationService';
import { calculatePaymentBreakdown, isCashPaymentMethod } from '@/constants/payment';
import { persistPaymentBeforeReturningToken } from './paymentPersistence';
import { resolveBookingPaymentReadiness } from '@/utils/bookingPaymentReadiness';
function createServerSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  return createClient(supabaseUrl, supabaseKey);
}

// ── Generate payment code unik ────────────────────────────────────────────────
function generatePaymentCode(bookingCode: string): string {
  const timestamp = Date.now();
  // Format: PAY-BK20260811-1234-1723345678901
  return `PAY-${bookingCode}-${timestamp}`;
}

// ── POST /api/payment/create ──────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    // 1. Parse request body
    let body: { bookingId?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Request body tidak valid (harus JSON).' },
        { status: 400 }
      );
    }

    const { bookingId } = body;
    if (!bookingId) {
      return NextResponse.json(
        { error: 'bookingId wajib diisi.' },
        { status: 400 }
      );
    }

    // 3. Ambil user aktif dari Supabase Auth menggunakan token dari header Authorization
    const authHeader = request.headers.get('Authorization');
    const supabase = createServerSupabaseClient();

    let userId: string;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);
      if (authError || !user) {
        return NextResponse.json(
          { error: 'Anda harus login terlebih dahulu.' },
          { status: 401 }
        );
      }
      userId = user.id;
    } else {
      // Fallback: coba dari cookie/session
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return NextResponse.json(
          { error: 'Anda harus login terlebih dahulu.' },
          { status: 401 }
        );
      }
      userId = user.id;
    }

    // 4. Ambil booking berdasarkan bookingId DAN user_id (validasi kepemilikan)
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select(`
        *,
        packages (
          title,
          price
        )
      `)
      .eq('id', bookingId)
      .eq('user_id', userId)  // WAJIB: pastikan booking milik user yang login
      .single();

    if (bookingError || !booking) {
      return NextResponse.json(
        { error: 'Booking tidak ditemukan atau bukan milik Anda.' },
        { status: 404 }
      );
    }

    const paymentReadiness = resolveBookingPaymentReadiness(booking);
    if (!paymentReadiness.ready) {
      return NextResponse.json(
        {
          error: paymentReadiness.reason,
          status: paymentReadiness.waitingForPriceConfirmation
            ? "Menunggu Konfirmasi Harga"
            : "Harga Belum Siap",
        },
        { status: 409 },
      );
    }

    if (isCashPaymentMethod(booking.payment_method)) {
      return NextResponse.json(
        { error: 'Booking Cash tidak menggunakan pembayaran Midtrans.' },
        { status: 422 }
      );
    }

    if (
      booking.location_type === 'Outdoor' &&
      (booking.schedule_status === 'pending' || booking.schedule_status === 'rejected')
    ) {
      return NextResponse.json(
        { error: 'Pembayaran tersedia setelah jadwal outdoor disetujui Admin Transaksi.' },
        { status: 422 }
      );
    }

    // 5. Validasi: booking harus masih aktif (tidak dibatalkan, ditolak, selesai, atau expired)
    if (
      booking.booking_status === 'Dibatalkan' ||
      booking.booking_status === 'dibatalkan' ||
      booking.booking_status === 'Ditolak' ||
      booking.booking_status === 'Selesai' ||
      booking.booking_status === 'expired'
    ) {
      return NextResponse.json(
        {
          error: 'Booking ini tidak dapat dibayar.',
          detail: `Status booking saat ini: ${booking.booking_status}`,
        },
        { status: 422 }
      );
    }

    // 5.1. Validasi: cek apakah payment_deadline sudah terlewat (dan belum lunas)
    if (
      booking.payment_deadline &&
      booking.payment_status !== 'Lunas' &&
      new Date(booking.payment_deadline) < new Date()
    ) {
      // Update status booking menjadi expired secara otomatis
      await supabase
        .from('bookings')
        .update({
          booking_status: 'expired',
          updated_at: new Date().toISOString(),
        })
        .eq('id', bookingId);

      return NextResponse.json(
        {
          error: 'Batas waktu pembayaran telah habis.',
          detail: 'Booking ini telah kedaluwarsa karena melewati batas waktu pembayaran. Silakan buat booking baru.',
        },
        { status: 422 }
      );
    }

    // 5.2. Validasi: booking harus belum dibayar, pending, atau pembayaran sebelumnya gagal
    if (
      booking.payment_status !== 'Belum Bayar' &&
      booking.payment_status !== 'pending' &&
      booking.payment_status !== 'Gagal'
    ) {
      return NextResponse.json(
        {
          error: 'Booking ini tidak dapat dibayar.',
          detail: `Status pembayaran saat ini: ${booking.payment_status}`,
        },
        { status: 422 }
      );
    }

    // 6. Pastikan total_price valid
    const grossAmount = Number(
      booking.dp_amount ?? calculatePaymentBreakdown(booking.total_price).dpAmount
    );
    if (!grossAmount || grossAmount <= 0) {
      return NextResponse.json(
        { error: 'Harga booking tidak valid.' },
        { status: 422 }
      );
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey || serverKey.trim() === '') {
      console.error('[Payment Error] MIDTRANS_SERVER_KEY belum diisi di environment variables.');
      return NextResponse.json(
        {
          error: 'Pembayaran sedang dipersiapkan. Silakan coba kembali setelah layanan pembayaran aktif.',
        },
        { status: 503 }
      );
    }

    // 7. Reuse existing active payment untuk mencegah duplicate payment pada same booking
    const { data: existingPayment, error: existingPaymentError } = await supabase
      .from('payments')
      .select('id, payment_code, payment_status, transaction_id')
      .eq('booking_id', bookingId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingPaymentError) {
      console.error('[Payment] Gagal mengecek payment existing:', existingPaymentError);
      return NextResponse.json(
        { error: 'Gagal memeriksa data pembayaran. Silakan coba kembali.' },
        { status: 500 }
      );
    }

    const shouldReuseExistingPayment =
      existingPayment &&
      (
        existingPayment.payment_status === 'pending' ||
        existingPayment.payment_status === 'Belum Bayar' ||
        existingPayment.payment_status === 'Gagal' ||
        existingPayment.payment_status === 'failed' ||
        existingPayment.payment_status === 'failure' ||
        existingPayment.payment_status === 'cancel' ||
        existingPayment.payment_status === 'deny' ||
        existingPayment.payment_status === 'expire'
      );

    const paymentCode = shouldReuseExistingPayment
      ? existingPayment.payment_code
      : generatePaymentCode(booking.booking_code);

    // 8. Buat transaksi Midtrans Snap
    // Menggunakan dynamic import untuk menghindari error jika package tidak ada
    let snapToken: string;
    let transactionId: string | null = null;

    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const midtransClient = require('midtrans-client');

      const snap = new midtransClient.Snap({
        isProduction: false, // Ganti ke true untuk production
        serverKey: serverKey,
      });

      const parameter = {
        transaction_details: {
          order_id: paymentCode,
          gross_amount: Math.round(grossAmount), // Midtrans butuh integer
        },
        customer_details: {
          first_name: booking.customer_name,
          email: booking.email,
          phone: booking.phone,
        },
        item_details: [
          {
            id: booking.package_id,
            price: Math.round(grossAmount),
            quantity: 1,
            name: booking.packages?.title || 'Paket Fotografi',
          },
        ],
        callbacks: {
          finish: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/dashboard/booking/${bookingId}`,
        },
      };

      const midtransResponse = await snap.createTransaction(parameter);
      snapToken = midtransResponse.token;
      transactionId = midtransResponse?.transaction_id || null;

    } catch (midtransError: unknown) {
      console.error('[Payment] Midtrans error:', midtransError);

      // Cek apakah error karena key tidak valid (bukan karena kode)
      const errMsg =
        midtransError instanceof Error
          ? midtransError.message
          : String(midtransError);

      if (
        errMsg.includes('401') ||
        errMsg.includes('Unauthorized') ||
        errMsg.includes('Access denied')
      ) {
        return NextResponse.json(
          {
            error: 'Midtrans Server Key tidak valid.',
            detail: 'Periksa kembali nilai MIDTRANS_SERVER_KEY di .env.local',
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          error: 'Gagal membuat transaksi pembayaran.',
          detail: errMsg,
        },
        { status: 500 }
      );
    }

    // 9. Simpan payment terlebih dahulu; token tidak boleh diteruskan jika gagal.
    const paymentPersistence = await persistPaymentBeforeReturningToken(
      snapToken,
      {
        booking_id: bookingId,
        payment_code: paymentCode,
        amount: grossAmount,
        payment_method: null,
        payment_status: 'pending',
        transaction_id: transactionId,
        paid_at: null,
      },
      shouldReuseExistingPayment && existingPayment ? existingPayment.id : null,
      {
        insert: async (payment) => {
          const { error } = await supabase.from('payments').insert(payment);
          return { error };
        },
        update: async (id, payment) => {
          const { error } = await supabase
            .from('payments')
            .update({ ...payment, updated_at: new Date().toISOString() })
            .eq('id', id);
          return { error };
        },
      }
    );

    if (!paymentPersistence.success) {
      console.error(
        `[Payment] Gagal ${paymentPersistence.operation === 'insert' ? 'menyimpan' : 'memperbarui'} payment:`,
        paymentPersistence.error
      );
      return NextResponse.json(
        { error: 'Gagal menyimpan data pembayaran. Silakan coba kembali.' },
        { status: 500 }
      );
    }

    if (paymentPersistence.operation === 'insert') {
      await createNotification(
        {
          userId: booking.user_id,
          bookingId: bookingId,
          title: 'Menunggu pembayaran',
          message: 'Booking Anda menunggu pembayaran. Segera lakukan pembayaran sebelum batas waktu berakhir.',
          type: 'pending_payment',
        },
        supabase
      );
    }

    // 10. Return snap token ke frontend (JANGAN return server key)
    return NextResponse.json(
      {
        success: true,
        token: paymentPersistence.token,
        paymentCode: paymentCode
      },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('[Payment] Unexpected server error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
