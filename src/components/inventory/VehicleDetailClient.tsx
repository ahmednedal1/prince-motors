"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Calendar,
  Car,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cog,
  Compass,
  Copy,
  DoorOpen,
  FileCheck2,
  Fuel,
  Gauge,
  Heart,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Palette,
  Phone,
  Printer,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import {
  DEALERSHIP,
  buildWhatsAppUrl,
  estimateBiWeeklyPayment,
  formatCurrency,
  formatNumber,
} from "@/lib/dealership";
import { ShowroomStageWrapper } from "@/components/three/ShowroomStageWrapper";
import { PaymentCalculator } from "@/components/shared/PaymentCalculator";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { CarfaxModal } from "@/components/modals/CarfaxModal";
import { useGarage } from "@/components/providers/GarageProvider";

interface VehicleDetailClientProps {
  vehicle: Vehicle;
  similarVehicles: Vehicle[];
}

export function VehicleDetailClient({
  vehicle,
  similarVehicles,
}: VehicleDetailClientProps) {
  const { isSaved, toggleSaved, isCompared, toggleCompare, pushToast } =
    useGarage();
  const [viewMode, setViewMode] = useState<"photos" | "3d">("photos");
  const [activePhoto, setActivePhoto] = useState(0);
  const [carfaxOpen, setCarfaxOpen] = useState(false);

  const featureCategories = Object.entries(vehicle.features) as [
    string,
    string[],
  ][];
  const [openCategories, setOpenCategories] = useState<string[]>([
    "Safety",
    "Interior",
    "Media / Nav / Comm",
  ]);

  // WhatsApp Vehicle Concierge state (zero online reservation forms)
  const [waIntent, setWaIntent] = useState<string>("Reserve / Check Availability");
  const [waNote, setWaNote] = useState("");

  const fullTitle = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const biWeekly = estimateBiWeeklyPayment(vehicle.price);
  const prefillParams = new URLSearchParams({
    vehicle: fullTitle,
    year: String(vehicle.year),
    make: vehicle.make,
    model: vehicle.model,
    vin: vehicle.vin,
    price: String(vehicle.price),
  }).toString();

  const reserveWhatsAppUrl = buildWhatsAppUrl(
    `Hi Prince Motors, I'm interested in reserving the ${fullTitle} (Stock #${vehicle.stockNumber}, Listed at ${formatCurrency(vehicle.price)}). Is it available?`
  );

  const testDriveWhatsAppUrl = buildWhatsAppUrl(
    `Hi Prince Motors, I'd like to book a test drive for the ${fullTitle} (Stock #${vehicle.stockNumber}, ${formatCurrency(vehicle.price)}). When can I come by?`
  );

  const customConciergeWhatsAppUrl = buildWhatsAppUrl(
    [
      `Hi Prince Motors, I'm messaging about the ${fullTitle} (Stock #${vehicle.stockNumber}, ${formatCurrency(vehicle.price)}).`,
      `Request: ${waIntent}`,
      waNote.trim() ? `Note: ${waNote.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n")
  );

  const toggleCategory = (cat: string) => {
    setOpenCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast("Vehicle Link Copied", fullTitle);
    } catch {
      pushToast("Link Ready", window.location.href);
    }
  };

  const specs = [
    { icon: DoorOpen, label: "Doors", value: vehicle.doors },
    { icon: Gauge, label: "Mileage", value: `${formatNumber(vehicle.mileage)} km` },
    { icon: Palette, label: "Exterior", value: vehicle.exteriorColor, hex: vehicle.exteriorHex },
    { icon: Car, label: "Body Style", value: vehicle.bodyStyle },
    { icon: Fuel, label: "Fuel Type", value: vehicle.fuelType },
    { icon: Cog, label: "Transmission", value: vehicle.transmission },
    { icon: Compass, label: "Drivetrain", value: vehicle.drivetrain },
  ];

  return (
    <div className="bg-white">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#e1e8e3] bg-[#f7f9f7]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 font-semibold text-[#6b7d72]">
            <Link href="/" className="hover:text-[#023016]">
              Home
            </Link>
            <span>/</span>
            <Link href="/vehicles" className="hover:text-[#023016]">
              Inventory
            </Link>
            <span>/</span>
            <span className="text-[#023016]">{fullTitle}</span>
          </nav>

          <div className="flex items-center gap-4 text-[#43574b]">
            <span>
              Stock #: <strong className="text-[#023016]">{vehicle.stockNumber}</strong>
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">
              VIN: <strong className="text-[#023016]">{vehicle.vin}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* ====================================================================
          2-COLUMN UPPER SHOWCASE (Sticky Gallery/3D Left + Emerald Action Sidebar Right)
         ==================================================================== */}
      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN (7 cols): Photo Gallery <-> Interactive 3D Inspect Mode */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-24">
              {/* Mode Switcher Bar */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-full border border-[#e1e8e3] bg-[#f7f9f7] p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("photos")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      viewMode === "photos"
                        ? "bg-[#023016] text-white shadow-xs"
                        : "text-[#43574b] hover:text-[#023016]"
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Gallery ({vehicle.images.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("3d")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      viewMode === "3d"
                        ? "bg-[#b08831] text-white shadow-xs"
                        : "text-[#43574b] hover:text-[#023016]"
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    Interactive 3D Inspect
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSaved(vehicle)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                      isSaved(vehicle.id)
                        ? "border-[#023016] bg-[#023016] text-[#e2c069]"
                        : "border-[#e1e8e3] bg-white text-[#023016] hover:border-[#b08831]"
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        isSaved(vehicle.id) ? "fill-[#e2c069]" : ""
                      }`}
                    />
                    {isSaved(vehicle.id) ? "Saved" : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompare(vehicle)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                      isCompared(vehicle.id)
                        ? "border-[#b08831] bg-[#fbf6e9] text-[#023016]"
                        : "border-[#e1e8e3] bg-white text-[#023016] hover:border-[#b08831]"
                    }`}
                  >
                    <Scale className="h-3.5 w-3.5 text-[#b08831]" />
                    {isCompared(vehicle.id) ? "In Compare" : "Compare"}
                  </button>
                </div>
              </div>

              {viewMode === "photos" ? (
                <div>
                  {/* Main Photo Viewer */}
                  <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-[#e1e8e3] bg-[#f7f9f7] shadow-[0_18px_45px_rgba(2,48,22,0.08)]">
                    <img
                      src={vehicle.images[activePhoto] || vehicle.images[0]}
                      alt={`${fullTitle} — view ${activePhoto + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhoto((prev) =>
                          prev === 0 ? vehicle.images.length - 1 : prev - 1
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[#023016] shadow-md transition hover:bg-[#023016] hover:text-white"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhoto((prev) =>
                          prev === vehicle.images.length - 1 ? 0 : prev + 1
                        )
                      }
                      aria-label="Next photo"
                      className="absolute right-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[#023016] shadow-md transition hover:bg-[#023016] hover:text-white"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute bottom-3.5 right-3.5 rounded-full bg-[#023016]/88 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                      {activePhoto + 1} / {vehicle.images.length}
                    </span>
                  </div>

                  {/* Thumbnail Strip */}
                  <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {vehicle.images.map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        onClick={() => setActivePhoto(i)}
                        className={`overflow-hidden rounded-xl border-2 transition ${
                          activePhoto === i
                            ? "border-[#b08831] shadow-sm"
                            : "border-transparent opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${fullTitle} thumbnail ${i + 1}`}
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setViewMode("3d")}
                      className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#b08831] bg-[#fbf6e9] text-xs font-bold text-[#023016] transition hover:bg-[#b08831] hover:text-white"
                    >
                      <Box className="h-5 w-5" />
                      <span>Open 3D</span>
                    </button>
                  </div>
                </div>
              ) : (
                <ShowroomStageWrapper
                  images={vehicle.images}
                  vehicleTitle={fullTitle}
                  heightClass="h-[290px] sm:h-[430px]"
                  badgeLabel={`3D Studio Inspect • ${fullTitle} (${vehicle.exteriorColor})`}
                />
              )}

              {/* Share Bar (AutoCity Parity) */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3">
                <span className="text-xs font-bold tracking-wider text-[#023016] uppercase">
                  Share this Vehicle
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e8e3] bg-white px-3 py-1.5 text-xs font-semibold text-[#023016] hover:border-[#b08831]"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#b08831]" />
                    Copy Link
                  </button>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(fullTitle + " at Prince Motors")}&body=${encodeURIComponent("Take a look at this vehicle at Prince Motors: " + fullTitle)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e8e3] bg-white px-3 py-1.5 text-xs font-semibold text-[#023016] hover:border-[#b08831]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#b08831]" />
                    Email
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e8e3] bg-white px-3 py-1.5 text-xs font-semibold text-[#023016] hover:border-[#b08831]"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#b08831]" />
                    Print Spec Sheet
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Deep Emerald Concierge Pricing & Action Sidebar */}
          <div className="lg:col-span-5">
            <div className="pm-emerald-gradient rounded-3xl border border-[#b08831]/45 p-6 text-white shadow-[0_24px_60px_rgba(2,48,22,0.18)] sm:p-8">
              <div className="flex flex-wrap gap-1.5">
                {vehicle.badges.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-full border border-[#b08831]/50 bg-white/10 px-2.5 py-0.5 text-[10.5px] font-bold tracking-wider text-[#e2c069]"
                  >
                    {badge}
                  </span>
                ))}
              </div>

              <h1 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-4xl">
                {fullTitle}
              </h1>
              <p className="mt-1.5 text-sm text-white/80">{vehicle.trim}</p>

              {/* Pricing Card inside Sidebar */}
              <div className="mt-6 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:p-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold tracking-[0.14em] text-[#e2c069] uppercase">
                      Prince Motors Price
                    </span>
                    {vehicle.originalPrice &&
                    vehicle.originalPrice > vehicle.price ? (
                      <span className="mt-1 block text-sm text-white/60 line-through tabular-nums">
                        {formatCurrency(vehicle.originalPrice)}
                      </span>
                    ) : null}
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-serif text-[34px] font-bold text-white tabular-nums sm:text-5xl">
                        {formatCurrency(vehicle.price)}
                      </span>
                      <span className="whitespace-nowrap text-xs text-white/75">+ tax &amp; lic</span>
                    </div>
                  </div>
                  <div className="shrink-0 rounded-xl bg-[#023016]/75 px-3.5 py-2 text-right ring-1 ring-[#b08831]/50">
                    <span className="block text-[10px] font-bold tracking-wider text-[#e2c069] uppercase">
                      Est. Bi-Weekly
                    </span>
                    <span className="text-lg font-extrabold text-white tabular-nums sm:text-xl">
                      ${biWeekly}
                    </span>
                  </div>
                </div>
              </div>

              {/* Primary & Stacked Actions — Direct WhatsApp Booking & Reservations */}
              <div className="mt-6 space-y-3">
                <a
                  href={reserveWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-[15.5px] font-extrabold text-white shadow-[0_12px_28px_rgba(176,136,49,0.4)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Make It Yours on WhatsApp
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <Link
                  href={`/financing?${prefillParams}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-[#023016] transition hover:bg-[#fbf6e9]"
                >
                  Get Pre-Approved for This Vehicle
                  <ArrowRight className="h-4 w-4 text-[#b08831]" />
                </Link>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={testDriveWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-3 text-xs font-bold text-white transition hover:border-[#e2c069] hover:bg-white/15 sm:px-4 sm:text-sm"
                  >
                    <Calendar className="h-4 w-4 shrink-0 text-[#e2c069]" />
                    <span>Book Test Drive</span>
                  </a>
                  <Link
                    href={`/sell-your-car?tradeFor=${encodeURIComponent(fullTitle)}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3 py-3 text-xs font-bold text-white transition hover:border-[#e2c069] hover:bg-white/15 sm:px-4 sm:text-sm"
                  >
                    Trade-In Value
                  </Link>
                </div>

                {/* Clickable CARFAX Badge */}
                <button
                  type="button"
                  onClick={() => setCarfaxOpen(true)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#e2c069]/45 bg-[#01210f]/70 px-4 py-3 text-left transition hover:border-[#e2c069]"
                >
                  <div className="flex items-center gap-2.5">
                    <FileCheck2 className="h-5 w-5 text-[#e2c069]" />
                    <div>
                      <span className="block text-xs font-bold text-white">
                        CARFAX Canada Verified Report
                      </span>
                      <span className="block text-[11px] text-white/70">
                        {vehicle.noAccidents ? "No Accidents Reported" : "Verified History"} • Click to inspect
                      </span>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#b08831] px-2.5 py-1 text-[10.5px] font-bold text-white">
                    View
                  </span>
                </button>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-white/80">
                <span>Speak with a specialist now:</span>
                <a
                  href={DEALERSHIP.phoneHref}
                  className="font-bold text-[#e2c069] hover:underline"
                >
                  {DEALERSHIP.phone}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ====================================================================
            7-ICON VEHICLE SPECIFICATIONS GRID
           ==================================================================== */}
        <section className="mt-14">
          <h2 className="font-serif text-2xl font-bold text-[#023016] sm:text-3xl">
            Vehicle Specifications
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7">
            {specs.map((spec) => {
              const Icon = spec.icon;
              return (
                <div
                  key={spec.label}
                  className="rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-4"
                >
                  <Icon className="h-5 w-5 text-[#b08831]" />
                  <p className="mt-2.5 text-[11px] font-bold tracking-wider text-[#6b7d72] uppercase">
                    {spec.label}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#023016]">
                    {"hex" in spec && spec.hex ? (
                      <span
                        className="inline-block h-3 w-3 shrink-0 rounded-full border border-[#c8d4cc]"
                        style={{ backgroundColor: spec.hex }}
                      />
                    ) : null}
                    <span className="truncate">{spec.value}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ====================================================================
            DESCRIPTION + DISCLOSURES & 12 COLLAPSIBLE FEATURE ACCORDIONS
           ==================================================================== */}
        <section className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-serif text-2xl font-bold text-[#023016] sm:text-3xl">
              Showroom Overview &amp; Disclosures
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-[#43574b]">
              {vehicle.description}
            </p>

            <div className="mt-6 rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#023016]">
                <ShieldCheck className="h-5 w-5 text-[#b08831]" />
                Prince Motors Transparent Ontario Pricing
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#43574b]">
                <li>
                  • Over 30 years of combined automotive finance experience; proud OMVIC &amp; UCDA registered Mississauga dealer.
                </li>
                <li>
                  • Listed price reflects our financing incentive; cash purchase options and comprehensive safety certification packages are transparently presented upfront.
                </li>
                <li>
                  • Ontario HST (13%) and provincial MTO licensing are extra. Extended mechanical warranty options available up to 48 months.
                </li>
              </ul>
            </div>

            {/* Inline Financing Banner */}
            <div className="pm-emerald-gradient mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#e2c069] uppercase">
                  Fast Online Approval
                </p>
                <p className="mt-1 font-serif text-2xl font-bold">
                  Apply for Financing Online
                </p>
              </div>
              <Link
                href={`/financing?${prefillParams}`}
                className="pm-gold-shimmer shrink-0 rounded-full px-6 py-3 text-xs font-extrabold text-white"
              >
                Start 2-Min Application →
              </Link>
            </div>
          </div>

          {/* 12 Collapsible Feature Accordions */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-bold text-[#023016] sm:text-3xl">
                Equipment &amp; Features (12 Categories)
              </h2>
              <button
                type="button"
                onClick={() =>
                  setOpenCategories(
                    openCategories.length === featureCategories.length
                      ? []
                      : featureCategories.map(([k]) => k)
                  )
                }
                className="text-xs font-bold text-[#b08831] hover:text-[#023016]"
              >
                {openCategories.length === featureCategories.length
                  ? "Collapse All"
                  : "Expand All"}
              </button>
            </div>

            <div className="mt-4 divide-y divide-[#e1e8e3] overflow-hidden rounded-2xl border border-[#e1e8e3] bg-white">
              {featureCategories.map(([cat, items]) => {
                const isOpen = openCategories.includes(cat);
                return (
                  <div key={cat}>
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className="flex w-full items-center justify-between px-5 py-3.5 text-left transition hover:bg-[#f7f9f7]"
                    >
                      <span className="text-sm font-bold text-[#023016]">
                        {cat}{" "}
                        <span className="ml-1 text-xs font-normal text-[#6b7d72]">
                          ({items.length})
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#b08831] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <ul className="grid grid-cols-1 gap-1.5 bg-[#f7f9f7] px-5 pb-4 pt-2 text-xs text-[#43574b] sm:grid-cols-2">
                            {items.map((feat) => (
                              <li key={feat} className="flex items-start gap-2">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b08831]" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ====================================================================
            PAYMENT CALCULATOR + "MAKE IT YOURS" LEAD FORM SIDE BY SIDE
           ==================================================================== */}
        <section
          id="contact-form"
          className="mt-16 grid grid-cols-1 gap-8 scroll-mt-24 lg:grid-cols-12"
        >
          <div className="lg:col-span-6">
            <PaymentCalculator
              initialPrice={vehicle.price}
              vehicleTitle={fullTitle}
            />
          </div>

          <div className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#e1e8e3] bg-[#f7f9f7] p-5 sm:p-8">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
                  <MessageCircle className="h-3.5 w-3.5" />
                  Direct WhatsApp Booking &amp; Reservation
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#023016]">
                  Make It Yours on WhatsApp
                </h2>
                <p className="mt-1.5 text-sm text-[#43574b]">
                  No online forms required — pick what you need for this{" "}
                  <strong className="text-[#023016]">{fullTitle}</strong> and start chatting directly with our Mississauga concierge on WhatsApp.
                </p>

                {/* Quick Intent Selector */}
                <div className="mt-6">
                  <p className="text-xs font-bold text-[#023016] uppercase">
                    How Can We Help?
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      "Reserve / Check Availability",
                      "Book a Test Drive",
                      "Request Video Walk-Around",
                      "Ask About Trade-In",
                    ].map((intent) => (
                      <button
                        key={intent}
                        type="button"
                        onClick={() => setWaIntent(intent)}
                        className={`rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                          waIntent === intent
                            ? "border-[#023016] bg-[#023016] text-white"
                            : "border-[#e1e8e3] bg-white text-[#43574b] hover:border-[#b08831]"
                        }`}
                      >
                        {intent}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Vehicle Summary Card */}
                <div className="mt-5 rounded-2xl border border-[#e1e8e3] bg-white p-4 text-xs text-[#43574b]">
                  <p className="font-bold text-[#023016]">{fullTitle}</p>
                  <p className="mt-1">
                    Stock #{vehicle.stockNumber} • {formatNumber(vehicle.mileage)} km •{" "}
                    <strong className="text-[#023016]">
                      {formatCurrency(vehicle.price)} CAD
                    </strong>
                  </p>
                </div>

                {/* Optional Message Note */}
                <div className="mt-4">
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Optional Question or Preferred Day (Included in WhatsApp)
                  </label>
                  <textarea
                    rows={3}
                    value={waNote}
                    onChange={(e) => setWaNote(e.target.value)}
                    placeholder="e.g. Can I come see it tomorrow afternoon? Any additional details..."
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-white px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831]"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <a
                  href={customConciergeWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(176,136,49,0.34)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Continue on WhatsApp ({DEALERSHIP.whatsappDisplay})
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href={DEALERSHIP.phoneHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#023016]/20 bg-white px-6 py-3.5 text-sm font-bold text-[#023016] transition hover:border-[#023016]"
                >
                  <Phone className="h-4 w-4 text-[#b08831]" />
                  Or Call Direct: {DEALERSHIP.phone}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            SIMILAR VEHICLES SHOWCASE
           ==================================================================== */}
        {similarVehicles.length > 0 ? (
          <section className="mt-20 border-t border-[#e1e8e3] pt-14">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
                  Curated Alternatives
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#023016]">
                  Similar Vehicles in Stock
                </h2>
              </div>
              <Link
                href="/vehicles"
                className="text-sm font-bold text-[#023016] hover:text-[#b08831]"
              >
                See All Vehicles →
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {similarVehicles.map((v, i) => (
                <VehicleCard key={v.id} vehicle={v} index={i} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <CarfaxModal
        vehicle={carfaxOpen ? vehicle : null}
        onClose={() => setCarfaxOpen(false)}
      />
    </div>
  );
}
