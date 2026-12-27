# Prince Motors — Interactive 3D Luxury Dealership Platform

A flagship Next.js (App Router), React, TypeScript, Three.js (React Three Fiber), Framer Motion, and Supabase automotive dealership platform engineered for **Prince Motors** (Mississauga, Ontario).

## Design System — Strict 70 / 20 / 10 Brand Ratio
Sampled directly from the official Prince Motors emblem:
- **70% White & Gallery Porcelain:** `#FFFFFF` / `#F7F9F7`
- **20% Prince British Racing Green:** `#023016` (`#01210F` deep, `#064B24` highlight)
- **10% Prince Royal Burnished Gold:** `#B08831` (`#C9A043` / `#E2C069` highlights)

## Key Features
- **Real-Time Interactive 3D Showroom Stage (Three.js / React Three Fiber):** Sculpted clearcoat metallic vehicle on an architectural white/emerald/gold turntable with live paint-finish switching, body-style silhouettes, 360° orbit controls, LED light toggle, and smooth camera angle presets — both in the Homepage Hero and inside every Vehicle Detail Page's **3D Inspect Mode**.
- **Complete Dealership Conversion Suite:**
  - **Homepage (`/`):** Hero search + quick chips + 3 CTAs + Full-Bleed American Muscle Cinema Intro + Emerald Info Bar, Ford F-Series 2-Up & 3-Up Showcase, instant-filter Featured Inventory, **Prince Auto Care Maintenance Showcase (`#maintenance`)**, Why Prince Motors authority band, Financing split section, Verified Google Reviews, About + GTA area pills, Visit & live-hours Map, and unified 5-column SEO Footer.
  - **Maintenance & Auto Care (`/maintenance`):** All 10 transparent CAD workshop services modeled after Prince Auto Care (Full Synthetic Oil Change, Transmission Fluid, Coolant, Differential & Transfer-Case, Seasonal Tire Change On/Off Rims, Brake Service, Suspension Work, Electrical Diagnostics, General Repair), multi-service estimate builder, online appointment booking, and direct Call/WhatsApp concierge.
  - **Inventory Showroom (`/vehicles`):** Full 11-filter slide-over drawer (`Body Style`, `Make`, `Model`, `Price`, `Mileage`, `Year`, `Exterior Colour`, `Drivetrain`, `Engine`, `Fuel`, `Transmission`), 12-option sorting, inline financing promo card, Saved Garage wishlist, side-by-side 3-vehicle Compare modal, and interactive CARFAX Verified summary modal.
  - **Vehicle Detail Pages (`/inventory/[slug]`):** Sticky multi-photo gallery + 3D Inspect toggle, emerald concierge pricing sidebar, 7-icon specs grid, 12 collapsible feature categories, live Ontario 13% HST Payment Calculator, `Make It Yours` inquiry form, and Similar Vehicles showcase.
  - **Famous 9-Step Financing Wizard (`/financing`):** Animated step-by-step Ontario credit application paired with synchronized Payment Calculator.
  - **Sell / Trade Your Car (`/sell-your-car`):** 9-field valuation form + drag-and-drop 5-photo uploader wired to Supabase Storage (`trade-in-photos`).
  - **Test Drive (`/test-drive`), Contact (`/contact`), About Us (`/about-us`), Bad Credit Loans (`/bad-credit-car-loans`), Local GTA Pages (`/areas/[city]`), and Privacy Policy (`/privacy-policy`).**

## Owner Admin Studio (`/admin`)
The dealership owner can manage **everything** on the website from `/admin` (accessible via the `Owner Portal` link in the footer):
- **Inventory & Pricing Manager:** Add new cars, quick-edit sale & original prices inline, mark `Available / Pending / Sold`, toggle Homepage Featured, drag-and-drop vehicle photos (`vehicle-photos` Storage bucket), or delete cars.
- **Maintenance Pricing Manager:** Edit service titles, CAD pricing labels, starting prices, duration estimates, descriptions, and active visibility for all 10 Prince Auto Care workshop services live.
- **Full-Site CMS:** Edit dealership name, phone, email, address, 7-day showroom hours, social links, hero headlines, custom intro `.mp4` video upload/URL, F-Series section copy, About Us story, and Ontario financing calculator defaults (HST %, APR %, term).
- **Client Reviews & Concierge CRM Leads:** Manage published Google reviews and track all 6 incoming lead streams (`Make It Yours`, `9-Step Financing`, `Sell / Trade-In`, `Test Drives`, `Maintenance Bookings`, `Contact`).

## Supabase Setup
1. Create a Supabase project (recommended region: `ca-central-1`).
2. Run [`supabase/migrations/001_prince_motors_schema.sql`](supabase/migrations/001_prince_motors_schema.sql), [`supabase/migrations/002_admin_cms_and_auth.sql`](supabase/migrations/002_admin_cms_and_auth.sql), and [`supabase/migrations/003_maintenance_services.sql`](supabase/migrations/003_maintenance_services.sql) in the Supabase SQL Editor.
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate the full showroom inventory (American Muscle, Ford F-Series flagship lineup, luxury & everyday fleet) and verified reviews.
4. Create your owner user in **Supabase Auth → Users** (`ahmednedal25@gmail.com`) and grant admin role in SQL Editor:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
   where email = 'ahmednedal25@gmail.com';
   ```
5. Copy `.env.example` to `.env.local` and set:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   ```

## Local Development
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
