-- ============================================================================
-- Pawnesia · Skema database lengkap
-- Jalankan lewat Supabase CLI (`npx supabase db push`) atau SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto with schema extensions;
create extension if not exists btree_gist with schema extensions;

-- ── Utilities ───────────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Profiles ────────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer'
    check (role in ('customer','super_admin','warehouse','service','hotel','adoption','cafe')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'phone',
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role <> 'customer' from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'super_admin' from public.profiles where id = auth.uid()), false);
$$;

-- ── Pets & addresses ───────────────────────────────────────────────────────

create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  species text not null check (species in ('kucing','anjing','hewan_kecil','ikan','burung')),
  breed text,
  age_years numeric(4,1),
  weight_kg numeric(5,2),
  allergies text,
  notes text,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists pets_user_idx on public.pets(user_id);
create trigger pets_updated_at before update on public.pets for each row execute function public.set_updated_at();

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Rumah',
  recipient_name text not null,
  phone text not null,
  address_line text not null,
  city text not null,
  province text not null,
  postal_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists addresses_user_idx on public.addresses(user_id);
create unique index if not exists addresses_one_default_idx
  on public.addresses(user_id) where is_default;
create trigger addresses_updated_at before update on public.addresses for each row execute function public.set_updated_at();

-- ── Catalog ────────────────────────────────────────────────────────────────

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  emoji text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  brand text,
  description text,
  species text[] not null default '{}',
  age_group text check (age_group in ('anak','dewasa','senior')),
  base_price numeric(12,2) not null default 0 check (base_price >= 0),
  image_url text,
  weight_grams int not null default 0 check (weight_grams >= 0),
  rating numeric(2,1) not null default 0 check (rating >= 0 and rating <= 5),
  review_count int not null default 0 check (review_count >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_active_idx on public.products(is_active);
create index if not exists products_species_idx on public.products using gin(species);
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  sku text not null unique,
  price numeric(12,2) not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  weight_grams int not null default 0 check (weight_grams >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists product_variants_product_idx on public.product_variants(product_id);
create trigger product_variants_updated_at before update on public.product_variants for each row execute function public.set_updated_at();

-- ── Cart ───────────────────────────────────────────────────────────────────

create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  token uuid not null unique default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity int not null check (quantity between 1 and 99),
  created_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

-- ── Vouchers ───────────────────────────────────────────────────────────────

create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null default 'percent' check (discount_type in ('percent','fixed')),
  discount_value numeric(12,2) not null check (discount_value > 0),
  min_spend numeric(12,2) not null default 0 check (min_spend >= 0),
  max_discount numeric(12,2) check (max_discount is null or max_discount >= 0),
  usage_limit int check (usage_limit is null or usage_limit >= 0),
  used_count int not null default 0 check (used_count >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Orders ─────────────────────────────────────────────────────────────────

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending_payment'
    check (status in ('pending_payment','paid','processing','shipped','completed','cancelled')),
  subtotal numeric(12,2) not null default 0,
  shipping_cost numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  voucher_code text,
  address_snapshot jsonb not null default '{}'::jsonb,
  courier text,
  tracking_number text,
  notes text,
  expires_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders(user_id);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_created_idx on public.orders(created_at desc);
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_name text not null,
  sku text,
  unit_price numeric(12,2) not null,
  quantity int not null check (quantity > 0),
  line_total numeric(12,2) not null,
  weight_grams int not null default 0,
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_idx on public.order_items(order_id);

create table if not exists public.voucher_redemptions (
  id uuid primary key default gen_random_uuid(),
  voucher_id uuid not null references public.vouchers(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  order_id uuid not null references public.orders(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (order_id)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  reference_type text not null
    check (reference_type in ('order','hotel_booking','adoption','cafe_reservation')),
  reference_id uuid not null,
  reference_number text not null,
  user_id uuid references public.profiles(id) on delete set null,
  provider text not null default 'demo' check (provider in ('midtrans','demo')),
  status text not null default 'pending'
    check (status in ('pending','paid','failed','expired','refunded')),
  amount numeric(12,2) not null check (amount >= 0),
  method text,
  snap_token text,
  snap_url text,
  external_id text unique,
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists payments_reference_idx on public.payments(reference_type, reference_id);
create index if not exists payments_number_idx on public.payments(reference_number);
create index if not exists payments_status_idx on public.payments(status);
create trigger payments_updated_at before update on public.payments for each row execute function public.set_updated_at();

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  courier text not null,
  service text,
  tracking_number text,
  status text not null default 'pending' check (status in ('pending','in_transit','delivered','returned')),
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

-- ── Reviews ────────────────────────────────────────────────────────────────

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  product_id uuid references public.products(id) on delete cascade,
  service_id uuid,
  room_type_id uuid,
  booking_id uuid,
  hotel_booking_id uuid,
  rating int not null check (rating between 1 and 5),
  comment text,
  reviewer_name text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  check (
    product_id is not null or service_id is not null or room_type_id is not null
    or booking_id is not null or hotel_booking_id is not null
  )
);

create index if not exists reviews_product_idx on public.reviews(product_id);
create unique index if not exists reviews_one_per_product_idx
  on public.reviews(user_id, product_id) where product_id is not null;

create or replace function public.refresh_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_id uuid;
begin
  if tg_op = 'DELETE' then
    v_product_id := old.product_id;
  else
    v_product_id := new.product_id;
  end if;

  if v_product_id is not null then
    update public.products p
    set rating = coalesce((
          select round(avg(r.rating)::numeric, 1) from public.reviews r
          where r.product_id = v_product_id and r.is_published
        ), 0),
        review_count = (
          select count(*) from public.reviews r
          where r.product_id = v_product_id and r.is_published
        )
    where p.id = v_product_id;
  end if;

  return null;
end;
$$;

create trigger reviews_rating_refresh
  after insert or update of rating, is_published or delete on public.reviews
  for each row execute function public.refresh_product_rating();

-- ── Services & bookings ────────────────────────────────────────────────────

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  category text not null check (category in ('grooming','klinik','vaksin')),
  price numeric(12,2) not null check (price >= 0),
  duration_minutes int not null default 60 check (duration_minutes > 0),
  species text[] not null default '{}',
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  role_title text not null,
  bio text,
  photo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.service_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  pet_id uuid references public.pets(id) on delete set null,
  staff_id uuid references public.staff(id) on delete set null,
  scheduled_at timestamptz not null,
  status text not null default 'confirmed'
    check (status in ('pending_payment','confirmed','in_progress','completed','cancelled')),
  notes text,
  price numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists service_bookings_user_idx on public.service_bookings(user_id);
create index if not exists service_bookings_staff_idx on public.service_bookings(staff_id, scheduled_at);
create unique index if not exists service_bookings_staff_slot_idx
  on public.service_bookings(staff_id, scheduled_at)
  where staff_id is not null and status in ('confirmed','in_progress');
create trigger service_bookings_updated_at before update on public.service_bookings for each row execute function public.set_updated_at();

-- ── Pet hotel ──────────────────────────────────────────────────────────────

create table if not exists public.room_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  species text not null default 'kucing' check (species in ('kucing','anjing','hewan_kecil')),
  size_label text,
  capacity int not null default 1 check (capacity > 0),
  price_per_night numeric(12,2) not null check (price_per_night >= 0),
  facilities text[] not null default '{}',
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  room_type_id uuid not null references public.room_types(id) on delete cascade,
  code text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.hotel_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  room_type_id uuid not null references public.room_types(id) on delete restrict,
  room_id uuid references public.rooms(id) on delete set null,
  pet_id uuid references public.pets(id) on delete set null,
  check_in date not null,
  check_out date not null,
  nights int not null check (nights > 0),
  addons jsonb not null default '[]'::jsonb,
  notes text,
  vaccine_card_url text,
  emergency_contact jsonb,
  total numeric(12,2) not null default 0,
  deposit_amount numeric(12,2) not null default 0,
  status text not null default 'pending_payment'
    check (status in ('pending_payment','confirmed','checked_in','checked_out','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (check_out > check_in)
);

alter table public.hotel_bookings
  drop constraint if exists hotel_bookings_room_no_overlap;
alter table public.hotel_bookings
  add constraint hotel_bookings_room_no_overlap
  exclude using gist (
    room_id with =,
    daterange(check_in, check_out, '[)') with &&
  ) where (status in ('pending_payment','confirmed','checked_in') and room_id is not null);

create index if not exists hotel_bookings_user_idx on public.hotel_bookings(user_id);
create index if not exists hotel_bookings_dates_idx on public.hotel_bookings(check_in, check_out);
create trigger hotel_bookings_updated_at before update on public.hotel_bookings for each row execute function public.set_updated_at();

create table if not exists public.daily_reports (
  id uuid primary key default gen_random_uuid(),
  hotel_booking_id uuid not null references public.hotel_bookings(id) on delete cascade,
  report_date date not null default (now() at time zone 'Asia/Jakarta')::date,
  note text not null,
  photo_url text,
  video_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (hotel_booking_id, report_date)
);

-- ── Adoption ───────────────────────────────────────────────────────────────

create table if not exists public.adoptable_pets (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  species text not null check (species in ('kucing','anjing','hewan_kecil','ikan','burung')),
  breed text,
  age_months int check (age_months is null or age_months >= 0),
  sex text check (sex in ('jantan','betina')),
  size text check (size in ('kecil','sedang','besar')),
  vaccinated boolean not null default false,
  sterilized boolean not null default false,
  temperament text,
  origin text,
  description text,
  photos text[] not null default '{}',
  status text not null default 'available' check (status in ('available','in_process','adopted')),
  city text,
  adoption_fee numeric(12,2) not null default 0 check (adoption_fee >= 0),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists adoptable_pets_status_idx on public.adoptable_pets(status);
create trigger adoptable_pets_updated_at before update on public.adoptable_pets for each row execute function public.set_updated_at();

create table if not exists public.adoption_favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  adoptable_pet_id uuid not null references public.adoptable_pets(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, adoptable_pet_id)
);

create table if not exists public.adoption_applications (
  id uuid primary key default gen_random_uuid(),
  application_number text not null unique,
  adoptable_pet_id uuid not null references public.adoptable_pets(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  phone text not null,
  address text not null,
  housing_type text not null,
  has_children boolean not null default false,
  other_pets text,
  experience text not null,
  reason text not null,
  id_card_url text,
  status text not null default 'submitted'
    check (status in ('submitted','reviewing','interview','approved','rejected','withdrawn')),
  admin_notes text,
  interview_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists adoption_applications_active_idx
  on public.adoption_applications(adoptable_pet_id, user_id)
  where status in ('submitted','reviewing','interview','approved');
create trigger adoption_applications_updated_at before update on public.adoption_applications for each row execute function public.set_updated_at();

create table if not exists public.adoption_agreements (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.adoption_applications(id) on delete cascade,
  agreement_number text not null unique,
  content text,
  signed_name text,
  signed_at timestamptz,
  signature_ip text,
  document_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.adoption_followups (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.adoption_applications(id) on delete cascade,
  due_date date not null,
  kind text not null check (kind in ('minggu_1','bulan_1')),
  status text not null default 'pending' check (status in ('pending','done')),
  notes text,
  notified_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (application_id, kind)
);

-- ── Cafe ───────────────────────────────────────────────────────────────────

create table if not exists public.cafe_tables (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  seats int not null default 2 check (seats > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  category text not null check (category in ('makanan','minuman','camilan_hewan')),
  price numeric(12,2) not null check (price >= 0),
  image_url text,
  allergens text[] not null default '{}',
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger menu_items_updated_at before update on public.menu_items for each row execute function public.set_updated_at();

create table if not exists public.cafe_slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  capacity int not null default 20 check (capacity > 0),
  booked_count int not null default 0 check (booked_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (date, start_time),
  check (end_time > start_time)
);

create table if not exists public.cafe_reservations (
  id uuid primary key default gen_random_uuid(),
  reservation_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  slot_id uuid not null references public.cafe_slots(id) on delete restrict,
  name text not null,
  phone text not null,
  party_size int not null check (party_size between 1 and 12),
  pet_count int not null default 0 check (pet_count between 0 and 4),
  status text not null default 'pending'
    check (status in ('pending','confirmed','checked_in','completed','cancelled')),
  terms_accepted boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger cafe_reservations_updated_at before update on public.cafe_reservations for each row execute function public.set_updated_at();

create table if not exists public.cafe_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  table_id uuid references public.cafe_tables(id) on delete set null,
  access_token uuid not null unique default gen_random_uuid(),
  reservation_id uuid references public.cafe_reservations(id) on delete set null,
  customer_name text,
  status text not null default 'pending'
    check (status in ('pending','preparing','ready','served','paid','cancelled')),
  subtotal numeric(12,2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cafe_orders_status_idx on public.cafe_orders(status);
create trigger cafe_orders_updated_at before update on public.cafe_orders for each row execute function public.set_updated_at();

create table if not exists public.cafe_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.cafe_orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  name text not null,
  price numeric(12,2) not null,
  quantity int not null check (quantity > 0),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  event_date date not null,
  start_time time not null,
  end_time time not null,
  location text,
  ticket_price numeric(12,2) not null default 0,
  capacity int not null default 0,
  sold_count int not null default 0,
  image_url text,
  linked_pet_id uuid references public.adoptable_pets(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.event_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique,
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  phone text not null,
  quantity int not null check (quantity > 0),
  total numeric(12,2) not null default 0,
  status text not null default 'pending' check (status in ('pending','paid','cancelled')),
  created_at timestamptz not null default now()
);

-- ── Notifications & logs ───────────────────────────────────────────────────

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  audience text not null default 'user' check (audience in ('user','admin')),
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);
create index if not exists notifications_admin_idx on public.notifications(audience, created_at desc);

create table if not exists public.webhook_logs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  event text,
  reference text,
  payload jsonb,
  created_at timestamptz not null default now()
);

-- ── Atomic functions ───────────────────────────────────────────────────────

create or replace function public.create_order(
  p_user_id uuid,
  p_cart_token uuid,
  p_address jsonb,
  p_courier text,
  p_shipping_cost numeric,
  p_voucher_code text,
  p_payment_method text,
  p_notes text,
  p_payment_provider text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cart_id uuid;
  v_item record;
  v_subtotal numeric := 0;
  v_weight bigint := 0;
  v_discount numeric := 0;
  v_total numeric := 0;
  v_order_id uuid;
  v_order_number text;
  v_voucher public.vouchers%rowtype;
  v_line_total numeric;
begin
  if p_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select id into v_cart_id from public.carts where token = p_cart_token;
  if v_cart_id is null then
    raise exception 'CART_EMPTY';
  end if;
  if not exists (select 1 from public.cart_items where cart_id = v_cart_id) then
    raise exception 'CART_EMPTY';
  end if;

  for v_item in
    select ci.variant_id, ci.quantity, pv.price, pv.stock, pv.is_active,
           pv.weight_grams, p.name as product_name, p.image_url
    from public.cart_items ci
    join public.product_variants pv on pv.id = ci.variant_id
    join public.products p on p.id = pv.product_id
    where ci.cart_id = v_cart_id
    for update of pv
  loop
    if not v_item.is_active or v_item.stock < v_item.quantity then
      raise exception 'STOCK_INSUFFICIENT';
    end if;
    v_subtotal := v_subtotal + (v_item.price * v_item.quantity);
    v_weight := v_weight + (v_item.weight_grams * v_item.quantity);
  end loop;

  if p_voucher_code is not null and length(trim(p_voucher_code)) > 0 then
    select * into v_voucher
    from public.vouchers
    where upper(code) = upper(trim(p_voucher_code)) and is_active
    for update;

    if v_voucher.id is null then
      raise exception 'VOUCHER_INVALID';
    end if;
    if v_voucher.starts_at > now()
       or (v_voucher.ends_at is not null and v_voucher.ends_at < now()) then
      raise exception 'VOUCHER_INVALID';
    end if;
    if v_voucher.usage_limit is not null and v_voucher.used_count >= v_voucher.usage_limit then
      raise exception 'VOUCHER_LIMIT';
    end if;
    if v_subtotal < v_voucher.min_spend then
      raise exception 'VOUCHER_MIN_SPEND';
    end if;

    if v_voucher.discount_type = 'percent' then
      v_discount := floor(v_subtotal * v_voucher.discount_value / 100);
    else
      v_discount := v_voucher.discount_value;
    end if;
    if v_voucher.max_discount is not null then
      v_discount := least(v_discount, v_voucher.max_discount);
    end if;
    v_discount := least(v_discount, v_subtotal);
  end if;

  v_total := greatest(0, v_subtotal + coalesce(p_shipping_cost, 0) - v_discount);
  v_order_number := 'PS-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' ||
                    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_number, user_id, status, subtotal, shipping_cost, discount, total,
    voucher_code, address_snapshot, courier, notes, expires_at
  ) values (
    v_order_number, p_user_id, 'pending_payment', v_subtotal,
    coalesce(p_shipping_cost, 0), v_discount, v_total,
    nullif(upper(trim(coalesce(p_voucher_code, ''))), ''), p_address, p_courier,
    p_notes, now() + interval '24 hours'
  ) returning id into v_order_id;

  for v_item in
    select ci.variant_id, ci.quantity, pv.price, pv.weight_grams,
           p.name as product_name, pv.name as variant_name, pv.sku, p.image_url
    from public.cart_items ci
    join public.product_variants pv on pv.id = ci.variant_id
    join public.products p on p.id = pv.product_id
    where ci.cart_id = v_cart_id
  loop
    v_line_total := v_item.price * v_item.quantity;
    update public.product_variants
      set stock = stock - v_item.quantity
      where id = v_item.variant_id;
    insert into public.order_items (
      order_id, variant_id, product_name, variant_name, sku,
      unit_price, quantity, line_total, weight_grams, image_url
    ) values (
      v_order_id, v_item.variant_id, v_item.product_name, v_item.variant_name,
      v_item.sku, v_item.price, v_item.quantity, v_line_total,
      v_item.weight_grams, v_item.image_url
    );
  end loop;

  if v_voucher.id is not null then
    update public.vouchers set used_count = used_count + 1 where id = v_voucher.id;
    insert into public.voucher_redemptions (voucher_id, user_id, order_id)
    values (v_voucher.id, p_user_id, v_order_id);
  end if;

  insert into public.payments (
    reference_type, reference_id, reference_number, user_id,
    provider, status, amount, method
  ) values (
    'order', v_order_id, v_order_number, p_user_id,
    coalesce(p_payment_provider, 'demo'), 'pending', v_total, p_payment_method
  );

  delete from public.cart_items where cart_id = v_cart_id;
  update public.carts set user_id = p_user_id, updated_at = now() where id = v_cart_id;

  insert into public.notifications (user_id, audience, title, body, link)
  values (
    p_user_id, 'user', 'Pesanan dibuat',
    'Pesanan ' || v_order_number || ' sudah dibuat. Selesaikan pembayaran dalam 24 jam.',
    '/pesanan/' || v_order_number
  );
  insert into public.notifications (audience, title, body, link)
  values (
    'admin', 'Pesanan baru',
    v_order_number || ' · ' || to_char(v_total, 'FM999G999G999'),
    '/admin/pesanan/' || v_order_id
  );

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total', v_total,
    'weight_grams', v_weight
  );
end;
$$;

create or replace function public.cancel_order(
  p_order_number text,
  p_user_id uuid default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_voucher_id uuid;
begin
  select * into v_order from public.orders where order_number = p_order_number for update;
  if v_order.id is null then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if p_user_id is not null and v_order.user_id <> p_user_id then
    raise exception 'FORBIDDEN';
  end if;
  if v_order.status = 'cancelled' then
    return jsonb_build_object('order_number', v_order.order_number, 'status', 'cancelled');
  end if;
  if v_order.status in ('shipped','completed') then
    raise exception 'CANNOT_CANCEL';
  end if;

  for v_item in select variant_id, quantity from public.order_items where order_id = v_order.id loop
    if v_item.variant_id is not null then
      update public.product_variants
      set stock = stock + v_item.quantity
      where id = v_item.variant_id;
    end if;
  end loop;

  update public.orders
  set status = 'cancelled', updated_at = now()
  where id = v_order.id;

  update public.payments
  set status = 'expired', updated_at = now()
  where reference_type = 'order' and reference_id = v_order.id and status = 'pending';

  select voucher_id into v_voucher_id from public.voucher_redemptions where order_id = v_order.id;
  if v_voucher_id is not null then
    update public.vouchers set used_count = greatest(0, used_count - 1) where id = v_voucher_id;
    delete from public.voucher_redemptions where order_id = v_order.id;
  end if;

  insert into public.notifications (user_id, audience, title, body, link)
  values (
    v_order.user_id, 'user', 'Pesanan dibatalkan',
    'Pesanan ' || v_order.order_number || ' telah dibatalkan dan stok dikembalikan.',
    '/pesanan/' || v_order.order_number
  );

  return jsonb_build_object('order_number', v_order.order_number, 'status', 'cancelled');
end;
$$;

create or replace function public.reserve_cafe_slot(
  p_slot_id uuid,
  p_name text,
  p_phone text,
  p_party_size int,
  p_pet_count int,
  p_notes text,
  p_user_id uuid default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot public.cafe_slots%rowtype;
  v_number text;
  v_id uuid;
begin
  select * into v_slot from public.cafe_slots where id = p_slot_id and is_active for update;
  if v_slot.id is null then
    raise exception 'SLOT_NOT_FOUND';
  end if;
  if v_slot.date < (now() at time zone 'Asia/Jakarta')::date then
    raise exception 'SLOT_CLOSED';
  end if;
  if v_slot.booked_count + p_party_size > v_slot.capacity then
    raise exception 'SLOT_FULL';
  end if;

  v_number := 'RSV-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' ||
              upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));

  insert into public.cafe_reservations (
    reservation_number, user_id, slot_id, name, phone, party_size,
    pet_count, status, terms_accepted, notes
  ) values (
    v_number, p_user_id, p_slot_id, p_name, p_phone, p_party_size,
    p_pet_count, 'pending', true, p_notes
  ) returning id into v_id;

  update public.cafe_slots set booked_count = booked_count + p_party_size where id = p_slot_id;

  return jsonb_build_object('id', v_id, 'reservation_number', v_number);
end;
$$;

create or replace function public.complete_adoption(
  p_application_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_app public.adoption_applications%rowtype;
  v_pet public.adoptable_pets%rowtype;
  v_agreement public.adoption_agreements%rowtype;
begin
  select * into v_app from public.adoption_applications where id = p_application_id for update;
  if v_app.id is null then
    raise exception 'APPLICATION_NOT_FOUND';
  end if;

  select * into v_agreement from public.adoption_agreements where application_id = p_application_id;
  if v_agreement.id is null or v_agreement.signed_at is null then
    raise exception 'AGREEMENT_NOT_SIGNED';
  end if;

  select * into v_pet from public.adoptable_pets where id = v_app.adoptable_pet_id;
  if v_pet.id is null then
    raise exception 'PET_NOT_FOUND';
  end if;

  update public.adoptable_pets set status = 'adopted', updated_at = now() where id = v_pet.id;

  update public.adoption_applications
  set status = 'approved', admin_notes = coalesce(admin_notes, 'Adopsi selesai.'), updated_at = now()
  where id = p_application_id;

  update public.adoption_applications
  set status = 'rejected',
      rejection_reason = 'Hewan ini sudah diadopsi oleh adopter lain.',
      updated_at = now()
  where adoptable_pet_id = v_pet.id and id <> p_application_id
    and status in ('submitted','reviewing','interview');

  insert into public.pets (user_id, name, species, breed, age_years, allergies, notes, photo_url)
  select v_app.user_id, v_pet.name, v_pet.species, v_pet.breed,
         round(coalesce(v_pet.age_months, 12)::numeric / 12, 1),
         null,
         concat_ws(' · ', v_pet.temperament, 'Diadopsi dari Pawnesia'),
         coalesce(v_pet.photos[1], null)
  where not exists (
    select 1 from public.pets p
    where p.user_id = v_app.user_id and lower(p.name) = lower(v_pet.name)
  );

  insert into public.adoption_followups (application_id, due_date, kind)
  values
    (p_application_id, (now() at time zone 'Asia/Jakarta')::date + 7, 'minggu_1'),
    (p_application_id, (now() at time zone 'Asia/Jakarta')::date + 30, 'bulan_1')
  on conflict (application_id, kind) do nothing;

  insert into public.notifications (user_id, audience, title, body, link)
  values (
    v_app.user_id, 'user', 'Adopsi selesai',
    'Selamat! ' || v_pet.name || ' sekarang resmi menjadi bagian keluargamu.',
    '/akun/adopsi/' || p_application_id
  );

  return jsonb_build_object('application_id', p_application_id, 'pet_name', v_pet.name);
end;
$$;

-- ── Grants for atomic functions ────────────────────────────────────────────

revoke all on function public.create_order(uuid, uuid, jsonb, text, numeric, text, text, text, text) from public;
revoke all on function public.cancel_order(text, uuid) from public;
revoke all on function public.reserve_cafe_slot(uuid, text, text, int, int, text, uuid) from public;
revoke all on function public.complete_adoption(uuid) from public;
grant execute on function public.create_order(uuid, uuid, jsonb, text, numeric, text, text, text, text) to service_role;
grant execute on function public.cancel_order(text, uuid) to service_role;
grant execute on function public.reserve_cafe_slot(uuid, text, text, int, int, text, uuid) to service_role;
grant execute on function public.complete_adoption(uuid) to service_role;
grant execute on function public.current_role() to anon, authenticated, service_role;
grant execute on function public.is_staff() to anon, authenticated, service_role;
grant execute on function public.is_super_admin() to anon, authenticated, service_role;

-- ── Row Level Security ─────────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.pets enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.vouchers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.voucher_redemptions enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.reviews enable row level security;
alter table public.services enable row level security;
alter table public.staff enable row level security;
alter table public.service_bookings enable row level security;
alter table public.room_types enable row level security;
alter table public.rooms enable row level security;
alter table public.hotel_bookings enable row level security;
alter table public.daily_reports enable row level security;
alter table public.adoptable_pets enable row level security;
alter table public.adoption_favorites enable row level security;
alter table public.adoption_applications enable row level security;
alter table public.adoption_agreements enable row level security;
alter table public.adoption_followups enable row level security;
alter table public.cafe_tables enable row level security;
alter table public.menu_items enable row level security;
alter table public.cafe_slots enable row level security;
alter table public.cafe_reservations enable row level security;
alter table public.cafe_orders enable row level security;
alter table public.cafe_order_items enable row level security;
alter table public.events enable row level security;
alter table public.event_tickets enable row level security;
alter table public.notifications enable row level security;
alter table public.webhook_logs enable row level security;

-- Profiles
create policy "profiles_select_own_or_staff" on public.profiles
  for select using (id = auth.uid() or public.is_staff());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Pets
create policy "pets_select_own" on public.pets for select using (user_id = auth.uid() or public.is_staff());
create policy "pets_insert_own" on public.pets for insert with check (user_id = auth.uid());
create policy "pets_update_own" on public.pets for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "pets_delete_own" on public.pets for delete using (user_id = auth.uid());

-- Addresses
create policy "addresses_select_own" on public.addresses for select using (user_id = auth.uid() or public.is_staff());
create policy "addresses_insert_own" on public.addresses for insert with check (user_id = auth.uid());
create policy "addresses_update_own" on public.addresses for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "addresses_delete_own" on public.addresses for delete using (user_id = auth.uid());

-- Public catalog
create policy "categories_public_read" on public.categories for select using (true);
create policy "products_public_read" on public.products for select using (is_active);
create policy "variants_public_read" on public.product_variants for select using (is_active);
create policy "services_public_read" on public.services for select using (is_active or public.is_staff());
create policy "staff_public_read" on public.staff for select using (is_active or public.is_staff());
create policy "rooms_public_read" on public.room_types for select using (is_active or public.is_staff());
create policy "adoptable_pets_public_read" on public.adoptable_pets for select using (true);
create policy "menu_public_read" on public.menu_items for select using (is_active or public.is_staff());
create policy "tables_public_read" on public.cafe_tables for select using (true);
create policy "slots_public_read" on public.cafe_slots for select using (true);
create policy "events_public_read" on public.events for select using (is_active or public.is_staff());
create policy "reviews_public_read" on public.reviews for select using (is_published or user_id = auth.uid() or public.is_staff());
create policy "reviews_insert_own" on public.reviews for insert with check (user_id = auth.uid());
create policy "reviews_update_own" on public.reviews for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "reviews_delete_own" on public.reviews for delete using (user_id = auth.uid());

-- Carts are only accessed server-side with service_role.
-- Orders
create policy "orders_select_own" on public.orders for select using (user_id = auth.uid() or public.is_staff());
create policy "order_items_select_own" on public.order_items for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())
  )
);
create policy "payments_select_own" on public.payments for select using (user_id = auth.uid() or public.is_staff());
create policy "shipments_select_own" on public.shipments for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())
  )
);
create policy "voucher_redemptions_select_own" on public.voucher_redemptions for select using (user_id = auth.uid() or public.is_staff());

-- Vouchers: admin only (validated server-side at checkout)
create policy "vouchers_staff_read" on public.vouchers for select using (public.is_staff());
create policy "vouchers_super_admin_write" on public.vouchers for all using (public.is_super_admin()) with check (public.is_super_admin());

-- Bookings
create policy "service_bookings_select_own" on public.service_bookings for select using (user_id = auth.uid() or public.is_staff());
create policy "hotel_bookings_select_own" on public.hotel_bookings for select using (user_id = auth.uid() or public.is_staff());
create policy "daily_reports_select_own" on public.daily_reports for select using (
  exists (
    select 1 from public.hotel_bookings b
    where b.id = hotel_booking_id and (b.user_id = auth.uid() or public.is_staff())
  )
);
create policy "cafe_reservations_select_own" on public.cafe_reservations for select using (user_id = auth.uid() or public.is_staff());
create policy "event_tickets_select_own" on public.event_tickets for select using (user_id = auth.uid() or public.is_staff());
create policy "notifications_select_own" on public.notifications for select using (
  (user_id = auth.uid()) or (public.is_staff() and audience = 'admin')
);
create policy "notifications_update_own" on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Adoption
create policy "adoption_favorites_own" on public.adoption_favorites for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "adoption_applications_select_own" on public.adoption_applications for select
  using (user_id = auth.uid() or public.is_staff());
create policy "adoption_applications_insert_own" on public.adoption_applications for insert
  with check (user_id = auth.uid() and status = 'submitted');
create policy "adoption_agreements_select_own" on public.adoption_agreements for select using (
  exists (
    select 1 from public.adoption_applications a
    where a.id = application_id and (a.user_id = auth.uid() or public.is_staff())
  )
);
create policy "adoption_followups_select_own" on public.adoption_followups for select using (
  exists (
    select 1 from public.adoption_applications a
    where a.id = application_id and (a.user_id = auth.uid() or public.is_staff())
  )
);

-- Staff can read operational data (writes happen via server-side role checks).
create policy "orders_staff_read" on public.orders for select using (public.is_staff());
create policy "hotel_staff_read" on public.hotel_bookings for select using (public.is_staff());
create policy "service_bookings_staff_read" on public.service_bookings for select using (public.is_staff());
create policy "applications_staff_read" on public.adoption_applications for select using (public.is_staff());
create policy "cafe_reservations_staff_read" on public.cafe_reservations for select using (public.is_staff());

-- Product/catalog writes for super admin via API (normal app uses service role).
create policy "categories_admin_write" on public.categories for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "products_admin_write" on public.products for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "variants_admin_write" on public.product_variants for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "services_admin_write" on public.services for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "staff_admin_write" on public.staff for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "room_types_admin_write" on public.room_types for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "rooms_admin_write" on public.rooms for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "adoptable_pets_admin_write" on public.adoptable_pets for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "menu_admin_write" on public.menu_items for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "events_admin_write" on public.events for all using (public.is_super_admin()) with check (public.is_super_admin());
create policy "webhook_logs_staff_read" on public.webhook_logs for select using (public.is_super_admin());

-- ── Table privileges ───────────────────────────────────────────────────────

grant usage on schema public to anon, authenticated, service_role;

grant select on public.categories, public.products, public.product_variants,
  public.services, public.staff, public.room_types, public.adoptable_pets,
  public.menu_items, public.cafe_tables, public.cafe_slots, public.events,
  public.reviews
  to anon, authenticated;

grant select, insert, update, delete on public.profiles to authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name, phone, avatar_url) on public.profiles to authenticated;

grant select, insert, update, delete on public.pets, public.addresses to authenticated;
grant select on public.orders, public.order_items, public.payments, public.shipments,
  public.service_bookings, public.hotel_bookings, public.daily_reports,
  public.adoption_applications, public.adoption_agreements, public.adoption_followups,
  public.adoption_favorites, public.cafe_reservations, public.event_tickets,
  public.notifications, public.voucher_redemptions
  to authenticated;
grant insert on public.adoption_applications to authenticated;
grant insert, update, delete on public.adoption_favorites to authenticated;
grant insert on public.reviews to authenticated;
grant update, delete on public.reviews to authenticated;
grant update (is_read) on public.notifications to authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- ── Storage buckets ────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('documents', 'documents', false, 5242880, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
