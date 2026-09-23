import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { NotificationType } from '@/types/notification';

/**
 * Buat notification ke dalam database.
 * Fungsi ini bisa dipanggil baik di client-side (dengan `supabase` dari lib) 
 * maupun di server-side/API route (dengan passing custom `serverSupabase`).
 */
export async function createNotification(
  params: {
    userId: string;
    bookingId?: string | null;
    title: string;
    message: string;
    type: NotificationType;
  },
  serverSupabase?: any // Jika dipanggil dari API route, pass serverSupabase client
) {
  const client = serverSupabase || supabase;

  // Idempotency check: Jangan buat notifikasi jika tipe dan booking_id yang sama sudah dibuat
  // dalam jangka waktu tertentu, atau cukup cek keberadaannya.
  if (params.bookingId) {
    const { data: existing } = await client
      .from('notifications')
      .select('id')
      .eq('user_id', params.userId)
      .eq('booking_id', params.bookingId)
      .eq('type', params.type)
      .limit(1);

    if (existing && existing.length > 0) {
      console.log(`[Notification] Skip duplicate notification for booking ${params.bookingId}, type: ${params.type}`);
      return { success: true, skipped: true };
    }
  }

  const { error } = await client.from('notifications').insert({
    user_id: params.userId,
    booking_id: params.bookingId || null,
    title: params.title,
    message: params.message,
    type: params.type,
    is_read: false,
  });

  if (error) {
    console.error('[Notification] Error creating notification:', error);
    return { success: false, error };
  }

  return { success: true };
}
