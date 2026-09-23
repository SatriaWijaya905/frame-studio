import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { isCashPaymentMethod } from '@/constants/payment';

function createServerSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  return createClient(supabaseUrl, supabaseKey);
}

function normalizeMidtransStatus(status: string | null | undefined) {
  return (status || '').toLowerCase();
}

function isSuccessfulMidtransStatus(status: string | null | undefined) {
  const normalized = normalizeMidtransStatus(status);
  return normalized === 'settlement' || normalized === 'capture';
}

async function verifyMidtransStatus(orderId: string) {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey || serverKey.trim() === '') {
    throw new Error('MIDTRANS_SERVER_KEY not configured');
  }

  const auth = Buffer.from(`${serverKey}:`).toString('base64');

  const response = await fetch(`https://api.sandbox.midtrans.com/v2/${encodeURIComponent(orderId)}/status`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Midtrans status check failed: ${response.status} ${text}`);
  }

  const data = await response.json();

  return {
    transaction_status: data?.transaction_status ?? null,
    transaction_id: data?.transaction_id ?? null,
    payment_type: data?.payment_type ?? null,
    status_code: data?.status_code ?? null,
    gross_amount: data?.gross_amount ?? null,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const orderId = body?.order_id || body?.orderId;

    if (!orderId) {
      return NextResponse.json({ error: 'order_id wajib diisi.' }, { status: 400 });
    }

    const authHeader = request.headers.get('Authorization');
    const supabase = createServerSupabaseClient();

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);
      if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('id, booking_id, payment_status, transaction_id, bookings(user_id, payment_method)')
      .eq('payment_code', orderId)
      .maybeSingle();

    if (paymentError) {
      console.error('[Payment Status] DB lookup failed:', paymentError);
      return NextResponse.json({ error: 'Gagal membaca payment.' }, { status: 500 });
    }

    if (!payment) {
      return NextResponse.json({
        success: false,
        order_id: orderId,
        message: 'Payment tidak ditemukan.',
      }, { status: 404 });
    }

    const relatedBooking = (payment as any).bookings;
    const bookingPaymentMethod = Array.isArray(relatedBooking)
      ? relatedBooking[0]?.payment_method
      : relatedBooking?.payment_method;
    if (isCashPaymentMethod(bookingPaymentMethod)) {
      return NextResponse.json(
        { error: 'Booking Cash tidak menggunakan pembayaran Midtrans.' },
        { status: 422 }
      );
    }

    const midtransData = await verifyMidtransStatus(orderId);
    const midtransStatus = midtransData.transaction_status;

    const shouldSettle = isSuccessfulMidtransStatus(midtransStatus);
    const updateData: Record<string, any> = {
      payment_status: midtransStatus || payment.payment_status,
      transaction_id: midtransData.transaction_id || payment.transaction_id,
      payment_method: midtransData.payment_type || null,
      updated_at: new Date().toISOString(),
    };

    if (shouldSettle) {
      updateData.paid_at = new Date().toISOString();
    } else if (midtransStatus === 'pending') {
      updateData.paid_at = null;
    }

    const { error: updatePaymentError } = await supabase
      .from('payments')
      .update(updateData)
      .eq('id', payment.id);

    if (updatePaymentError) {
      console.error('[Payment Status] Failed updating payment:', updatePaymentError);
      return NextResponse.json({ error: 'Gagal update payment status.' }, { status: 500 });
    }

    if (shouldSettle) {
      const { error: updateBookingError } = await supabase
        .from('bookings')
        .update({
          payment_status: 'DP Dibayar',
          updated_at: new Date().toISOString(),
        })
        .eq('id', payment.booking_id);

      if (updateBookingError) {
        console.error('[Payment Status] Failed updating booking to Lunas:', updateBookingError);
        return NextResponse.json({ error: 'Gagal update booking.' }, { status: 500 });
      }
    }

    return NextResponse.json({
      success: true,
      order_id: orderId,
      transaction_status: midtransStatus,
      payment_status: shouldSettle ? 'DP Dibayar' : midtransStatus || payment.payment_status,
      updated: true,
    }, { status: 200 });
  } catch (error: unknown) {
    console.error('[Payment Status] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Terjadi kesalahan server.' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get('order_id') || searchParams.get('orderId');

  if (!orderId) {
    return NextResponse.json({ error: 'order_id wajib diisi.' }, { status: 400 });
  }

  return POST(new NextRequest(request.url, {
    method: 'POST',
    headers: request.headers,
    body: JSON.stringify({ order_id: orderId }),
  }));
}
