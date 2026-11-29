import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type {
  MidtransNotification,
  MidtransTransactionStatus,
} from '@/types/payment';
import { midtransStatusToBookingPaymentStatus } from '@/types/payment';
import { createNotification } from '@/services/notificationService';
import { isSettlementPaymentCode } from '@/utils/paymentTransactions';

// ── Buat Supabase client server-side ──────────────────────────────────────────
function createServerSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  return createClient(supabaseUrl, supabaseKey);
}

// ── Verifikasi signature key dari Midtrans ────────────────────────────────────
// Format: SHA512(order_id + status_code + gross_amount + server_key)
async function verifySignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string,
  receivedSignature: string
): Promise<boolean> {
  try {
    const rawString = `${orderId}${statusCode}${grossAmount}${serverKey}`;
    const encoder = new TextEncoder();
    const data = encoder.encode(rawString);
    const hashBuffer = await crypto.subtle.digest('SHA-512', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    return hashHex.toLowerCase() === receivedSignature.toLowerCase();
  } catch {
    return false;
  }
}

// ── POST /api/payment/notification ───────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    // 1. Parse notification body dari Midtrans
    let notification: MidtransNotification;
    try {
      notification = await request.json();
    } catch {
      console.error('[Webhook Error] Gagal melakukan parsing JSON payload.');
      return NextResponse.json(
        { error: 'Body notification tidak valid.' },
        { status: 400 }
      );
    }

    const {
      order_id,
      transaction_status,
      transaction_id,
      gross_amount,
      status_code,
      signature_key,
      payment_type,
    } = notification;

    console.log(`[Webhook Received] order_id: ${order_id}, status: ${transaction_status}, gross_amount: ${gross_amount}, status_code: ${status_code}`);

    if (!order_id || !transaction_status || !transaction_id || !signature_key || !gross_amount || !status_code) {
      console.warn('[Webhook Warning] Parameter notification tidak lengkap.');
      return NextResponse.json(
        { error: 'Notification tidak lengkap.' },
        { status: 400 }
      );
    }

    // 2. Verifikasi signature key (security check)
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey || serverKey.trim() === '') {
      console.error('[Webhook Error] MIDTRANS_SERVER_KEY tidak terkonfigurasi di environment variables.');
      return NextResponse.json(
        { error: 'Layanan pembayaran belum dikonfigurasi.' },
        { status: 503 }
      );
    }

    const isSignatureValid = await verifySignature(
      order_id,
      status_code,
      gross_amount,
      serverKey,
      signature_key
    );

    if (!isSignatureValid) {
      console.warn(`[Webhook Warning] Signature tidak valid untuk order_id: ${order_id}`);
      return NextResponse.json(
        { error: 'Signature tidak valid.' },
        { status: 401 }
      );
    }

    // 3. Cari payment record berdasarkan payment_code (= order_id Midtrans)
    const supabase = createServerSupabaseClient();

    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('id, booking_id, payment_code, amount, payment_status, transaction_id, bookings(user_id, payment_status)')
      .eq('payment_code', order_id)
      .single();

    if (paymentError) {
      if (paymentError.code === 'PGRST116') {
        console.error(`[Webhook Error] Payment tidak ditemukan untuk order_id (payment_code): ${order_id}`);
        return NextResponse.json(
          { error: 'Payment tidak ditemukan.' },
          { status: 404 }
        );
      }
      console.error('[Webhook Error] Gagal mencari payment di database:', paymentError);
      return NextResponse.json(
        { error: 'Terjadi kesalahan pada database.' },
        { status: 500 }
      );
    }

    if (!payment) {
      console.error(`[Webhook Error] Payment tidak ditemukan untuk order_id: ${order_id}`);
      return NextResponse.json(
        { error: 'Payment tidak ditemukan.' },
        { status: 404 }
      );
    }

    // 4. Tentukan status baru berdasarkan transaction_status Midtrans
    const midtransStatus = transaction_status as MidtransTransactionStatus;
    const isSettlement = isSettlementPaymentCode(payment.payment_code);
    const bookingsData = payment.bookings as unknown as
      | { user_id: string | null; payment_status: string | null }[]
      | { user_id: string | null; payment_status: string | null }
      | null;
    const relatedBooking = Array.isArray(bookingsData) ? bookingsData[0] : bookingsData;
    const isSuccessful = midtransStatus === 'settlement' || midtransStatus === 'capture';

    if (
      isSuccessful &&
      (!Number.isSafeInteger(Number(payment.amount)) ||
        Number(payment.amount) !== Number(gross_amount))
    ) {
      console.error(`[Webhook Error] Nominal pembayaran tidak sesuai untuk payment ${payment.id}.`);
      return NextResponse.json({ error: 'Nominal transaksi tidak sesuai.' }, { status: 422 });
    }

    if (
      payment.payment_status === midtransStatus &&
      (payment.transaction_id === transaction_id || !transaction_id)
    ) {
      if (isSettlement && isSuccessful) {
        const { error: bookingError } = await supabase
          .from('bookings')
          .update({ payment_status: 'Lunas', updated_at: new Date().toISOString() })
          .eq('id', payment.booking_id);
        if (bookingError) {
          console.error('[Webhook Error] Gagal menyinkronkan booking lunas:', bookingError);
          return NextResponse.json({ error: 'Gagal memperbarui status booking.' }, { status: 500 });
        }
      }
      console.log(`[Webhook] Skip duplicate notification for payment ${payment.id}, status ${midtransStatus}`);
      return NextResponse.json({
        success: true,
        message: 'Notification already processed.',
        orderId: order_id,
        status: midtransStatus,
        skipped: true,
      }, { status: 200 });
    }

    // 5. Update tabel payments
    const paymentUpdateData: Record<string, unknown> = {
      payment_status: midtransStatus,
      transaction_id: transaction_id || null,
      payment_method: payment_type || null,
      updated_at: new Date().toISOString(),
    };

    // Jika pembayaran berhasil → catat paid_at
    if (midtransStatus === 'settlement' || midtransStatus === 'capture') {
      paymentUpdateData.paid_at = new Date().toISOString();
    } else {
      paymentUpdateData.paid_at = null;
    }

    const { error: updatePaymentError } = await supabase
      .from('payments')
      .update(paymentUpdateData)
      .eq('id', payment.id);

    if (updatePaymentError) {
      console.error(`[Webhook Error] Gagal update payments untuk id ${payment.id}:`, updatePaymentError);
      return NextResponse.json(
        { error: 'Gagal memperbarui data pembayaran.' },
        { status: 500 }
      );
    }

    console.log(`[Webhook Success] Payment ${payment.id} updated with status: ${midtransStatus}`);

    // 6. Update tabel bookings.payment_status
    if (isSuccessful) {
      const bookingPaymentStatus = isSettlement
        ? 'Lunas'
        : relatedBooking?.payment_status === 'Lunas' ? 'Lunas' : 'DP Dibayar';
      const { error: updateBookingError } = await supabase
        .from('bookings')
        .update({
          payment_status: bookingPaymentStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.booking_id);

      if (updateBookingError) {
        console.error(`[Webhook Error] Gagal update booking ${payment.booking_id} menjadi Lunas:`, updateBookingError);
        return NextResponse.json(
          { error: 'Gagal memperbarui status booking.' },
          { status: 500 }
        );
      }
      console.log(`[Webhook Success] Booking ${payment.booking_id} updated to ${bookingPaymentStatus}`);

      // Create Notification Pembayaran berhasil
      const userId = relatedBooking?.user_id;
      if (userId) {
        await createNotification(
          {
            userId,
            bookingId: payment.booking_id,
            title: isSettlement ? 'Pelunasan berhasil' : 'Pembayaran berhasil',
            message: isSettlement
              ? 'Pelunasan untuk booking Anda telah berhasil.'
              : 'Pembayaran untuk booking Anda telah berhasil.',
            type: 'payment_success',
          },
          supabase
        );
      }
    } else {
      // Untuk status selain settlement/capture, jangan mengubah booking menjadi Lunas.
      // Kita bisa memperbarui status booking menjadi "Gagal" jika status transaksinya expire/cancel/deny
      const newBookingPaymentStatus = midtransStatusToBookingPaymentStatus(midtransStatus);
      if (newBookingPaymentStatus === 'Gagal' && !isSettlement) {
        const { error: updateBookingError } = await supabase
          .from('bookings')
          .update({
            payment_status: 'Gagal',
            updated_at: new Date().toISOString(),
          })
          .eq('id', payment.booking_id);

        if (updateBookingError) {
          console.error(`[Webhook Error] Gagal update booking ${payment.booking_id} menjadi Gagal:`, updateBookingError);
          return NextResponse.json(
            { error: 'Gagal memperbarui status booking.' },
            { status: 500 }
          );
        }
        console.log(`[Webhook Success] Booking ${payment.booking_id} updated to Gagal`);
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Notification processed successfully.',
        orderId: order_id,
        status: midtransStatus,
      },
      { status: 200 }
    );

  } catch (error: unknown) {
    console.error('[Webhook Unexpected Error]:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan internal server.' },
      { status: 500 }
    );
  }
}
