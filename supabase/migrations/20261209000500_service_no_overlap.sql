-- ============================================================================
-- Cegah bentrok groomer secara atomik (bukan hanya validasi aplikasi).
-- ============================================================================

alter table public.service_bookings
  add column if not exists ends_at timestamptz;

create or replace function public.prepare_service_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_duration int;
begin
  select duration_minutes into v_duration
  from public.services
  where id = new.service_id;

  new.queue_date := (new.scheduled_at at time zone 'Asia/Jakarta')::date;
  new.estimated_start := new.scheduled_at;
  new.estimated_end := new.scheduled_at + make_interval(mins => coalesce(v_duration, 60));
  new.ends_at := new.scheduled_at + make_interval(mins => coalesce(v_duration, 60));

  return new;
end;
$$;

update public.service_bookings b
set ends_at = b.scheduled_at + make_interval(mins => coalesce(s.duration_minutes, 60))
from public.services s
where s.id = b.service_id and b.ends_at is null;

drop index if exists public.service_bookings_staff_slot_idx;

alter table public.service_bookings
  drop constraint if exists service_bookings_staff_no_overlap;
alter table public.service_bookings
  add constraint service_bookings_staff_no_overlap
  exclude using gist (
    staff_id with =,
    tstzrange(scheduled_at, ends_at, '[)') with &&
  ) where (staff_id is not null and status in ('confirmed', 'in_progress'));
