-- Prince Motors — Migration 002: Owner Admin Portal, Full-Site CMS & Admin RLS
-- Security rules strictly followed:
--   - Uses auth.jwt() -> 'app_metadata' ->> 'role' = 'admin' (NEVER user_metadata)
--   - Wraps auth.jwt() inside (select ...) for Postgres initPlan performance
--   - Every UPDATE policy enforces both USING and WITH CHECK
--   - Explicit TO authenticated / TO anon clauses (no deprecated auth.role())
--
-- To grant admin access to Ahmed's owner account in Supabase SQL Editor after creating the user:
--   update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
--   where email = 'ahmednedal25@gmail.com';

-- ---------------------------------------------------------------------------
-- 1. SITE SETTINGS (Full-Site CMS — singleton row 'default')
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  dealership_name text not null default 'Prince Motors',
  legal_name text not null default 'Prince Motors Inc.',
  tagline text not null default 'Mississauga''s Premier Pre-Owned & Luxury Automotive Showroom',
  phone text not null default '905-279-9990',
  email text not null default 'concierge@princemotors.ca',
  address_line1 text not null default '700 Burnhamthorpe Rd W, Unit 2',
  city text not null default 'Mississauga',
  province text not null default 'ON',
  postal_code text not null default 'L5C 2R9',
  maps_directions_url text not null default 'https://www.google.com/maps/dir/?api=1&destination=700+Burnhamthorpe+Rd+W+Unit+2+Mississauga+ON+L5C+2R9',
  maps_embed_url text not null default 'https://www.openstreetmap.org/export/embed.html?bbox=-79.6710%2C43.5625%2C-79.6390%2C43.5835&layer=mapnik&marker=43.5731%2C-79.6549',
  instagram_url text not null default 'https://instagram.com/princemotorsgta',
  facebook_url text not null default 'https://facebook.com/princemotorsgta',
  hours jsonb not null default '[]'::jsonb,
  hero_eyebrow text not null default 'Mississauga Used & Luxury Car Dealership',
  hero_headline text not null default 'Buy or sell your next vehicle —',
  hero_headline_accent text not null default 'online or in person.',
  hero_subheadline text not null default 'Located in the heart of Mississauga, Prince Motors has proudly served over 10,000 GTA clients with inspected luxury & everyday vehicles.',
  intro_video_url text not null default '',
  cinema_title text not null default 'The Ford F-Series® & Prince Collection',
  cinema_subtitle text not null default 'Commanding F-150® Raptor, Super Duty® Diesel, and Lightning Platinum trucks alongside Mississauga''s finest inspected luxury fleet.',
  cinema_scenes jsonb not null default '[]'::jsonb,
  fseries_headline text not null default 'These trucks go to work — and arrive in royal style.',
  fseries_subheadline text not null default 'Inspired by the iconic Ford F-Series® heritage: explore F-150®, Raptor, Lightning Electric, and Super Duty® diesel trucks right here in Mississauga.',
  about_headline text not null default 'Mississauga''s family-friendly luxury dealership, where buying a car is quick, easy, and effortless.',
  about_body_1 text not null default 'At Prince Motors, we combine boutique showroom hospitality with transparent market pricing. Every vehicle is hand-selected, 150-point inspected, and paired with clear CARFAX documentation so you can buy with complete peace of mind.',
  about_body_2 text not null default 'Whether you are upgrading into a flagship Ford F-Series or European SUV, or exploring flexible Ontario financing, our specialists work respectfully around your monthly goals.',
  ontario_hst_rate numeric(5,2) not null default 13.00,
  default_apr numeric(5,2) not null default 7.99,
  default_term_months integer not null default 84,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public can view site settings" on public.site_settings;
create policy "Public can view site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert site settings" on public.site_settings;
create policy "Admin can insert site settings"
  on public.site_settings
  for insert
  to authenticated
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can update site settings" on public.site_settings;
create policy "Admin can update site settings"
  on public.site_settings
  for update
  to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

insert into public.site_settings (id) values ('default') on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 2. CRM STATUS & NOTES COLUMNS ON ALL 5 LEAD TABLES
-- ---------------------------------------------------------------------------
alter table public.vehicle_inquiries
  add column if not exists status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'closed')),
  add column if not exists internal_notes text;

alter table public.financing_applications
  add column if not exists status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'closed')),
  add column if not exists internal_notes text;

