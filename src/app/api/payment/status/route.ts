import { createClient } from '@supabase/supabase-js';
import { isCashPaymentMethod } from '../../../../constants/payment';
import {
  createPaymentStatusHandler,
  type PaymentStatusSupabaseClient,
} from './paymentStatusHandler';

function createServerSupabaseClient(token: string): PaymentStatusSupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  return createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  }) as unknown as PaymentStatusSupabaseClient;
}

function createPrivilegedSupabaseClient(): PaymentStatusSupabaseClient {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi.');
  }

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  }) as unknown as PaymentStatusSupabaseClient;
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

export const POST = createPaymentStatusHandler({
  createSupabaseClient: createServerSupabaseClient,
  createPrivilegedSupabaseClient: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
    ? createPrivilegedSupabaseClient
    : undefined,
  verifyMidtransStatus,
  isCashPaymentMethod,
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get('order_id') || searchParams.get('orderId');

  return POST(new Request(request.url, {
    method: 'POST',
    headers: request.headers,
    body: JSON.stringify({ order_id: orderId }),
  }));
}
