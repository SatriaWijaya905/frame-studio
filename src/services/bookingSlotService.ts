import { supabase } from '@/lib/supabase';

export const BOOKING_SLOT_OCCUPIED_STATUSES = ['Menunggu', 'Dikonfirmasi'] as const;

export type BookedSlotAvailabilityRow = {
  booking_date: string | null;
  booking_time: string | null;
  service_type: string | null;
  package_duration: string | null;
  package_id: string | null;
  required_staff: number | null;
};

const normalizeTime = (time: string | null | undefined): string => {
  if (typeof time !== 'string') return '';
  return time.length >= 5 ? time.slice(0, 5) : time;
};

export async function getBookedTimeSlots(date: string): Promise<string[]> {
  if (!date) return [];

  const rows = await getBookedBookings(date);

  return rows
    .map((booking) => normalizeTime(booking.booking_time))
    .filter((time): time is string => time.length > 0);
}

export async function getBookedBookings(date: string): Promise<BookedSlotAvailabilityRow[]> {
  if (!date) return [];

  const { data, error } = await supabase.rpc('get_booked_slot_availability_v2', {
    p_date: date,
  });

  if (error) {
    console.error('RPC AVAILABILITY ERROR RAW:', error);
    console.error('RPC AVAILABILITY ERROR MESSAGE:', error?.message);
    console.error('RPC AVAILABILITY ERROR CODE:', error?.code);
    console.error('RPC AVAILABILITY ERROR DETAILS:', error?.details);
    console.error('RPC AVAILABILITY ERROR HINT:', error?.hint);
    console.error('RPC AVAILABILITY ERROR STRING:', String(error));
    throw error;
  }

  return (data ?? []) as BookedSlotAvailabilityRow[];
}

export async function isTimeSlotAvailable(date: string, time: string): Promise<boolean> {
  if (!date || !time) return false;

  const bookedSlots = await getBookedTimeSlots(date);
  const normalizedTime = normalizeTime(time);
  return !bookedSlots.includes(normalizedTime);
}
