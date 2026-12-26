"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import { DEALERSHIP, formatCurrency } from "@/lib/dealership";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { CarfaxModal } from "@/components/modals/CarfaxModal";
import { useGarage } from "@/components/providers/GarageProvider";

interface InventoryClientProps {
  vehicles: Vehicle[];
}

type SortKey =
  | "featured"
  | "price_asc"
  | "price_desc"
  | "year_desc"
  | "year_asc"
  | "mileage_asc"
  | "mileage_desc"
  | "make_asc"
  | "make_desc"
  | "model_asc"
  | "model_desc"
  | "stock_asc";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured & Newest" },
  { value: "price_asc", label: "Price: Lowest First" },
  { value: "price_desc", label: "Price: Highest First" },
  { value: "year_desc", label: "Year: Newest First" },
  { value: "year_asc", label: "Year: Oldest First" },
  { value: "mileage_asc", label: "Kilometres: Lowest First" },
  { value: "mileage_desc", label: "Kilometres: Highest First" },
  { value: "make_asc", label: "Make: A to Z" },
  { value: "make_desc", label: "Make: Z to A" },
  { value: "model_asc", label: "Model: A to Z" },
  { value: "model_desc", label: "Model: Z to A" },
  { value: "stock_asc", label: "Stock Number" },
];

const BODY_STYLE_SHORTCUTS = [
  { label: "Used SUVs", value: "SUV / Crossover" },
  { label: "Used Sedans", value: "Sedan" },
  { label: "Used Coupes", value: "Coupe" },
  { label: "Used Trucks", value: "Truck" },
  { label: "Used Minivans & Vans", value: "Minivan / Van" },
];

const PAGE_SIZE = 12;

