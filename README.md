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
  - **Homepage (`/`):** Hero search + quick chips + 3 CTAs + 3D Showroom + Emerald Info Bar, instant-filter Featured Inventory, Why Prince Motors authority band, Financing split section, Verified Google Reviews, About + GTA area pills, Visit & live-hours Map, and unified 5-column SEO Footer.
  - **Inventory Showroom (`/vehicles`):** Full 11-filter slide-over drawer (`Body Style`, `Make`, `Model`, `Price`, `Mileage`, `Year`, `Exterior Colour`, `Drivetrain`, `Engine`, `Fuel`, `Transmission`), 12-option sorting, inline financing promo card, Saved Garage wishlist, side-by-side 3-vehicle Compare modal, and interactive CARFAX Verified summary modal.
  - **Vehicle Detail Pages (`/inventory/[slug]`):** Sticky multi-photo gallery + 3D Inspect toggle, emerald concierge pricing sidebar, 7-icon specs grid, 12 collapsible feature categories, live Ontario 13% HST Payment Calculator, `Make It Yours` inquiry form, and Similar Vehicles showcase.
  - **Famous 9-Step Financing Wizard (`/financing`):** Animated step-by-step Ontario credit application paired with synchronized Payment Calculator.
  - **Sell / Trade Your Car (`/sell-your-car`):** 9-field valuation form + drag-and-drop 5-photo uploader wired to Supabase Storage (`trade-in-photos`).
  - **Test Drive (`/test-drive`), Contact (`/contact`), About Us (`/about-us`), Bad Credit Loans (`/bad-credit-car-loans`), Local GTA Pages (`/areas/[city]`), and Privacy Policy (`/privacy-policy`).**

## Supabase Setup
1. Create a Supabase project (recommended region: `ca-central-1`).
2. Run [`supabase/migrations/001_prince_motors_schema.sql`](supabase/migrations/001_prince_motors_schema.sql) in the Supabase SQL Editor (creates all 7 tables, B-tree indexes, strict Row-Level Security policies, least-privilege grants, and the `trade-in-photos` Storage bucket).
3. Run [`supabase/seed.sql`](supabase/seed.sql) to populate all 16 showroom vehicles and verified reviews.
4. Copy `.env.example` to `.env.local` and set:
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
