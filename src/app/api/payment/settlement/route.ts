import { createClient } from '@supabase/supabase-js';
import { calculatePaymentBreakdown, isCashPaymentMethod } from '@/constants/payment';
import { resolveBookingPaymentReadiness } from '@/utils/bookingPaymentReadiness';
import {
  calculateVerifiedPaymentTotals,
  isSuccessfulPaymentStatus,
} from '@/utils/paymentTransactions';
import {
  createSettlementHandler,
  type SettlementDependencies,
} from './settlementHandler';

function createSupabaseClients(token: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  const userClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const databaseClient = serviceRoleKey
    ? createClient(url, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : userClient;

  return { userClient, databaseClient };
}

export const POST = createSettlementHandler({
  createSupabaseClients: createSupabaseClients as unknown as SettlementDependencies['createSupabaseClients'],
  calculateVerifiedPaymentTotals,
  isSuccessfulPaymentStatus,
  resolveBookingPaymentReadiness: resolveBookingPaymentReadiness as unknown as SettlementDependencies['resolveBookingPaymentReadiness'],
  calculatePaymentBreakdown,
  isCashPaymentMethod,
});