export function InventoryClient({ vehicles }: InventoryClientProps) {
  const searchParams = useSearchParams();
  const { savedIds } = useGarage();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [bodyStyle, setBodyStyle] = useState(
    searchParams.get("bodyStyle") || ""
  );
  const [make, setMake] = useState(searchParams.get("make") || "");
  const [model, setModel] = useState(searchParams.get("model") || "");
  const [minPrice, setMinPrice] = useState<number>(
    Number(searchParams.get("minPrice")) || 0
  );
  const [maxPrice, setMaxPrice] = useState<number>(
    Number(searchParams.get("maxPrice")) || 100000
  );
  const [minMileage, setMinMileage] = useState<string>("");
  const [maxMileage, setMaxMileage] = useState<string>(
    searchParams.get("maxMileage") || ""
  );
  const [minYear, setMinYear] = useState<string>("");
  const [maxYear, setMaxYear] = useState<string>("");
  const [exteriorColor, setExteriorColor] = useState<string>("");
  const [drivetrain, setDrivetrain] = useState<string>("");
  const [engine, setEngine] = useState<string>("");
  const [fuelType, setFuelType] = useState<string>("");
  const [transmission, setTransmission] = useState<string>("");
  const [savedOnly, setSavedOnly] = useState<boolean>(
    searchParams.get("saved") === "1"
  );
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [carfaxVehicle, setCarfaxVehicle] = useState<Vehicle | null>(null);

  // Compute unique filter facets dynamically from inventory
  const facets = useMemo(() => {
    const uniq = (arr: string[]) => Array.from(new Set(arr)).sort();
    const makesList = uniq(vehicles.map((v) => v.make));
    const modelsList = uniq(
      vehicles
        .filter((v) => (!make ? true : v.make === make))
        .map((v) => v.model)
    );
    const bodyCounts = new Map<string, number>();
    const makeCounts = new Map<string, number>();
    for (const v of vehicles) {
      bodyCounts.set(v.bodyStyle, (bodyCounts.get(v.bodyStyle) || 0) + 1);
      makeCounts.set(v.make, (makeCounts.get(v.make) || 0) + 1);
    }

    return {
      bodyStyles: uniq(vehicles.map((v) => v.bodyStyle)),
      makes: makesList,
      models: modelsList,
      colors: uniq(vehicles.map((v) => v.exteriorColor)),
      drivetrains: uniq(vehicles.map((v) => v.drivetrain)),
      engines: uniq(vehicles.map((v) => v.engine)),
      fuels: uniq(vehicles.map((v) => v.fuelType)),
      transmissions: uniq(vehicles.map((v) => v.transmission)),
      years: Array.from(new Set(vehicles.map((v) => v.year))).sort(
        (a, b) => b - a
      ),
      bodyCounts,
      makeCounts,
    };
  }, [vehicles, make]);

  const filteredVehicles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = vehicles.filter((v) => {
      if (savedOnly && !savedIds.includes(v.id)) return false;
      if (bodyStyle && v.bodyStyle !== bodyStyle) return false;
      if (make && v.make !== make) return false;
      if (model && v.model !== model) return false;
      if (v.price < minPrice || v.price > maxPrice) return false;
      if (minMileage && v.mileage < Number(minMileage)) return false;
      if (maxMileage && v.mileage > Number(maxMileage)) return false;
      if (minYear && v.year < Number(minYear)) return false;
      if (maxYear && v.year > Number(maxYear)) return false;
      if (exteriorColor && v.exteriorColor !== exteriorColor) return false;
      if (drivetrain && v.drivetrain !== drivetrain) return false;
      if (engine && v.engine !== engine) return false;
      if (fuelType && v.fuelType !== fuelType) return false;
      if (transmission && v.transmission !== transmission) return false;
      if (q) {
        const hay =
          `${v.year} ${v.make} ${v.model} ${v.trim} ${v.bodyStyle} ${v.exteriorColor} ${v.stockNumber} ${v.vin} ${v.fuelType} ${v.drivetrain}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price_asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "year_desc":
        sorted.sort((a, b) => b.year - a.year);
        break;
      case "year_asc":
        sorted.sort((a, b) => a.year - b.year);
        break;
      case "mileage_asc":
        sorted.sort((a, b) => a.mileage - b.mileage);
        break;
      case "mileage_desc":
        sorted.sort((a, b) => b.mileage - a.mileage);
        break;
      case "make_asc":
        sorted.sort((a, b) => a.make.localeCompare(b.make));
        break;
      case "make_desc":
        sorted.sort((a, b) => b.make.localeCompare(a.make));
        break;
      case "model_asc":
        sorted.sort((a, b) => a.model.localeCompare(b.model));
        break;
      case "model_desc":
        sorted.sort((a, b) => b.model.localeCompare(a.model));
        break;
      case "stock_asc":
        sorted.sort((a, b) => a.stockNumber.localeCompare(b.stockNumber));
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [
    vehicles,
    savedOnly,
    savedIds,
    bodyStyle,
    make,
    model,
    minPrice,
    maxPrice,
    minMileage,
    maxMileage,
    minYear,
    maxYear,
    exteriorColor,
    drivetrain,
    engine,
    fuelType,
    transmission,
    query,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredVehicles.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageVehicles = filteredVehicles.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const activeFilterCount = [
    bodyStyle,
    make,
    model,
    minPrice > 0 ? "minP" : "",
    maxPrice < 100000 ? "maxP" : "",
    minMileage,
    maxMileage,
    minYear,
    maxYear,
    exteriorColor,
    drivetrain,
    engine,
    fuelType,
    transmission,
    savedOnly ? "saved" : "",
  ].filter(Boolean).length;

  const resetAllFilters = () => {
    setQuery("");
    setBodyStyle("");
    setMake("");
    setModel("");
    setMinPrice(0);
    setMaxPrice(100000);
    setMinMileage("");
    setMaxMileage("");
    setMinYear("");
    setMaxYear("");
    setExteriorColor("");
    setDrivetrain("");
    setEngine("");
    setFuelType("");
    setTransmission("");
    setSavedOnly(false);
    setSortBy("featured");
    setPage(1);
  };

  return (
    <div className="bg-white">
      {/* Architectural Emerald Sub-Header Banner (AutoCity parity in Logo Green + Gold) */}
      <div className="pm-emerald-gradient border-b border-[#b08831]/40 text-white">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
              Prince Motors Showroom Inventory
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold sm:text-3xl">
              Used Cars, Trucks &amp; SUVs for Sale in Mississauga, ON
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <a
              href={DEALERSHIP.mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-white backdrop-blur-sm transition hover:border-[#e2c069]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#e2c069]" />
              {DEALERSHIP.addressLine1}
            </a>
            <a
              href={DEALERSHIP.phoneHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#b08831] px-4 py-2 font-bold text-white transition hover:bg-[#c9a043]"
            >
              <Phone className="h-3.5 w-3.5" />
              {DEALERSHIP.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Body Style Shortcuts + GTA Pills */}
      <div className="border-b border-[#e1e8e3] bg-[#f7f9f7]">
        <div className="mx-auto max-w-[1320px] px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {BODY_STYLE_SHORTCUTS.map((sc) => {
                const active = bodyStyle === sc.value;
                return (
                  <button
                    key={sc.value}
                    type="button"
                    onClick={() => {
                      setBodyStyle(active ? "" : sc.value);
                      setPage(1);
                    }}
                    className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                      active
                        ? "border-[#023016] bg-[#023016] text-white"
                        : "border-[#e1e8e3] bg-white text-[#023016] hover:border-[#b08831]"
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setSavedOnly((v) => !v);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  savedOnly
                    ? "border-[#b08831] bg-[#fbf6e9] text-[#023016]"
                    : "border-[#e1e8e3] bg-white text-[#43574b] hover:border-[#b08831]"
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    savedOnly ? "fill-[#b08831] text-[#b08831]" : "text-[#b08831]"
                  }`}
                />
                Saved ({savedIds.length})
              </button>
            </div>

            <div className="hidden flex-wrap items-center gap-1.5 xl:flex">
              <span className="text-[11px] font-semibold text-[#6b7d72]">
                Serving:
              </span>
              {DEALERSHIP.gtaCitiesPrimary.slice(0, 6).map((c) => (
                <Link
                  key={c.slug}
                  href={`/areas/${c.slug}`}
                  className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#43574b] ring-1 ring-[#e1e8e3] hover:text-[#023016]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Primary Quick Filter Bar */}
        <div className="rounded-3xl border border-[#e1e8e3] bg-white p-5 shadow-[0_12px_36px_rgba(2,48,22,0.05)]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* Body Style */}
            <div>
              <label className="block text-[11px] font-bold tracking-[0.12em] text-[#6b7d72] uppercase">
                Body Style
              </label>
              <select
                value={bodyStyle}
                onChange={(e) => {
                  setBodyStyle(e.target.value);
                  setPage(1);
                }}
                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
              >
                <option value="">All Body Styles ({vehicles.length})</option>
                {facets.bodyStyles.map((bs) => (
                  <option key={bs} value={bs}>
                    {bs} ({facets.bodyCounts.get(bs) || 0})
                  </option>
                ))}
              </select>
            </div>

            {/* Make */}
            <div>
              <label className="block text-[11px] font-bold tracking-[0.12em] text-[#6b7d72] uppercase">
                Make
              </label>
              <select
                value={make}
                onChange={(e) => {
                  setMake(e.target.value);
                  setModel("");
                  setPage(1);
                }}
                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
              >
                <option value="">All Makes ({facets.makes.length})</option>
                {facets.makes.map((m) => (
                  <option key={m} value={m}>
                    {m} ({facets.makeCounts.get(m) || 0})
                  </option>
                ))}
              </select>
            </div>

            {/* Model */}
            <div>
              <label className="block text-[11px] font-bold tracking-[0.12em] text-[#6b7d72] uppercase">
                Model
              </label>
              <select
                value={model}
                onChange={(e) => {
                  setModel(e.target.value);
                  setPage(1);
                }}
                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
              >
                <option value="">All Models ({facets.models.length})</option>
                {facets.models.map((mod) => (
                  <option key={mod} value={mod}>
                    {mod}
                  </option>
                ))}
              </select>
            </div>

            {/* Max Price Slider */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold tracking-[0.12em] text-[#6b7d72] uppercase">
                  Max Price
                </label>
                <span className="text-xs font-extrabold text-[#b08831] tabular-nums">
                  {maxPrice >= 100000 ? "Any" : formatCurrency(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={15000}
                max={100000}
                step={2500}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                className="pm-range mt-4 w-full"
              />
            </div>

            {/* Show All 11 Filters Button */}
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#023016] bg-white px-4 py-2.5 text-sm font-bold text-[#023016] transition hover:bg-[#023016] hover:text-white"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#b08831]" />
                <span>All Filters</span>
                {activeFilterCount > 0 ? (
                  <span className="rounded-full bg-[#b08831] px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {activeFilterCount}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          {/* Search + Quick Sort + 12-Option Sort Dropdown */}
          <div className="mt-5 flex flex-col gap-3 border-t border-[#eff3f0] pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-bold text-[#023016] tabular-nums">
                Showing {pageVehicles.length} of {filteredVehicles.length}{" "}
                Vehicles
              </p>

              <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7d72]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Keyword, VIN, Stock #..."
                  className="w-full rounded-full border border-[#e1e8e3] bg-[#f7f9f7] py-1.5 pl-9 pr-3.5 text-xs font-medium text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSortBy("price_asc")}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  sortBy === "price_asc"
                    ? "bg-[#023016] text-white"
                    : "bg-[#f7f9f7] text-[#43574b] hover:text-[#023016]"
                }`}
              >
                Lowest Price
              </button>
              <button
                type="button"
                onClick={() => setSortBy("year_desc")}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  sortBy === "year_desc"
                    ? "bg-[#023016] text-white"
                    : "bg-[#f7f9f7] text-[#43574b] hover:text-[#023016]"
                }`}
              >
                Newest First
              </button>
              <button
                type="button"
                onClick={() => setSortBy("mileage_asc")}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  sortBy === "mileage_asc"
                    ? "bg-[#023016] text-white"
                    : "bg-[#f7f9f7] text-[#43574b] hover:text-[#023016]"
                }`}
              >
                Lowest KM
              </button>

              <select
                aria-label="Sort inventory"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="rounded-full border border-[#e1e8e3] bg-white px-3.5 py-1.5 text-xs font-bold text-[#023016] outline-none focus:border-[#b08831]"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>

              {activeFilterCount > 0 || query ? (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 rounded-full border border-[#b08831]/40 bg-[#fbf6e9] px-3 py-1.5 text-xs font-bold text-[#023016] hover:bg-[#b08831] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* 4-Column Inventory Grid + Inline "APPROVED" Financing Promo Card */}
        {pageVehicles.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pageVehicles.map((vehicle, idx) => (
              <React.Fragment key={vehicle.id}>
                <VehicleCard
                  vehicle={vehicle}
                  variant="inventory"
                  onOpenCarfax={(v) => setCarfaxVehicle(v)}
                  index={idx}
                />

                {/* Inline Financing Promo Card after 3rd card (AutoCity conversion signature!) */}
                {idx === 2 ? (
                  <div className="pm-emerald-gradient flex flex-col justify-between overflow-hidden rounded-2xl border border-[#b08831]/50 p-6 text-white shadow-[0_20px_45px_rgba(2,48,22,0.16)]">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#b08831] px-3 py-1 text-[10.5px] font-extrabold tracking-[0.16em] text-white uppercase">
                        <Sparkles className="h-3 w-3" />
                        APPROVED
                      </span>
                      <h3 className="mt-5 font-serif text-3xl font-bold leading-tight">
                        Get Your Financing Rates &amp; Payments Today
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-white/80">
                        Complete our famous 2-minute Ontario pre-approval. Prime banks, zero-down options, and all credit tiers welcomed.
                      </p>
                    </div>

                    <div className="mt-6 space-y-3">
                      <ul className="space-y-1.5 text-xs text-[#e2c069]">
                        <li>✓ Instant 18+ lender network</li>
                        <li>✓ No obligation to purchase</li>
                        <li>✓ Competitive Ontario rates</li>
                      </ul>
                      <Link
                        href="/financing"
                        className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold text-white"
                      >
                        Apply Now
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ) : null}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-[#e1e8e3] bg-[#f7f9f7] p-14 text-center">
            <h2 className="font-serif text-3xl font-bold text-[#023016]">
              No vehicles match your exact criteria
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#43574b]">
              Adjust your filters or contact our Mississauga concierge — we source bespoke luxury &amp; executive vehicles weekly.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={resetAllFilters}
                className="rounded-full bg-[#023016] px-7 py-3 text-sm font-bold text-white"
              >
                Reset All Filters
              </button>
              <Link
                href="/contact"
                className="rounded-full border border-[#023016] bg-white px-7 py-3 text-sm font-bold text-[#023016]"
              >
                Request a Vehicle
              </Link>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 ? (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#e1e8e3] bg-white px-4 py-2 text-xs font-bold text-[#023016] transition hover:border-[#023016] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => {
              const num = idx + 1;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition ${
                    num === safePage
                      ? "bg-[#023016] text-white"
                      : "border border-[#e1e8e3] bg-white text-[#023016] hover:border-[#b08831]"
                  }`}
                >
                  {num}
                </button>
              );
            })}
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#e1e8e3] bg-white px-4 py-2 text-xs font-bold text-[#023016] transition hover:border-[#023016] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </div>

      {/* ====================================================================
          EXPANDED 11-FILTER SLIDE-OVER DRAWER (Full AutoCity Parity)
         ==================================================================== */}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-[75] flex justify-end bg-[#023016]/50 backdrop-blur-sm"
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#e1e8e3] px-6 py-5">
                <div>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
                    Precision Search
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#023016]">
                    All 11 Vehicle Filters
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e1e8e3] text-[#023016]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                {/* 1. Body Style */}
                <div>
                  <label className="text-xs font-bold text-[#023016] uppercase">
                    1. Body Style
                  </label>
                  <select
                    value={bodyStyle}
                    onChange={(e) => setBodyStyle(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-medium text-[#023016]"
                  >
                    <option value="">Any Body Style</option>
                    {facets.bodyStyles.map((bs) => (
                      <option key={bs} value={bs}>
                        {bs}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2 & 3. Make & Model */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#023016] uppercase">
                      2. Make
                    </label>
                    <select
                      value={make}
                      onChange={(e) => {
                        setMake(e.target.value);
                        setModel("");
                      }}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2.5 text-sm font-medium text-[#023016]"
                    >
                      <option value="">Any Make</option>
                      {facets.makes.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#023016] uppercase">
                      3. Model
                    </label>
                    <select
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2.5 text-sm font-medium text-[#023016]"
                    >
                      <option value="">Any Model</option>
                      {facets.models.map((mod) => (
                        <option key={mod} value={mod}>
                          {mod}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. Price Range */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#023016] uppercase">
                      4. Min Price
                    </label>
                    <input
                      type="number"
                      step={1000}
                      min={0}
                      value={minPrice}
                      onChange={(e) => setMinPrice(Number(e.target.value) || 0)}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2.5 text-sm font-medium text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#023016] uppercase">
                      Max Price
                    </label>
                    <input
                      type="number"
                      step={1000}
                      min={10000}
                      value={maxPrice}
                      onChange={(e) =>
                        setMaxPrice(Number(e.target.value) || 85000)
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2.5 text-sm font-medium text-[#023016]"
                    />
                  </div>
                </div>

                {/* 5. Mileage Min/Max */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#023016] uppercase">
                      5. Min KM
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      value={minMileage}
                      onChange={(e) => setMinMileage(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2.5 text-sm font-medium text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#023016] uppercase">
                      Max KM
                    </label>
                    <input
                      type="number"
                      placeholder="150000"
                      value={maxMileage}
                      onChange={(e) => setMaxMileage(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2.5 text-sm font-medium text-[#023016]"
                    />
                  </div>
                </div>

                {/* 6. Year Min/Max */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#023016] uppercase">
                      6. Year Min
                    </label>
                    <select
                      value={minYear}
                      onChange={(e) => setMinYear(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2.5 text-sm font-medium text-[#023016]"
                    >
                      <option value="">Any</option>
                      {facets.years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#023016] uppercase">
                      Year Max
                    </label>
                    <select
                      value={maxYear}
                      onChange={(e) => setMaxYear(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2.5 text-sm font-medium text-[#023016]"
                    >
                      <option value="">Any</option>
                      {facets.years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 7. Exterior Colour */}
                <div>
                  <label className="text-xs font-bold text-[#023016] uppercase">
                    7. Exterior Colour
                  </label>
                  <select
                    value={exteriorColor}
                    onChange={(e) => setExteriorColor(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-medium text-[#023016]"
                  >
                    <option value="">Any Exterior Colour</option>
                    {facets.colors.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 8. Drivetrain */}
                <div>
                  <label className="text-xs font-bold text-[#023016] uppercase">
                    8. Driveline / Drivetrain
                  </label>
                  <select
                    value={drivetrain}
                    onChange={(e) => setDrivetrain(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-medium text-[#023016]"
                  >
                    <option value="">Any Drivetrain</option>
                    {facets.drivetrains.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 9. Engine */}
                <div>
                  <label className="text-xs font-bold text-[#023016] uppercase">
                    9. Engine
                  </label>
                  <select
                    value={engine}
                    onChange={(e) => setEngine(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-medium text-[#023016]"
                  >
                    <option value="">Any Engine</option>
                    {facets.engines.map((eng) => (
                      <option key={eng} value={eng}>
                        {eng}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 10. Fuel Type */}
                <div>
                  <label className="text-xs font-bold text-[#023016] uppercase">
                    10. Fuel Type
                  </label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-medium text-[#023016]"
                  >
                    <option value="">Any Fuel Type</option>
                    {facets.fuels.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 11. Transmission */}
                <div>
                  <label className="text-xs font-bold text-[#023016] uppercase">
                    11. Transmission
                  </label>
                  <select
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-medium text-[#023016]"
                  >
                    <option value="">Any Transmission</option>
                    {facets.transmissions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-[#e1e8e3] bg-[#f7f9f7] px-6 py-4">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="flex-1 rounded-full border border-[#023016] bg-white py-3 text-sm font-bold text-[#023016]"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setDrawerOpen(false);
                  }}
                  className="flex-1 rounded-full bg-[#023016] py-3 text-sm font-bold text-white hover:bg-[#064b24]"
                >
                  View {filteredVehicles.length} Results
                </button>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Interactive CARFAX Summary Modal */}
      <CarfaxModal
        vehicle={carfaxVehicle}
        onClose={() => setCarfaxVehicle(null)}
      />
    </div>
  );
}