alter table public.sell_car_requests
  add column if not exists status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'closed')),
  add column if not exists internal_notes text;

alter table public.test_drive_bookings
  add column if not exists status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'closed')),
  add column if not exists internal_notes text;

alter table public.contact_messages
  add column if not exists status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'closed')),
  add column if not exists internal_notes text;

-- ---------------------------------------------------------------------------
-- 3. ADMIN FULL MANAGEMENT POLICIES FOR VEHICLES & REVIEWS
-- ---------------------------------------------------------------------------
drop policy if exists "Admin can view all vehicles" on public.vehicles;
create policy "Admin can view all vehicles"
  on public.vehicles for select to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can insert vehicles" on public.vehicles;
create policy "Admin can insert vehicles"
  on public.vehicles for insert to authenticated
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can update vehicles" on public.vehicles;
create policy "Admin can update vehicles"
  on public.vehicles for update to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can delete vehicles" on public.vehicles;
create policy "Admin can delete vehicles"
  on public.vehicles for delete to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can view all reviews" on public.reviews;
create policy "Admin can view all reviews"
  on public.reviews for select to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can insert reviews" on public.reviews;
create policy "Admin can insert reviews"
  on public.reviews for insert to authenticated
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can update reviews" on public.reviews;
create policy "Admin can update reviews"
  on public.reviews for update to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can delete reviews" on public.reviews;
create policy "Admin can delete reviews"
  on public.reviews for delete to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- ---------------------------------------------------------------------------
-- 4. ADMIN CRM POLICIES ON ALL 5 LEAD TABLES (SELECT / UPDATE / DELETE)
-- ---------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'vehicle_inquiries',
    'financing_applications',
    'sell_car_requests',
    'test_drive_bookings',
    'contact_messages'
  ] loop
    execute format('drop policy if exists "Admin can select %1$s" on public.%1$s', tbl);
    execute format(
      'create policy "Admin can select %1$s" on public.%1$s for select to authenticated using ((select (auth.jwt() -> ''app_metadata'' ->> ''role'')) = ''admin'')',
      tbl
    );
    execute format('drop policy if exists "Admin can update %1$s" on public.%1$s', tbl);
    execute format(
      'create policy "Admin can update %1$s" on public.%1$s for update to authenticated using ((select (auth.jwt() -> ''app_metadata'' ->> ''role'')) = ''admin'') with check ((select (auth.jwt() -> ''app_metadata'' ->> ''role'')) = ''admin'')',
      tbl
    );
    execute format('drop policy if exists "Admin can delete %1$s" on public.%1$s', tbl);
    execute format(
      'create policy "Admin can delete %1$s" on public.%1$s for delete to authenticated using ((select (auth.jwt() -> ''app_metadata'' ->> ''role'')) = ''admin'')',
      tbl
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 5. LEAST-PRIVILEGE GRANTS FOR AUTHENTICATED ROLE (RLS enforces admin-only)
-- ---------------------------------------------------------------------------
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant insert, update, delete on public.vehicles to authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant select, update, delete on public.vehicle_inquiries to authenticated;
grant select, update, delete on public.financing_applications to authenticated;
grant select, update, delete on public.sell_car_requests to authenticated;
grant select, update, delete on public.test_drive_bookings to authenticated;
grant select, update, delete on public.contact_messages to authenticated;

-- ---------------------------------------------------------------------------
-- 6. SUPABASE STORAGE BUCKET FOR DEALER VEHICLE PHOTOS (PUBLIC READ / ADMIN WRITE)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vehicle-photos',
  'vehicle-photos',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Public can read vehicle photos" on storage.objects;
create policy "Public can read vehicle photos"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'vehicle-photos');

drop policy if exists "Admin can upload vehicle photos" on storage.objects;
create policy "Admin can upload vehicle photos"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'vehicle-photos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

drop policy if exists "Admin can update vehicle photos" on storage.objects;
create policy "Admin can update vehicle photos"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'vehicle-photos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  )
  with check (
    bucket_id = 'vehicle-photos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

drop policy if exists "Admin can delete vehicle photos" on storage.objects;
create policy "Admin can delete vehicle photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'vehicle-photos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );

drop policy if exists "Admin can read trade-in photos" on storage.objects;
create policy "Admin can read trade-in photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'trade-in-photos'
    and (select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin'
  );
