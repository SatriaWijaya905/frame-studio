import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createNotification } from '@/services/notificationService';

// ── Supabase server client ────────────────────────────────────────────────────
function createServerSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  return createClient(supabaseUrl, supabaseKey);
}

/**
 * POST /api/booking/expire
 *
 * Endpoint yang dipanggil oleh frontend ketika countdown timer mencapai 00:00.
 * Memvalidasi bahwa deadline benar-benar sudah lewat di database (server-side),
 * lalu mengupdate booking_status menjadi 'expired'.
 *
 * PENTING: Tidak mengubah booking yang sudah 'Lunas' atau 'Dikonfirmasi'.
 *
 * Body: { bookingId: string }
 * Auth: Bearer token dari Supabase Auth (header Authorization)
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Parse request body
    let body: { bookingId?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Request body tidak valid.' },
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

    // 2. Autentikasi user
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
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return NextResponse.json(
          { error: 'Anda harus login terlebih dahulu.' },
          { status: 401 }
        );
      }
      userId = user.id;
    }

    // 3. Ambil booking dari database dan validasi kepemilikan
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .eq('user_id', userId) // Keamanan: hanya bisa expire booking sendiri
      .single();

    if (bookingError || !booking) {
      return NextResponse.json(
        { error: 'Booking tidak ditemukan atau bukan milik Anda.' },
        { status: 404 }
      );
    }

    if (
      booking.booking_details &&
      typeof booking.booking_details === 'object' &&
      booking.booking_details.subjectPricingStatus === 'admin_confirmation'
    ) {
      return NextResponse.json(
        {
          success: false,
          status: 'Menunggu Konfirmasi Harga',
          message: 'Booking tidak kedaluwarsa sebelum admin mengonfirmasi harga final.',
        },
        { status: 409 },
      );
    }

    // 4. Guard: jangan expire booking yang sudah dibayar atau sudah dikonfirmasi
    if (
      booking.payment_status === 'Lunas' ||
      booking.booking_status === 'Dikonfirmasi' ||
      booking.booking_status === 'Selesai' ||
      booking.booking_status === 'expired'
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Booking tidak dapat diexpire.',
          reason: `Status: ${booking.booking_status}, Payment: ${booking.payment_status}`,
        },
        { status: 422 }
      );
    }

    // 5. Validasi server-side: pastikan payment_deadline benar-benar sudah lewat
    // PENTING: Ini adalah source of truth, bukan countdown di browser
    if (!booking.payment_deadline) {
      return NextResponse.json(
        {
          success: false,
          message: 'Booking ini tidak memiliki payment deadline.',
        },
        { status: 422 }
      );
    }

    const deadlineTime = new Date(booking.payment_deadline).getTime();
    const nowTime = Date.now();

    if (deadlineTime > nowTime) {
      // Deadline belum lewat — tolak request (mungkin frontend out-of-sync)
      const remainingMs = deadlineTime - nowTime;
      return NextResponse.json(
        {
          success: false,
          message: 'Payment deadline belum habis.',
          remainingMs,
        },
        { status: 422 }
      );
    }

    // 6. Update booking_status menjadi 'expired'
    // Slot akan otomatis dilepas karena RPC availability sudah diupdate
    const { error: updateError } = await supabase
      .from('bookings')
      .update({
        booking_status: 'expired',
        updated_at: new Date().toISOString(),
      })
      .eq('id', bookingId)
      .eq('user_id', userId); // Double-check ownership

    if (updateError) {
      console.error('[Expire Booking] Error updating status:', updateError);
      return NextResponse.json(
        { error: 'Gagal mengupdate status booking.' },
        { status: 500 }
      );
    }

    console.log(`[Expire Booking] Booking ${bookingId} berhasil diexpire. Slot dilepas.`);

    // Create Notification Booking Kedaluwarsa
    await createNotification(
      {
        userId: userId,
        bookingId: bookingId,
        title: 'Booking kedaluwarsa',
        message: 'Waktu pembayaran telah habis. Booking Anda telah kedaluwarsa.',
        type: 'booking_expired',
      },
      supabase
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Booking telah expired. Slot dilepaskan.',
        bookingId,
      },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('[Expire Booking] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server.' },
      { status: 500 }
    );
  }
}
