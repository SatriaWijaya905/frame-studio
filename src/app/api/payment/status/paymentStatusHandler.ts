interface QueryResult {
  data: unknown;
  error: unknown | null;
}

interface SelectQuery {
  eq(column: string, value: string): SelectQuery;
  maybeSingle(): Promise<QueryResult>;
}

interface UpdateQuery extends PromiseLike<QueryResult> {
  eq(column: string, value: string): UpdateQuery;
}

export interface PaymentStatusSupabaseClient {
  auth: {
    getUser(token: string): Promise<{
      data: { user: { id: string } | null };
      error: unknown | null;
    }>;
  };
  from(table: 'profiles' | 'payments' | 'bookings'): {
    select(columns: string): SelectQuery;
    update(values: Record<string, unknown>): UpdateQuery;
  };
}

interface MidtransStatus {
  transaction_status: string | null;
  transaction_id: string | null;
  payment_type: string | null;
  gross_amount?: string | null;
}

interface PaymentStatusDependencies {
  createSupabaseClient: (token: string) => PaymentStatusSupabaseClient;
  createPrivilegedSupabaseClient?: () => PaymentStatusSupabaseClient;
  verifyMidtransStatus: (orderId: string) => Promise<MidtransStatus>;
  isCashPaymentMethod: (paymentMethod: string | null | undefined) => boolean;
}

interface PaymentRecord {
  id: string;
  booking_id: string;
  payment_code: string;
  amount: number;
  payment_status: string | null;
  transaction_id: string | null;
  bookings:
    | { user_id: string | null; payment_method: string | null; payment_status: string | null }
    | { user_id: string | null; payment_method: string | null; payment_status: string | null }[]
    | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSuccessfulMidtransStatus(status: string | null | undefined) {
  const normalized = (status || '').toLowerCase();
  return normalized === 'settlement' || normalized === 'capture';
}

export function createPaymentStatusHandler(dependencies: PaymentStatusDependencies) {
  return async function POST(request: Request) {
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '';

    if (!token) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      const body = await request.json().catch(() => ({}));
      const orderId = body?.order_id || body?.orderId;

      if (typeof orderId !== 'string' || !orderId) {
        return Response.json({ error: 'order_id wajib diisi.' }, { status: 400 });
      }

      const supabase = dependencies.createSupabaseClient(token);
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);

      if (authError || !user) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) {
        console.error('[Payment Status] Failed reading user role:', profileError);
        return Response.json({ error: 'Gagal memverifikasi akses.' }, { status: 500 });
      }

      const role = isRecord(profileData) && typeof profileData.role === 'string'
        ? profileData.role
        : '';
      if (!['customer', 'admin_transaksi', 'super_admin'].includes(role)) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }

      const { data: paymentData, error: paymentError } = await supabase
        .from('payments')
        .select('id, booking_id, payment_code, amount, payment_status, transaction_id, bookings(user_id, payment_method, payment_status)')
        .eq('payment_code', orderId)
        .maybeSingle();

      if (paymentError) {
        console.error('[Payment Status] DB lookup failed:', paymentError);
        return Response.json({ error: 'Gagal membaca payment.' }, { status: 500 });
      }

      if (!isRecord(paymentData)) {
        return Response.json({
          success: false,
          order_id: orderId,
          message: 'Payment tidak ditemukan.',
        }, { status: 404 });
      }

      const payment = paymentData as unknown as PaymentRecord;
      const relatedBooking = payment.bookings;
      const booking = Array.isArray(relatedBooking) ? relatedBooking[0] : relatedBooking;

      if (!booking || (role === 'customer' && booking.user_id !== user.id)) {
        return Response.json({
          success: false,
          order_id: orderId,
          message: 'Payment tidak ditemukan.',
        }, { status: 404 });
      }

      if (dependencies.isCashPaymentMethod(booking.payment_method)) {
        return Response.json(
          { error: 'Booking Cash tidak menggunakan pembayaran Midtrans.' },
          { status: 422 }
        );
      }

      const midtransData = await dependencies.verifyMidtransStatus(orderId);
      const midtransStatus = midtransData.transaction_status;
      const shouldSettle = isSuccessfulMidtransStatus(midtransStatus);
      const isSettlement = payment.payment_code.startsWith('SET-');
      if (
        isSettlement &&
        shouldSettle &&
        (!Number.isSafeInteger(Number(payment.amount)) ||
          Number(payment.amount) !== Number(midtransData.gross_amount))
      ) {
        return Response.json({ error: 'Nominal transaksi tidak sesuai.' }, { status: 422 });
      }

      const writeClient = dependencies.createPrivilegedSupabaseClient?.() ?? supabase;
      const updateData: {
        payment_status: string;
        transaction_id: string | null;
        payment_method: string | null;
        updated_at: string;
        paid_at?: string | null;
      } = {
        payment_status: midtransStatus || payment.payment_status || '',
        transaction_id: midtransData.transaction_id || payment.transaction_id,
        payment_method: midtransData.payment_type || null,
        updated_at: new Date().toISOString(),
      };

      if (shouldSettle) {
        updateData.paid_at = new Date().toISOString();
      } else if (midtransStatus === 'pending') {
        updateData.paid_at = null;
      }

      const { error: updatePaymentError } = await writeClient
        .from('payments')
        .update(updateData)
        .eq('id', payment.id);

      if (updatePaymentError) {
        console.error('[Payment Status] Failed updating payment:', updatePaymentError);
        return Response.json({ error: 'Gagal update payment status.' }, { status: 500 });
      }

      if (shouldSettle) {
        const bookingStatus = isSettlement
          ? 'Lunas'
          : booking.payment_status === 'Lunas' ? 'Lunas' : 'DP Dibayar';
        const { error: updateBookingError } = await writeClient
          .from('bookings')
          .update({
            payment_status: bookingStatus,
            updated_at: new Date().toISOString(),
          })
          .eq('id', payment.booking_id);

        if (updateBookingError) {
          console.error('[Payment Status] Failed updating booking to Lunas:', updateBookingError);
          return Response.json({ error: 'Gagal update booking.' }, { status: 500 });
        }
      }

      return Response.json({
        success: true,
        order_id: orderId,
        transaction_status: midtransStatus,
        payment_status: shouldSettle
          ? isSettlement || booking.payment_status === 'Lunas' ? 'Lunas' : 'DP Dibayar'
          : midtransStatus || payment.payment_status,
        updated: true,
      }, { status: 200 });
    } catch (error: unknown) {
      console.error('[Payment Status] Error:', error);
      return Response.json(
        { error: 'Terjadi kesalahan server.' },
        { status: 500 }
      );
    }
  };
}
