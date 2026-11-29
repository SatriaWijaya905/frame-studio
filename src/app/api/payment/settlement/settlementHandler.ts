export interface PaymentTransactionRecord {
  amount: number | string | null;
  payment_code: string | null;
  payment_status: string | null;
  paid_at: string | null;
}

export interface VerifiedPaymentTotals {
  dpPaid: number;
  settlementPaid: number;
  totalPaid: number;
  remaining: number;
}

export interface SettlementBookingRecord {
  id: string;
  user_id: string;
  booking_code: string | null;
  booking_status: string | null;
  payment_status: string | null;
  payment_method: string | null;
  total_price: number | null;
  dp_amount: number | null;
  remaining_amount: number | null;
  payment_deadline: string | null;
  location_type: string | null;
  schedule_status: string | null;
  booking_details: unknown;
  customer_name: string | null;
  email: string | null;
  phone: string | null;
  package_id: string | null;
}

interface QueryResult {
  data: unknown;
  error: { code?: string; message?: string } | null;
}

interface FilterQuery extends PromiseLike<QueryResult> {
  eq(column: string, value: string): FilterQuery;
  order(column: string, options?: { ascending: boolean }): FilterQuery;
  maybeSingle(): PromiseLike<QueryResult>;
  single(): PromiseLike<QueryResult>;
}

interface MutationQuery extends PromiseLike<QueryResult> {
  eq(column: string, value: string): MutationQuery;
}

export interface SettlementDbClient {
  from(table: string): {
    select(columns: string): FilterQuery;
    insert(values: Record<string, unknown>): {
      select(columns: string): {
        single(): PromiseLike<QueryResult>;
      };
    };
    update(values: Record<string, unknown>): MutationQuery;
    delete(): MutationQuery;
  };
}

export interface SettlementAuthClient {
  auth: {
    getUser(token: string): Promise<{
      data: { user: { id: string } | null };
      error: unknown | null;
    }>;
  };
}

export interface SettlementDependencies {
  createSupabaseClients: (token: string) => {
    userClient: SettlementAuthClient;
    databaseClient: SettlementDbClient;
  };
  calculateVerifiedPaymentTotals: (
    total: number,
    payments: PaymentTransactionRecord[],
  ) => VerifiedPaymentTotals;
  isSuccessfulPaymentStatus: (status: string | null | undefined) => boolean;
  resolveBookingPaymentReadiness: (booking: Record<string, unknown>) => { ready: boolean; reason?: string };
  calculatePaymentBreakdown: (totalPrice: number, dpPercentage?: number) => { dpAmount: number };
  isCashPaymentMethod: (paymentMethod: string | null | undefined) => boolean;
  createSnapTransaction?: (
    params: {
      transaction_details: { order_id: string; gross_amount: number };
      customer_details: { first_name: string; email: string; phone: string };
      item_details: { id: string; price: number; quantity: number; name: string }[];
      callbacks?: { finish: string };
    },
    serverKey: string,
  ) => Promise<{ token: string; transaction_id?: string | null }>;
  getServerKey?: () => string | undefined;
  getSiteUrl?: () => string;
}

function isInactiveBookingStatus(status: string | null | undefined): boolean {
  return ['selesai', 'dibatalkan', 'ditolak', 'expired'].includes(
    (status || '').trim().toLowerCase(),
  );
}

function isBookingRecord(value: unknown): value is SettlementBookingRecord {
  return typeof value === 'object' && value !== null && 'id' in value;
}

