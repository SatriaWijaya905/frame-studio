-- Extend availability records for service-aware duration checks.
-- Payment deadline filtering is intentionally unchanged.
drop function if exists public.get_booked_slot_availability(date);

create or replace function public.get_booked_slot_availability(p_date date)
returns table (
  booking_date date,
  booking_time text,
  service_type text,
  package_duration text
)
language sql
security definer
set search_path = public
as $$
  select
    b.booking_date,
    b.booking_time,
    b.service_type,
    p.duration
  from public.bookings b
  left join public.packages p on p.id = b.package_id
  where b.booking_date = p_date
    and (
      b.booking_status = 'Dikonfirmasi'
      OR
      (
        b.booking_status = 'Menunggu'
        AND (
          b.payment_deadline IS NULL
          OR b.payment_deadline > now()
          OR b.payment_status = 'Lunas'
        )
      )
    );
$$;

revoke all on function public.get_booked_slot_availability(date) from public;
grant execute on function public.get_booked_slot_availability(date) to authenticated;
