"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import type { Review, Vehicle } from "@/types/vehicle";
import type { MaintenanceService } from "@/types/maintenance";
import { DEALERSHIP, buildWhatsAppUrl } from "@/lib/dealership";
import { FSeriesCinemaIntro } from "@/components/hero/FSeriesCinemaIntro";
import { FSeriesModelsShowcase } from "@/components/home/FSeriesModelsShowcase";
import { MaintenanceShowcase } from "@/components/home/MaintenanceShowcase";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { Reveal } from "@/components/ui/Reveal";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

interface HomeClientProps {
  featuredVehicles: Vehicle[];
  totalInventoryCount: number;
  reviews: Review[];
  maintenanceServices: MaintenanceService[];
}

type HomeFilterKey =
  | "all"
  | "muscle"
  | "fseries"
  | "suv"
  | "sedan"
  | "coupe"
  | "under25k"
  | "lowmileage"
  | "electrified";

const FEATURED_FILTERS: { key: HomeFilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "muscle", label: "American Muscle" },
  { key: "fseries", label: "Ford F-Series" },
  { key: "suv", label: "SUVs" },
  { key: "sedan", label: "Sedans" },
  { key: "coupe", label: "Coupes" },
  { key: "under25k", label: "Under $25k" },
  { key: "lowmileage", label: "Low Mileage" },
];

const HERO_CHIPS = [
  { label: "American Muscle", href: "/vehicles?bodyStyle=Coupe" },
  { label: "Ford F-Series", href: "/vehicles?make=Ford" },
  { label: "Shop all", href: "/vehicles" },
  { label: "SUVs", href: "/vehicles?bodyStyle=SUV+%2F+Crossover" },
  { label: "Sedans", href: "/vehicles?bodyStyle=Sedan" },
  { label: "Under $25k", href: "/vehicles?maxPrice=25000" },
];

const WHY_PILLARS = [
  {
    num: "01",
    title: "Experienced & Trusted",
    body: "Over 30 years of combined automotive & finance expertise — proud OMVIC & UCDA registered Mississauga showroom.",
  },
  {
    num: "02",
    title: "Pre-Approval in Minutes",
    body: "Our famous online 2-minute application gives you clear rate options and monthly clarity before you ever step inside.",
  },
  {
    num: "03",
    title: "All Credit Situations",
    body: "Prime bank rates to credit-rebuilding solutions — we partner with 18+ Canadian lenders to tailor plans around your budget.",
  },
  {
    num: "04",
    title: "Concierge Customer First",
    body: "Transparent Carfax reports, 150-point certification, honest answers, and a relaxed gallery atmosphere that never rushes you.",
  },
];

