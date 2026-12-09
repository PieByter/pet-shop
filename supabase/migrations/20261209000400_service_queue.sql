-- ============================================================================
-- Antrean & estimasi layanan grooming.
-- Nomor antrean dihitung per tanggal berdasarkan jam booking.
-- ============================================================================

alter table public.service_bookings
  add column if not exists queue_number int,
  add column if not exists queue_date date,
  add column if not exists estimated_start timestamptz,
  add column if not exists estimated_end timestamptz,
  add column if not exists checked_in_at timestamptz,
  add column if not exists started_at timestamptz,
  add column if not exists finished_at timestamptz;

create index if not exists service_bookings_queue_idx
  on public.service_bookings(queue_date, queue_number);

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

  return new;
end;
$$;

drop trigger if exists service_bookings_prepare on public.service_bookings;
create trigger service_bookings_prepare
  before insert or update of scheduled_at, service_id on public.service_bookings
  for each row execute function public.prepare_service_booking();

create or replace function public.resequence_grooming_queue(p_date date)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_date is null then
    return;
  end if;

  perform pg_advisory_xact_lock(hashtext('pawnesia-grooming-queue:' || p_date::text));

  with ranked as (
    select
      b.id,
      row_number() over (order by b.scheduled_at, b.created_at) as rn
    from public.service_bookings b
    join public.services s on s.id = b.service_id
    where b.queue_date = p_date
      and s.category = 'grooming'
      and b.status <> 'cancelled'
  )
  update public.service_bookings b
  set queue_number = r.rn
  from ranked r
  where b.id = r.id
    and b.queue_number is distinct from r.rn;

  update public.service_bookings b
  set queue_number = null
  from public.services s
  where s.id = b.service_id
    and b.queue_date = p_date
    and s.category = 'grooming'
    and b.status = 'cancelled'
    and b.queue_number is not null;
end;
$$;

create or replace function public.sync_grooming_queue()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_date date;
begin
  if tg_op = 'DELETE' then
    v_date := old.queue_date;
  else
    v_date := new.queue_date;
    if tg_op = 'UPDATE' and old.queue_date is distinct from new.queue_date then
      perform public.resequence_grooming_queue(old.queue_date);
    end if;
  end if;

  perform public.resequence_grooming_queue(v_date);
  return null;
end;
$$;

drop trigger if exists service_bookings_queue_sync on public.service_bookings;
create trigger service_bookings_queue_sync
  after insert or update of scheduled_at, status or delete on public.service_bookings
  for each row execute function public.sync_grooming_queue();

-- Backfill booking yang sudah ada.
update public.service_bookings b
set
  queue_date = (b.scheduled_at at time zone 'Asia/Jakarta')::date,
  estimated_start = b.scheduled_at,
  estimated_end = b.scheduled_at + make_interval(mins => coalesce(s.duration_minutes, 60))
from public.services s
where s.id = b.service_id;

do $$
declare
  v_date date;
begin
  for v_date in
    select distinct b.queue_date
    from public.service_bookings b
    join public.services s on s.id = b.service_id
    where s.category = 'grooming' and b.queue_date is not null
  loop
    perform public.resequence_grooming_queue(v_date);
  end loop;
end;
$$;

-- Hanya server yang perlu menjalankan fungsi internal ini.
revoke all on function public.resequence_grooming_queue(date) from public;
grant execute on function public.resequence_grooming_queue(date) to service_role;
