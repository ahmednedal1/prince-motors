-- Prince Motors — Migration 003: Maintenance Services Catalog & Service Bookings
-- Mirrors Prince Auto Care's 10-service catalog with strict Supabase RLS

create table if not exists public.maintenance_services (
  id text primary key,
  number text not null,
  slug text not null unique,
  title text not null,
  pricing_title text not null,
  category text not null check (category in ('Fluids', 'Tires', 'Brakes', 'Suspension', 'Electrical', 'General Repair')),
  price_display text not null,
  base_price numeric(10,2) not null check (base_price >= 0),
  price_type text not null default 'fixed' check (price_type in ('fixed', 'starting_at', 'hourly')),
  price_note text not null default '',
  description text not null,
  when_to_book text not null default '',
  what_to_expect jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_maintenance_services_order on public.maintenance_services (active, sort_order asc);

drop trigger if exists trg_maintenance_services_updated_at on public.maintenance_services;
create trigger trg_maintenance_services_updated_at
  before update on public.maintenance_services
  for each row execute function public.set_updated_at();

alter table public.maintenance_services enable row level security;

drop policy if exists "Public can view active maintenance services" on public.maintenance_services;
create policy "Public can view active maintenance services"
  on public.maintenance_services for select to anon, authenticated
  using (active = true);

drop policy if exists "Admin can view all maintenance services" on public.maintenance_services;
create policy "Admin can view all maintenance services"
  on public.maintenance_services for select to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can insert maintenance services" on public.maintenance_services;
create policy "Admin can insert maintenance services"
  on public.maintenance_services for insert to authenticated
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can update maintenance services" on public.maintenance_services;
create policy "Admin can update maintenance services"
  on public.maintenance_services for update to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can delete maintenance services" on public.maintenance_services;
create policy "Admin can delete maintenance services"
  on public.maintenance_services for delete to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

-- Service Appointments / Maintenance Bookings table
create table if not exists public.service_bookings (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  vehicle_year integer,
  vehicle_make text not null,
  vehicle_model text not null,
  selected_services jsonb not null default '[]'::jsonb,
  estimated_total numeric(10,2) default 0,
  preferred_date date,
  preferred_time text,
  notes text,
  status text not null default 'new' check (status in ('new', 'contacted', 'approved', 'closed')),
  internal_notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_service_bookings_created_at on public.service_bookings (created_at desc);

alter table public.service_bookings enable row level security;

drop policy if exists "Public can book maintenance services" on public.service_bookings;
create policy "Public can book maintenance services"
  on public.service_bookings for insert to anon, authenticated
  with check (
    length(trim(full_name)) >= 2
    and position('@' in email) > 1
    and length(trim(phone)) >= 7
  );

drop policy if exists "Admin can select service_bookings" on public.service_bookings;
create policy "Admin can select service_bookings"
  on public.service_bookings for select to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can update service_bookings" on public.service_bookings;
create policy "Admin can update service_bookings"
  on public.service_bookings for update to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin')
  with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

drop policy if exists "Admin can delete service_bookings" on public.service_bookings;
create policy "Admin can delete service_bookings"
  on public.service_bookings for delete to authenticated
  using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'admin');

grant select on public.maintenance_services to anon, authenticated;
grant insert, update, delete on public.maintenance_services to authenticated;
grant insert on public.service_bookings to anon, authenticated;
grant select, update, delete on public.service_bookings to authenticated;

-- Seed all 10 Prince Auto Care maintenance services idempotently
insert into public.maintenance_services (
  id, number, slug, title, pricing_title, category, price_display, base_price, price_type, price_note, description, when_to_book, what_to_expect, sort_order
) values
('pm-srv-01','01','oil-change','Full Synthetic Oil Change','Full synthetic oil change (up to 4 liters)','Fluids','$80.00',80,'fixed','For up to 4 litres of oil and a filter.','Full synthetic oil and filter service to help protect your engine.','Generally every 5,000–10,000 km or 6–12 months, depending on your vehicle. Follow your owner''s manual.','["Up to 4 liters of full synthetic oil","Oil filter replacement","Fluid and visible leak check"]'::jsonb,1),
('pm-srv-02','02','transmission-fluid','Transmission Fluid Service','Transmission fluid service','Fluids','Starting at $140.00',140,'starting_at','Final price depends on the vehicle and fluid required.','Transmission fluid service tailored to your vehicle''s fluid and service requirements.','Check your owner''s manual. Some vehicles call for service around 60,000–100,000 km; intervals vary.','["Vehicle-specific fluid review","Service recommendations","Final price confirmed before work"]'::jsonb,2),
('pm-srv-03','03','coolant-fluid','Coolant Fluid Service','Coolant fluid service','Fluids','Starting at $140.00',140,'starting_at','We''ll confirm the final price before work begins.','Coolant service based on your vehicle''s cooling-system requirements.','Follow your owner''s manual. Some vehicles need coolant service around 5 years or 100,000 km.','["Vehicle-specific coolant review","Cooling-system service planning","Final price confirmed before work"]'::jsonb,3),
('pm-srv-04','04','differential-transfer-case','Differential & Transfer-Case','Differential and transfer-case service','Fluids','$140.00',140,'fixed','We''ll confirm the service and price for your vehicle before work begins.','Differential and transfer-case fluid service to help protect drivetrain components.','Follow your owner''s manual. A general guide for AWD and 4x4 vehicles is around 50,000–100,000 km.','["Vehicle-specific fluid review","Differential or transfer-case service","Price confirmed before work"]'::jsonb,4),
('pm-srv-05','05','seasonal-tire-change-on-rims','Seasonal Tire Change (On Rims)','Seasonal tire change (on rims)','Tires','$50.00',50,'fixed','For tires already mounted on rims.','Seasonal change for complete wheel-and-tire assemblies already mounted on rims.','Usually twice a year when changing between winter and warm-weather tires.','["Seasonal wheel changeover","Tire and wheel condition check","Clear service handoff"]'::jsonb,5),
('pm-srv-06','06','seasonal-tire-change-off-rims','Seasonal Tire Change (Off Rims)','Seasonal tire change (off rims)','Tires','Starting at $90.00',90,'starting_at','Seasonal tire change requiring tire mounting and balancing.','Seasonal tire service that includes mounting and balancing tires on wheels.','Usually twice a year if you use separate seasonal tire sets.','["Tire removal and mounting","Balancing as required","Final price confirmed before work"]'::jsonb,6),
('pm-srv-07','07','brake-service','Brake Service','Front/rear ceramic brake pads and rotors','Brakes','Starting at $400.00',400,'starting_at','Final price depends on your vehicle and the work required.','Front or rear ceramic brake pad and rotor service, with an inspection to assess what your vehicle needs.','Have brakes inspected every 8,000–10,000 km or 6 months, or sooner if you hear squealing or vibration.','["Ceramic brake pads and rotor service","Brake-system inspection","Clear repair recommendations"]'::jsonb,7),
('pm-srv-08','08','suspension','Suspension Work','Suspension work','Suspension','Starting at $80.00',80,'starting_at','We''ll confirm the work and final price with you.','Suspension, steering, and ride-quality inspection and service.','Inspect during routine service or if you notice clunking, pulling, or uneven tire wear.','["Suspension inspection","Vehicle-specific repair plan","Final price confirmed before work"]'::jsonb,8),
('pm-srv-09','09','electrical-diagnostics-repair','Electrical Diagnostics & Repair','Electrical Diagnostics & Repair','Electrical','$100.00 / hour',100,'hourly','Labour billed by the hour. We''ll confirm estimated work before repairs begin.','Electrical system diagnosis and repair for warning lights, starting problems, battery drain, or accessories.','Book an inspection if your vehicle shows an electrical warning light or starting issue.','["Electrical-system diagnostics","Vehicle-specific troubleshooting","Estimated work confirmed before repairs"]'::jsonb,9),
('pm-srv-10','10','hourly-service','General Repair','General Repair (Workshop Labour)','General Repair','$100.00 / hour',100,'hourly','Per hour of workshop labour. We''ll confirm the estimated time before work begins.','Workshop labour for diagnosis and repairs billed by the hour.','Book when your vehicle needs repair or diagnostic work outside fixed-price services.','["Concern-based inspection and repair","Labour billed by the hour","Scope confirmed before work"]'::jsonb,10)
on conflict (id) do nothing;