export function HomeClient({
  featuredVehicles,
  totalInventoryCount,
  reviews,
  maintenanceServices,
}: HomeClientProps) {
  const router = useRouter();
  const settings = useSiteSettings();
  const [heroQuery, setHeroQuery] = useState("");
  const phoneHref = `tel:${settings.phone.replace(/[^0-9+]/g, "")}`;
  const emailHref = `mailto:${settings.email}`;
  const fullAddress = `${settings.addressLine1}, ${settings.city}, ${settings.province} ${settings.postalCode}`;
  const [lotSearch, setLotSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<HomeFilterKey>("all");

  const todayIndex = new Date().getDay();

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    router.push(q ? `/vehicles?q=${encodeURIComponent(q)}` : "/vehicles");
  };

  const filteredFeatured = useMemo(() => {
    const q = lotSearch.trim().toLowerCase();
    return featuredVehicles.filter((v) => {
      if (q) {
        const hay =
          `${v.year} ${v.make} ${v.model} ${v.trim} ${v.bodyStyle} ${v.exteriorColor} ${v.fuelType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      switch (activeFilter) {
        case "muscle":
          return (
            v.badges.some((b) => b.toLowerCase().includes("muscle")) ||
            (["Ford", "Dodge", "Chevrolet"].includes(v.make) &&
              v.bodyStyle === "Coupe")
          );
        case "fseries":
          return v.make === "Ford" || v.bodyStyle === "Truck";
        case "suv":
          return v.bodyStyle === "SUV / Crossover";
        case "sedan":
          return v.bodyStyle === "Sedan";
        case "coupe":
          return v.bodyStyle === "Coupe";
        case "under25k":
          return v.price <= 25000;
        case "lowmileage":
          return v.mileage <= 32000;
        case "electrified":
          return (
            v.fuelType.toLowerCase().includes("hybrid") ||
            v.fuelType.toLowerCase().includes("electric")
          );
        default:
          return true;
      }
    });
  }, [featuredVehicles, lotSearch, activeFilter]);

  return (
    <div className="bg-white">
      {/* ====================================================================
          SECTION 1: 70% WHITE ARCHITECTURAL LUXURY HERO + INTERACTIVE 3D STAGE
         ==================================================================== */}
      <section className="pm-studio-grid relative overflow-x-clip bg-gradient-to-b from-white via-[#fafcfa] to-white pt-8 sm:pt-16">
        {/* Soft Architectural Radial Glows (Pure Luxury, zero clutter) */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[360px] w-[100vw] max-w-[880px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(176,136,49,0.11)_0%,rgba(2,48,22,0.035)_45%,transparent_72%)] blur-2xl sm:h-[440px]"
        />

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {/* Editorial Eyebrow + Headline */}
          <div className="mx-auto max-w-4xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#b08831]/35 bg-[#fbf6e9] px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] text-[#023016] uppercase sm:px-4 sm:text-[11px] sm:tracking-[0.18em]"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#b08831]" />
              {settings.heroEyebrow}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 font-serif text-[34px] font-bold leading-[1.1] tracking-[-0.02em] text-[#023016] sm:mt-5 sm:text-[56px] lg:text-[68px]"
            >
              {settings.heroHeadline}{" "}
              <span className="relative inline-block text-[#023016]">
                {settings.heroHeadlineAccent}
                <span className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-gradient-to-r from-[#b08831] via-[#e2c069] to-[#b08831]" />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14 }}
              className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#43574b] sm:mt-5 sm:text-[18.5px]"
            >
              {settings.heroSubheadline}
            </motion.p>

            {/* Centered Search Bar (AutoCity Conversion Architecture) */}
            <motion.form
              onSubmit={handleHeroSearch}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mx-auto mt-6 flex max-w-[660px] items-center rounded-2xl border border-[#d6e0d9] bg-white p-1.5 shadow-[0_16px_42px_rgba(2,48,22,0.08)] transition focus-within:border-[#b08831] sm:mt-7"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[#b08831] sm:ml-3.5 sm:h-5 sm:w-5" />
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search make, model or keyword..."
                className="min-w-0 flex-1 bg-transparent px-2.5 py-2.5 text-sm text-[#023016] placeholder-[#6b7d72] outline-none sm:px-3.5 sm:py-3 sm:text-[15px]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#023016] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#064b24] sm:px-6 sm:py-3 sm:text-[14.5px]"
              >
                Search
              </button>
            </motion.form>

            {/* Quick-Filter Chips */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.26 }}
              className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4 sm:gap-2"
            >
              {HERO_CHIPS.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="rounded-full border border-[#e1e8e3] bg-white px-3.5 py-1.5 text-[11.5px] font-semibold text-[#023016] transition hover:border-[#b08831] hover:bg-[#fbf6e9] sm:px-4 sm:text-xs"
                >
                  {chip.label}
                </Link>
              ))}
            </motion.div>

            {/* 3 Signature Conversion CTAs (Balanced Full-Width Stack on Mobile -> Row on Tablet/Desktop) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32 }}
              className="mx-auto mt-6 grid w-full max-w-sm grid-cols-1 gap-2.5 sm:mt-7 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-3.5"
            >
              <Link
                href="/vehicles"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#023016] px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_14px_30px_rgba(2,48,22,0.22)] transition hover:-translate-y-0.5 hover:bg-[#064b24] sm:px-8 sm:py-4 sm:text-[15.5px]"
              >
                <span>View Inventory</span>
                <ArrowRight className="h-4 w-4 text-[#e2c069]" />
              </Link>

              <Link
                href="/financing"
                className="pm-gold-shimmer inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-extrabold text-white shadow-[0_14px_32px_rgba(176,136,49,0.36)] transition hover:-translate-y-0.5 sm:px-8 sm:py-4 sm:text-[15.5px]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Get Pre-Approved</span>
              </Link>

              <Link
                href="/sell-your-car"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#023016] bg-white px-7 py-3 text-[15px] font-bold text-[#023016] transition hover:-translate-y-0.5 hover:border-[#b08831] hover:bg-[#fbf6e9] sm:px-8 sm:py-3.5 sm:text-[15.5px]"
              >
                <span>Sell Your Car</span>
              </Link>
            </motion.div>
          </div>

          {/* Ford F-Series & Prince Motors Multi-Scene Intro Cinema Reel */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-10 max-w-6xl"
          >
            <FSeriesCinemaIntro />
          </motion.div>
        </div>

        {/* Hero Bottom Emerald Architectural Info Bar (AutoCity Parity in Logo Green + Gold) */}
        <div className="pm-emerald-gradient mt-12 border-t border-[#b08831]/40 text-white">
          <div className="mx-auto grid max-w-[1320px] grid-cols-1 divide-y divide-white/15 px-4 py-6 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
            <div className="flex items-start gap-3.5 py-3 md:px-6 md:py-0 md:first:pl-0">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#e2c069]" />
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
                  Showroom Hours
                </p>
                <p className="mt-1 text-sm text-white/90">
                  Mon–Thu 10:00 AM – 7:30 PM • Fri–Sat 10:00 AM – 6:30 PM • Sun Closed
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 py-3 md:px-6 md:py-0">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#e2c069]" />
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
                  Call or Concierge Desk
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
                  <a href={phoneHref} className="hover:text-[#e2c069]">
                    {settings.phone}
                  </a>
                  <span className="text-white/40">|</span>
                  <a
                    href={emailHref}
                    className="font-normal text-white/90 hover:text-[#e2c069]"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 py-3 md:px-6 md:py-0 md:last:pr-0">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#e2c069]" />
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
                  Visit Us in {settings.city}
                </p>
                <a
                  href={settings.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 block text-sm text-white/90 underline-offset-4 hover:text-[#e2c069] hover:underline"
                >
                  {fullAddress}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ford.com-style White Section Anchor Strip */}
      <div className="border-b border-[#e1e8e3] bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center gap-6 overflow-x-auto px-4 py-3.5 text-xs font-bold tracking-wide text-[#43574b] sm:px-6 lg:px-8">
          {[
            { label: "F-Series Lineup", href: "#f-series" },
            { label: "Featured Inventory", href: "#inventory" },
            { label: "Maintenance & Auto Care", href: "#maintenance" },
            { label: "Why Prince Motors", href: "#why-prince" },
            { label: "Financing", href: "#financing-split" },
            { label: "Visit Showroom", href: "#visit-showroom" },
          ].map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              className={`shrink-0 border-b-2 pb-1 transition ${
                idx === 0
                  ? "border-[#b08831] text-[#023016]"
                  : "border-transparent hover:border-[#b08831] hover:text-[#023016]"
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      {/* FORD F-SERIES® 2-UP EXPANDABLE + 3-UP CAPABILITY SHOWCASE */}
      <FSeriesModelsShowcase />

      {/* ====================================================================
          SECTION 2: FEATURED INVENTORY (70% WHITE-FAMILY #F7F9F7 + INSTANT FILTERS)
         ==================================================================== */}
      <section id="inventory" className="bg-[#f7f9f7] py-20 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-[11.5px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
                  Curated Arrivals
                </span>
                <h2 className="mt-1.5 font-serif text-[34px] font-bold tracking-[-0.02em] text-[#023016] sm:text-[46px]">
                  Featured inventory
                </h2>
                <p className="mt-1.5 text-[16px] text-[#43574b]">
                  Browse hand-selected luxury &amp; executive vehicles currently ready in our showroom.
                </p>
              </div>
              <Link
                href="/vehicles"
                className="inline-flex items-center gap-2 rounded-full border border-[#023016] bg-white px-6 py-3 text-sm font-bold text-[#023016] transition hover:bg-[#023016] hover:text-white"
              >
                <span>See all {totalInventoryCount} vehicles</span>
                <ArrowRight className="h-4 w-4 text-[#b08831]" />
              </Link>
            </div>
          </Reveal>

          {/* Working Interactive Filter Toolbar (Spring-Animated Active Pill) */}
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-[#e1e8e3] bg-white p-3.5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-[300px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7d72]" />
              <input
                type="text"
                value={lotSearch}
                onChange={(e) => setLotSearch(e.target.value)}
                placeholder="Filter the lot..."
                className="w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] py-2.5 pl-10 pr-4 text-sm text-[#023016] placeholder-[#6b7d72] outline-none transition focus:border-[#b08831] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {FEATURED_FILTERS.map((f) => {
                const isActive = activeFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setActiveFilter(f.key)}
                    className={`relative rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-[13px] ${
                      isActive
                        ? "text-white"
                        : "text-[#43574b] hover:bg-[#f7f9f7] hover:text-[#023016]"
                    }`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="pm-featured-filter-pill"
                        className="absolute inset-0 rounded-full bg-[#023016]"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                      />
                    ) : null}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Column Vehicle Grid */}
          <AnimatePresence mode="popLayout">
            {filteredFeatured.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filteredFeatured.map((vehicle, i) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    variant="featured"
                    index={i}
                  />
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 rounded-3xl border border-[#e1e8e3] bg-white p-12 text-center"
              >
                <p className="font-serif text-2xl font-bold text-[#023016]">
                  No featured matches for that filter
                </p>
                <p className="mt-2 text-sm text-[#43574b]">
                  Reset your quick filter or explore our complete showroom inventory.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setLotSearch("");
                      setActiveFilter("all");
                    }}
                    className="rounded-full bg-[#023016] px-6 py-2.5 text-sm font-bold text-white"
                  >
                    Reset Filter
                  </button>
                  <Link
                    href="/vehicles"
                    className="rounded-full border border-[#023016] px-6 py-2.5 text-sm font-bold text-[#023016]"
                  >
                    Browse All Vehicles
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-12 text-center">
            <Link
              href="/vehicles"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#023016] bg-white px-8 py-3.5 text-sm font-bold text-[#023016] transition hover:bg-[#023016] hover:text-white"
            >
              <span>Vehicles in stock ({totalInventoryCount})</span>
              <ArrowRight className="h-4 w-4 text-[#b08831]" />
            </Link>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2B: MAINTENANCE & AUTO CARE (ALL 10 PRINCE AUTO CARE SERVICES)
         ==================================================================== */}
      <MaintenanceShowcase services={maintenanceServices} />

      {/* ====================================================================
          SECTION 3: WHY DRIVERS CHOOSE PRINCE MOTORS (20% DEEP LOGO GREEN BAND)
         ==================================================================== */}
      <section id="why-prince" className="pm-emerald-gradient relative overflow-hidden py-20 text-white sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-60px] top-[-60px] h-96 w-96 rounded-full bg-[#b08831]/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="text-[11.5px] font-bold tracking-[0.2em] text-[#e2c069] uppercase">
                The Prince Motors Standard
              </span>
              <h2 className="mt-2 font-serif text-[34px] font-bold leading-tight sm:text-[46px]">
                Why drivers choose Prince Motors
              </h2>
              <p className="mt-3 text-[17px] text-white/80">
                A Mississauga showroom built on transparency, inspected excellence, and zero high-pressure sales tactics.
              </p>
            </div>
          </Reveal>

          {/* 4-Column Architectural Pillars with Hairline Dividers */}
          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/15">
            {WHY_PILLARS.map((pillar, idx) => (
              <Reveal
                key={pillar.num}
                delay={idx * 0.08}
                className="lg:px-7 lg:first:pl-0 lg:last:pr-0"
              >
                <span className="font-serif text-3xl font-bold text-[#e2c069]">
                  {pillar.num}
                </span>
                <div className="mt-3 h-[1.5px] w-10 bg-[#b08831]" />
                <h3 className="mt-4 text-[19px] font-bold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-white/78">
                  {pillar.body}
                </p>
              </Reveal>
            ))}
          </div>

          {/* Bottom Credential Metrics Bar */}
          <Reveal delay={0.18}>
            <div className="mt-14 grid grid-cols-2 gap-6 rounded-2xl border border-white/15 bg-white/5 px-6 py-7 backdrop-blur-sm sm:grid-cols-4">
              {[
                { stat: "10,000+", label: "GTA Drivers Served" },
                { stat: "4.9 ★", label: "Verified Google Rating" },
                { stat: "150-Pt", label: "Certified Inspection" },
                { stat: "2 Min", label: "Online Pre-Approval" },
              ].map((m) => (
                <div key={m.label} className="text-center sm:text-left">
                  <div className="font-serif text-3xl font-bold text-[#e2c069] sm:text-4xl">
                    {m.stat}
                  </div>
                  <div className="mt-1 text-xs font-semibold tracking-wide text-white/75 uppercase">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ====================================================================
          SECTION 4: GET APPROVED TODAY — SPLIT SECTION (70% WHITE + EMERALD CARD)
         ==================================================================== */}
      <section id="financing-split" className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <Reveal className="lg:col-span-6">
            <span className="text-[11.5px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
              Tailored Ontario Financing
            </span>
            <h2 className="mt-2 font-serif text-[34px] font-bold tracking-[-0.02em] text-[#023016] sm:text-[46px]">
              Get approved today
            </h2>
            <p className="mt-3 text-[17px] leading-relaxed text-[#43574b]">
              Apply for financing online in minutes and lock in transparent bank &amp; specialty lender options — even if you are rebuilding credit or new to Canada.
            </p>

            <ul className="mt-7 space-y-3.5">
              {[
                "Curated luxury & everyday cars, trucks, SUVs, and vans",
                "Fast online pre-approval in about 2 minutes",
                "Weekly, bi-weekly, or monthly plans structured around your budget",
                "Open six days a week in Mississauga with same-day delivery options",
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-[15.5px] font-medium text-[#023016]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#023016] text-[#e2c069]">
                    <Check className="h-3.5 w-3.5 stroke-[2.8]" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                href="/financing"
                className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(176,136,49,0.34)]"
              >
                <Sparkles className="h-4 w-4" />
                Apply for Financing
              </Link>
              <Link
                href="/bad-credit-car-loans"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#023016] bg-white px-7 py-3.5 text-sm font-bold text-[#023016] transition hover:bg-[#023016] hover:text-white"
              >
                Bad Credit Car Loans
              </Link>
            </div>
          </Reveal>

          {/* Right Signature Emerald Card (Mirroring AutoCity's right promo panel) */}
          <Reveal delay={0.12} className="lg:col-span-6">
            <div className="pm-emerald-gradient relative overflow-hidden rounded-3xl border border-[#b08831]/40 p-8 text-white shadow-[0_26px_65px_rgba(2,48,22,0.18)] sm:p-12">
              <img
                src="/images/prince-motors-logo-light.png"
                alt=""
                aria-hidden
                className="pointer-events-none absolute -bottom-10 -right-8 h-64 w-auto opacity-[0.07]"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.16em] text-[#e2c069] uppercase">
                  <Award className="h-3.5 w-3.5" />
                  Personal Vehicle Concierge
                </span>
                <h3 className="mt-5 font-serif text-3xl font-bold leading-tight sm:text-4xl">
                  Find the right vehicle for you
                </h3>
                <p className="mt-3.5 max-w-md text-[15.5px] leading-relaxed text-white/82">
                  Explore our complete showroom online, compare specs side by side, browse high-resolution photo galleries, or message our specialists on WhatsApp for a personalized shortlist.
                </p>

                <div className="mt-8 flex flex-wrap gap-3.5">
                  <Link
                    href="/vehicles"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#023016] shadow-md transition hover:bg-[#fbf6e9]"
                  >
                    <span>Vehicles in Stock</span>
                    <ArrowRight className="h-4 w-4 text-[#b08831]" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:border-[#e2c069] hover:bg-white/15"
                  >
                    Contact Us
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ====================================================================
          SECTION 5: VERIFIED GTA CLIENT REVIEWS (LUXURY UPGRADE OVER AUTOCITY)
         ==================================================================== */}
      <section className="border-y border-[#e1e8e3] bg-[#f7f9f7] py-20 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-[11.5px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
                  Client Testimonials
                </span>
                <h2 className="mt-1.5 font-serif text-[34px] font-bold text-[#023016] sm:text-[44px]">
                  Trusted across the Greater Toronto Area
                </h2>
              </div>
              <div className="inline-flex items-center gap-3 rounded-2xl border border-[#e1e8e3] bg-white px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-0.5 text-[#b08831]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-[#b08831]" />
                  ))}
                </div>
                <div className="text-xs">
                  <strong className="font-extrabold text-[#023016]">4.9 / 5.0</strong>{" "}
                  <span className="text-[#6b7d72]">Google Verified</span>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {reviews.map((rev, i) => (
              <Reveal key={rev.id} delay={i * 0.06}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-[#e1e8e3] bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:border-[#b08831]/60 hover:shadow-[0_18px_40px_rgba(2,48,22,0.08)]">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5 text-[#b08831]">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-3.5 w-3.5 fill-[#b08831]" />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold text-[#6b7d72]">
                        {rev.source}
                      </span>
                    </div>
                    <p className="mt-4 text-[14.5px] leading-relaxed text-[#43574b]">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#eff3f0] pt-4">
                    <p className="text-sm font-bold text-[#023016]">
                      {rev.authorName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6b7d72]">
                      {rev.city} •{" "}
                      <span className="font-medium text-[#b08831]">
                        {rev.vehiclePurchased}
                      </span>
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 6: ABOUT PRINCE MOTORS (SPLIT STORY + GTA PILLS + SHOWROOM PHOTO)
         ==================================================================== */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <Reveal className="lg:col-span-6">
            <span className="text-[11.5px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
              About Prince Motors
            </span>
            <h2 className="mt-2 font-serif text-[34px] font-bold leading-[1.14] text-[#023016] sm:text-[44px]">
              {settings.aboutHeadline}
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-[#43574b]">
              {settings.aboutBody1}
            </p>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#43574b]">
              {settings.aboutBody2}{" "}
              <Link
                href="/bad-credit-car-loans"
                className="font-semibold text-[#023016] underline decoration-[#b08831] underline-offset-4 hover:text-[#b08831]"
              >
                Explore bad credit car loans
              </Link>
              . We proudly serve drivers across the GTA and beyond:
            </p>

            {/* 8 GTA City SEO Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {DEALERSHIP.gtaCitiesPrimary.map((city) => (
                <Link
                  key={city.slug}
                  href={`/areas/${city.slug}`}
                  className="rounded-full border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-1.5 text-xs font-semibold text-[#023016] transition hover:border-[#b08831] hover:bg-[#fbf6e9]"
                >
                  {city.name}
                </Link>
              ))}
              <Link
                href="/areas/mississauga"
                className="rounded-full border border-[#b08831]/45 bg-[#fbf6e9] px-4 py-1.5 text-xs font-bold text-[#023016] transition hover:bg-[#b08831] hover:text-white"
              >
                All areas we serve →
              </Link>
            </div>

            <div className="mt-8">
              <Link
                href="/about-us"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#023016] bg-white px-7 py-3.5 text-sm font-bold text-[#023016] transition hover:bg-[#023016] hover:text-white"
              >
                Learn more about Prince Motors
                <ArrowRight className="h-4 w-4 text-[#b08831]" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.14} className="lg:col-span-6">
            <div className="relative">
              {/* Architectural Gold Corner Accent Frame (desktop/tablet only so mobile never overflows) */}
              <div
                aria-hidden
                className="hidden sm:block sm:absolute sm:-bottom-3 sm:-right-3 sm:h-full sm:w-full sm:rounded-3xl sm:border-2 sm:border-[#b08831]/40"
              />
              <div className="relative overflow-hidden rounded-3xl border border-[#e1e8e3] bg-[#f7f9f7] shadow-[0_24px_60px_rgba(2,48,22,0.14)]">
                <img
                  src="/images/showroom/dealership-exterior.jpg"
                  alt="Prince Motors Mississauga Dealership Showroom"
                  className="aspect-[16/11] w-full object-cover"
                />
                <div className="border-t border-[#b08831]/40 bg-[#023016] px-4 py-3 text-white sm:absolute sm:bottom-4 sm:left-4 sm:right-4 sm:rounded-2xl sm:border sm:border-white/25 sm:bg-[#023016]/90 sm:px-5 sm:py-3.5 sm:backdrop-blur-md">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-[#e2c069] sm:h-6 sm:w-6" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold tracking-wider text-[#e2c069] uppercase sm:text-xs">
                        OMVIC &amp; UCDA Registered
                      </p>
                      <p className="text-[11.5px] text-white/85 sm:text-xs">
                        Certified Mississauga Showroom • Clean CARFAX Standard
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ====================================================================
          SECTION 7: VISIT PRINCE MOTORS & CLEAN Z-INDEX-SAFE MAP
         ==================================================================== */}
      <section id="visit-showroom" className="border-t border-[#e1e8e3] bg-[#f7f9f7] py-20 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl">
              <span className="text-[11.5px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
                Showroom Location
              </span>
              <h2 className="mt-1.5 font-serif text-[34px] font-bold text-[#023016] sm:text-[44px]">
                Visit Prince Motors
              </h2>
              <p className="mt-2 text-[16px] text-[#43574b]">
                Drop in, call ahead, or reserve a private test drive. Our concierge team would love to welcome you.
              </p>
            </div>
          </Reveal>

          {/* 3-Column Pure White Bordered Visit Card */}
          <Reveal delay={0.08}>
            <div className="mt-10 grid grid-cols-1 divide-y divide-[#e1e8e3] overflow-hidden rounded-3xl border border-[#e1e8e3] bg-white shadow-[0_14px_40px_rgba(2,48,22,0.05)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
              {/* Address */}
              <div className="p-7 sm:p-8">
                <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#b08831] uppercase">
                  <MapPin className="h-4 w-4" />
                  Address
                </h3>
                <p className="mt-4 text-[17px] font-bold leading-snug text-[#023016]">
                  {settings.addressLine1}
                  <br />
                  {settings.city}, {settings.province} {settings.postalCode}
                </p>
                <p className="mt-2 text-sm text-[#6b7d72]">
                  Conveniently minutes off Highway 403 &amp; QEW in central {settings.city}.
                </p>
                <a
                  href={settings.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#023016] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#064b24]"
                >
                  Get Directions
                  <ArrowRight className="h-4 w-4 text-[#e2c069]" />
                </a>
              </div>

              {/* 7-Day Hours Table with Live Current-Day Dot */}
              <div className="p-7 sm:p-8">
                <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#b08831] uppercase">
                  <Clock className="h-4 w-4" />
                  Hours of Operation
                </h3>
                <ul className="mt-4 space-y-2 text-[14px]">
                  {settings.hours.map((h) => {
                    const isToday = h.dayIndex === todayIndex;
                    return (
                      <li
                        key={h.day}
                        className={`flex items-center justify-between border-b border-dashed border-[#e1e8e3] pb-1.5 last:border-b-0 ${
                          isToday ? "font-bold text-[#023016]" : "text-[#43574b]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          {isToday ? (
                            <span className="h-2 w-2 rounded-full bg-[#b08831] ring-4 ring-[#fbf6e9]" />
                          ) : null}
                          {h.day}
                        </span>
                        <span className={h.closed ? "text-[#6b7d72]" : ""}>
                          {h.closed ? "Closed" : `${h.open} – ${h.close}`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Get in Touch */}
              <div className="p-7 sm:p-8">
                <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#b08831] uppercase">
                  <Phone className="h-4 w-4" />
                  Get in Touch
                </h3>
                <div className="mt-4 space-y-2.5">
                  <a
                    href={phoneHref}
                    className="flex items-center gap-2.5 text-xl font-extrabold text-[#023016] hover:text-[#b08831]"
                  >
                    <Phone className="h-4 w-4 text-[#b08831]" />
                    {settings.phone}
                  </a>
                  <a
                    href={emailHref}
                    className="flex items-center gap-2.5 text-sm font-medium text-[#43574b] hover:text-[#023016]"
                  >
                    <Mail className="h-4 w-4 text-[#b08831]" />
                    {settings.email}
                  </a>
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/contact"
                    className="rounded-full bg-[#023016] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#064b24]"
                  >
                    Contact Us
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      "Hi Prince Motors, I'd like to book a test drive at your Mississauga showroom."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[#b08831] bg-[#fbf6e9] px-5 py-3 text-sm font-bold text-[#023016] transition hover:bg-[#b08831] hover:text-white"
                  >
                    Book Test Drive on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Clean Z-Index Isolated Google Maps Embed (Zero Sticky Header Overlap) */}
          <Reveal delay={0.14}>
            <div className="relative isolate z-0 mt-6 overflow-hidden rounded-3xl border border-[#e1e8e3] bg-white shadow-sm">
              <iframe
                title="Prince Motors Mississauga Showroom Map"
                src={settings.mapsEmbedUrl}
                className="h-[360px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
