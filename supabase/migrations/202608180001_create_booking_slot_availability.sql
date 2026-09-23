create or replace function public.get_booked_slot_availability(p_date date)
returns table (
  booking_date date,
  booking_time text
)
language sql
security definer
set search_path = public
as $$
  select
    b.booking_date,
    b.booking_time
  from public.bookings b
  where b.booking_date = p_date
    and b.booking_status = any (array['Menunggu'::text, 'Dikonfirmasi'::text]);
$$;

revoke all on function public.get_booked_slot_availability(date) from public;
grant execute on function public.get_booked_slot_availability(date) to authenticated;
