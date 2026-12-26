-- Prince Motors — Production PostgreSQL / Supabase Schema
-- Follows Supabase Security & Postgres Best Practices:
--   - RLS enabled on every public table
--   - Explicit TO anon, authenticated policies (no deprecated auth.role())
--   - Zero public SELECT exposure on customer PII lead tables
--   - Proper B-tree indexes on filter, sort, and foreign key columns
--   - SECURITY INVOKER trigger function with fixed search_path

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helper trigger: keep updated_at fresh (SECURITY INVOKER + fixed search_path)
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. VEHICLES (Inventory catalog — public read when available)
-- ---------------------------------------------------------------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  stock_number text not null unique,
  vin text not null unique,
  year integer not null check (year >= 1990 and year <= 2030),
  make text not null,
  model text not null,
  trim text not null,
  body_style text not null check (body_style in ('SUV / Crossover', 'Sedan', 'Coupe', 'Truck', 'Minivan / Van')),
  price integer not null check (price > 0),
  original_price integer check (original_price is null or original_price >= price),
  mileage integer not null check (mileage >= 0),
  exterior_color text not null,
  exterior_hex text not null default '#023016',
  interior_color text not null default 'Obsidian Leather',
  transmission text not null,
  drivetrain text not null,
  engine text not null,
  fuel_type text not null,
  doors text not null default '4-door',
  cylinders text not null default '4 Cylinder',
  featured boolean not null default false,
  status text not null default 'available' check (status in ('available', 'pending', 'sold')),
  carfax_clean boolean not null default true,
  carfax_url text,
  one_owner boolean not null default false,
  no_accidents boolean not null default true,
  badges jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  description text not null,
  features jsonb not null default '{}'::jsonb,
  model_3d_style text not null default 'suv' check (model_3d_style in ('suv', 'sedan', 'coupe', 'truck', 'van')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_vehicles_available_featured on public.vehicles (status, featured, created_at desc);
create index if not exists idx_vehicles_body_style on public.vehicles (body_style);
create index if not exists idx_vehicles_make_model on public.vehicles (make, model);
create index if not exists idx_vehicles_price on public.vehicles (price);
create index if not exists idx_vehicles_mileage on public.vehicles (mileage);
create index if not exists idx_vehicles_year on public.vehicles (year desc);

drop trigger if exists trg_vehicles_updated_at on public.vehicles;
create trigger trg_vehicles_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

alter table public.vehicles enable row level security;

drop policy if exists "Public can view available vehicles" on public.vehicles;
create policy "Public can view available vehicles"
  on public.vehicles
  for select
  to anon, authenticated
  using (status = 'available');

-- ---------------------------------------------------------------------------
-- 2. REVIEWS (Verified Google & client testimonials — public read when published)
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  city text not null,
  vehicle_purchased text not null,
  rating smallint not null default 5 check (rating between 1 and 5),
  quote text not null,
  source text not null default 'Google Review',
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_published_order on public.reviews (published, sort_order asc);

alter table public.reviews enable row level security;

drop policy if exists "Public can view published reviews" on public.reviews;
create policy "Public can view published reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (published = true);

-- ---------------------------------------------------------------------------
-- 3. VEHICLE INQUIRIES ("Make It Yours" lead capture — insert-only for public)
-- ---------------------------------------------------------------------------
create table if not exists public.vehicle_inquiries (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references public.vehicles(id) on delete set null,
  vehicle_title text not null,
  vehicle_vin text,
  vehicle_stock text,
  full_name text not null,
  email text not null,
  phone text not null,
  comments text,
  preferred_contact text not null default 'phone',
  created_at timestamptz not null default now()
);

create index if not exists idx_vehicle_inquiries_vehicle_id on public.vehicle_inquiries (vehicle_id);
create index if not exists idx_vehicle_inquiries_created_at on public.vehicle_inquiries (created_at desc);

alter table public.vehicle_inquiries enable row level security;

drop policy if exists "Public can submit vehicle inquiries" on public.vehicle_inquiries;
create policy "Public can submit vehicle inquiries"
  on public.vehicle_inquiries
  for insert
  to anon, authenticated
  with check (
    length(trim(full_name)) >= 2
    and position('@' in email) > 1
    and length(trim(phone)) >= 7
  );

-- ---------------------------------------------------------------------------
-- 4. FINANCING APPLICATIONS (9-Step Pre-Approval Wizard — insert-only for public)
-- ---------------------------------------------------------------------------
create table if not exists public.financing_applications (
  id uuid primary key default gen_random_uuid(),
  vehicle_type text not null,
  desired_vehicle text,
  desired_vin text,
  monthly_budget text not null,
  has_trade_in boolean not null default false,
  trade_in_details text,
  credit_score_band text not null,
  employment_status text not null,
  monthly_income integer check (monthly_income is null or monthly_income >= 0),
  employer_name text,
  employment_duration text,
  residence_type text not null,
  monthly_housing_payment integer check (monthly_housing_payment is null or monthly_housing_payment >= 0),
  city text not null,
  province text not null default 'Ontario',
  postal_code text,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  date_of_birth text,
  consent_credit_check boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_financing_applications_created_at on public.financing_applications (created_at desc);

alter table public.financing_applications enable row level security;

drop policy if exists "Public can submit financing applications" on public.financing_applications;
create policy "Public can submit financing applications"
  on public.financing_applications
  for insert
  to anon, authenticated
  with check (
    length(trim(first_name)) >= 1
    and length(trim(last_name)) >= 1
    and position('@' in email) > 1
    and length(trim(phone)) >= 7
    and consent_credit_check = true
  );

-- ---------------------------------------------------------------------------
-- 5. SELL / TRADE-IN REQUESTS (with Storage photo URLs — insert-only for public)
-- ---------------------------------------------------------------------------
create table if not exists public.sell_car_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  year integer not null check (year >= 1980 and year <= 2030),
  make text not null,
  model text not null,
  mileage integer not null check (mileage >= 0),
  vin text,
  vehicle_notes text,
  photo_urls jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_sell_car_requests_created_at on public.sell_car_requests (created_at desc);

alter table public.sell_car_requests enable row level security;

drop policy if exists "Public can submit sell car requests" on public.sell_car_requests;
create policy "Public can submit sell car requests"
  on public.sell_car_requests
  for insert
  to anon, authenticated
  with check (
    length(trim(full_name)) >= 2
    and position('@' in email) > 1
    and length(trim(phone)) >= 7
    and length(trim(make)) >= 1
    and length(trim(model)) >= 1
  );

-- ---------------------------------------------------------------------------
-- 6. TEST DRIVE BOOKINGS (insert-only for public)
-- ---------------------------------------------------------------------------
create table if not exists public.test_drive_bookings (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references public.vehicles(id) on delete set null,
  vehicle_title text not null,
  vehicle_vin text,
  full_name text not null,
  email text not null,
  phone text not null,
  preferred_date date not null,
  preferred_time text not null,
  comments text,
  created_at timestamptz not null default now()
);

create index if not exists idx_test_drive_bookings_vehicle_id on public.test_drive_bookings (vehicle_id);
create index if not exists idx_test_drive_bookings_date on public.test_drive_bookings (preferred_date);

alter table public.test_drive_bookings enable row level security;

drop policy if exists "Public can book test drives" on public.test_drive_bookings;
create policy "Public can book test drives"
  on public.test_drive_bookings
  for insert
  to anon, authenticated
  with check (
    length(trim(full_name)) >= 2
    and position('@' in email) > 1
    and length(trim(phone)) >= 7
  );

-- ---------------------------------------------------------------------------
-- 7. CONTACT MESSAGES (insert-only for public)
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  subject text default 'General Inquiry',
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created_at on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Public can submit contact messages" on public.contact_messages;
create policy "Public can submit contact messages"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (
    length(trim(full_name)) >= 2
    and position('@' in email) > 1
    and length(trim(message)) >= 2
  );

-- ---------------------------------------------------------------------------
-- 8. EXPLICIT DATA API GRANTS (Least-privilege principle)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.vehicles to anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert on public.vehicle_inquiries to anon, authenticated;
grant insert on public.financing_applications to anon, authenticated;
grant insert on public.sell_car_requests to anon, authenticated;
grant insert on public.test_drive_bookings to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 9. SUPABASE STORAGE BUCKET FOR TRADE-IN PHOTOS
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'trade-in-photos',
  'trade-in-photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
on conflict (id) do nothing;

drop policy if exists "Public can upload trade-in photos" on storage.objects;
create policy "Public can upload trade-in photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'trade-in-photos');