export function createSettlementHandler(dependencies: SettlementDependencies) {
  const getServerKey = dependencies.getServerKey ?? (() => process.env.MIDTRANS_SERVER_KEY?.trim());
  const getSiteUrl = dependencies.getSiteUrl ?? (() => process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000');

  return async function POST(request: Request): Promise<Response> {
    try {
      const authHeader = request.headers.get('Authorization');
      const token = authHeader?.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length).trim()
        : '';
      if (!token) {
        return Response.json({ error: 'Anda harus login terlebih dahulu.' }, { status: 401 });
      }

      let body: { bookingId?: unknown };
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: 'Request body tidak valid.' }, { status: 400 });
      }

      if (typeof body.bookingId !== 'string' || !body.bookingId.trim()) {
        return Response.json({ error: 'bookingId wajib diisi.' }, { status: 400 });
      }

      const { userClient, databaseClient } = dependencies.createSupabaseClients(token);
      const { data: { user }, error: authError } = await userClient.auth.getUser(token);
      if (authError || !user) {
        return Response.json({ error: 'Anda harus login terlebih dahulu.' }, { status: 401 });
      }

      const { data: bookingData, error: bookingError } = await databaseClient
        .from('bookings')
        .select('id, user_id, booking_code, booking_status, payment_status, payment_method, total_price, dp_amount, remaining_amount, payment_deadline, location_type, schedule_status, booking_details, customer_name, email, phone, package_id')
        .eq('id', body.bookingId.trim())
        .eq('user_id', user.id)
        .maybeSingle();

      if (bookingError) {
        console.error('[Settlement] Gagal membaca booking:', bookingError);
        return Response.json({ error: 'Gagal membaca data booking.' }, { status: 500 });
      }
      if (!isBookingRecord(bookingData)) {
        return Response.json({ error: 'Booking tidak ditemukan atau bukan milik Anda.' }, { status: 404 });
      }
      const booking = bookingData;

      if (isInactiveBookingStatus(booking.booking_status)) {
        return Response.json({ error: 'Booking ini tidak dapat dilunasi.' }, { status: 422 });
      }
      if (dependencies.isCashPaymentMethod(booking.payment_method)) {
        return Response.json({ error: 'Booking Cash tidak menggunakan pembayaran Midtrans.' }, { status: 422 });
      }
      if (
        booking.location_type === 'Outdoor' &&
        (booking.schedule_status === 'pending' || booking.schedule_status === 'rejected')
      ) {
        return Response.json(
          { error: 'Pembayaran tersedia setelah jadwal outdoor disetujui Admin Transaksi.' },
          { status: 422 }
        );
      }
      if (!['DP Dibayar', 'DP 50%'].includes(booking.payment_status || '')) {
        return Response.json({ error: 'DP harus terverifikasi sebelum pelunasan.' }, { status: 409 });
      }

      const readiness = dependencies.resolveBookingPaymentReadiness(
        booking as unknown as Record<string, unknown>
      );
      if (!readiness.ready) {
        return Response.json({ error: readiness.reason }, { status: 409 });
      }

      const total = Number(booking.total_price);
      const dpAmount = Number(
        booking.dp_amount ?? dependencies.calculatePaymentBreakdown(total).dpAmount,
      );
      if (!Number.isSafeInteger(total) || total <= 0 || !Number.isSafeInteger(dpAmount) || dpAmount <= 0) {
        return Response.json({ error: 'Data harga booking tidak valid.' }, { status: 422 });
      }

      const { data: payments, error: paymentsError } = await databaseClient
        .from('payments')
        .select('id, payment_code, amount, payment_status, paid_at, snap_token')
        .eq('booking_id', booking.id)
        .order('created_at', { ascending: true });

      if (paymentsError) {
        console.error('[Settlement] Gagal membaca riwayat pembayaran:', paymentsError);
        return Response.json({ error: 'Gagal membaca riwayat pembayaran.' }, { status: 500 });
      }

      const paymentRows = (payments || []) as (PaymentTransactionRecord & {
        id: string;
        snap_token: string | null;
      })[];
      const totals = dependencies.calculateVerifiedPaymentTotals(total, paymentRows);
      if (
        !paymentRows.some((payment) =>
          !payment.payment_code?.startsWith('SET-') &&
          payment.paid_at &&
          dependencies.isSuccessfulPaymentStatus(payment.payment_status)
        ) ||
        totals.dpPaid < dpAmount
      ) {
        return Response.json({ error: 'Pembayaran DP belum terverifikasi.' }, { status: 409 });
      }

      const activeStatuses = ['pending', 'settlement', 'capture'];
      const existingSettlement = paymentRows.find((payment) =>
        payment.payment_code?.startsWith('SET-') &&
        activeStatuses.includes((payment.payment_status || '').toLowerCase())
      );

      if (existingSettlement) {
        if (dependencies.isSuccessfulPaymentStatus(existingSettlement.payment_status)) {
          return Response.json({ error: 'Pelunasan booking ini sudah terbayar.' }, { status: 409 });
        }
        if (Number(existingSettlement.amount) !== totals.remaining) {
          return Response.json({ error: 'Nominal transaksi pelunasan aktif tidak sesuai dengan sisa tagihan.' }, { status: 409 });
        }
        if (!existingSettlement.snap_token) {
          return Response.json({ error: 'Transaksi pelunasan sedang diproses. Silakan coba kembali sebentar lagi.' }, { status: 409 });
        }
        return Response.json({
          success: true,
          token: existingSettlement.snap_token,
          paymentCode: existingSettlement.payment_code,
          amount: totals.remaining,
        });
      }

      if (totals.remaining <= 0) {
        return Response.json({ error: 'Booking sudah tidak memiliki sisa pembayaran.' }, { status: 409 });
      }

      const serverKey = getServerKey();
      if (!serverKey) {
        console.error('[Settlement] MIDTRANS_SERVER_KEY belum dikonfigurasi.');
        return Response.json({ error: 'Layanan pembayaran belum dikonfigurasi.' }, { status: 503 });
      }

      const paymentCode = `SET-${String(booking.booking_code || booking.id).replace(/[^a-zA-Z0-9-_]/g, '-').slice(0, 24)}-${Date.now()}`;
      const { data: reservedPayment, error: insertError } = await databaseClient
        .from('payments')
        .insert({
          booking_id: booking.id,
          payment_code: paymentCode,
          amount: totals.remaining,
          payment_method: null,
          payment_status: 'pending',
          transaction_id: null,
          paid_at: null,
        })
        .select('id')
        .single();

      if (insertError || !reservedPayment) {
        if (insertError?.code === '23505') {
          return Response.json({ error: 'Transaksi pelunasan sedang dibuat. Silakan coba kembali.' }, { status: 409 });
        }
        console.error('[Settlement] Gagal menyimpan transaksi pelunasan:', insertError);
        return Response.json({ error: 'Gagal menyiapkan transaksi pelunasan.' }, { status: 500 });
      }

      const reservedPaymentRecord = reservedPayment as unknown as { id: string };

      try {
        let midtransResponse: { token: string; transaction_id?: string | null };

        if (dependencies.createSnapTransaction) {
          midtransResponse = await dependencies.createSnapTransaction(
            {
              transaction_details: {
                order_id: paymentCode,
                gross_amount: totals.remaining,
              },
              customer_details: {
                first_name: booking.customer_name || 'Customer',
                email: booking.email || 'customer@framestudio.id',
                phone: booking.phone || '',
              },
              item_details: [{
                id: booking.package_id || 'settlement',
                price: totals.remaining,
                quantity: 1,
                name: 'Pelunasan booking',
              }],
              callbacks: {
                finish: `${getSiteUrl()}/dashboard/booking/${booking.id}`,
              },
            },
            serverKey,
          );
        } else {
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          const midtransClient = require('midtrans-client');
          const snap = new midtransClient.Snap({ isProduction: false, serverKey });
          midtransResponse = await snap.createTransaction({
            transaction_details: {
              order_id: paymentCode,
              gross_amount: totals.remaining,
            },
            customer_details: {
              first_name: booking.customer_name || 'Customer',
              email: booking.email || 'customer@framestudio.id',
              phone: booking.phone || '',
            },
            item_details: [{
              id: booking.package_id || 'settlement',
              price: totals.remaining,
              quantity: 1,
              name: 'Pelunasan booking',
            }],
            callbacks: {
              finish: `${getSiteUrl()}/dashboard/booking/${booking.id}`,
            },
          });
        }

        const { error: saveTokenError } = await databaseClient
          .from('payments')
          .update({
            snap_token: midtransResponse.token,
            transaction_id: midtransResponse.transaction_id || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', reservedPaymentRecord.id);

        if (saveTokenError) {
          console.error('[Settlement] Gagal menyimpan token Midtrans:', saveTokenError);
          return Response.json({ error: 'Transaksi dibuat tetapi gagal menyimpan sesi pembayaran. Hubungi admin.' }, { status: 500 });
        }

        return Response.json({
          success: true,
          token: midtransResponse.token,
          paymentCode,
          amount: totals.remaining,
        });
      } catch (midtransError: unknown) {
        console.error('[Settlement] Gagal membuat transaksi Midtrans:', midtransError);
        try {
          await databaseClient.from('payments').delete().eq('id', reservedPaymentRecord.id);
        } catch (cleanupError) {
          console.error('[Settlement] Gagal membersihkan reserved payment:', cleanupError);
        }
        return Response.json({
          error: 'Layanan pembayaran gagal memproses transaksi. Silakan coba beberapa saat lagi.',
        }, { status: 502 });
      }
    } catch (error: unknown) {
      console.error('[Settlement] Unexpected error:', error);
      return Response.json({ error: 'Terjadi kesalahan server.' }, { status: 500 });
    }
  };
}
