"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import type {
  MaintenanceCategory,
  MaintenanceService,
} from "@/types/maintenance";
import { MAINTENANCE_FAQS, SERVICED_MAKES } from "@/lib/data/maintenance";
import {
  DEALERSHIP,
  buildWhatsAppUrl,
  formatCurrency,
} from "@/lib/dealership";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

const CATEGORIES: ("All" | MaintenanceCategory)[] = [
  "All",
  "Fluids",
  "Tires",
  "Brakes",
  "Suspension",
  "Electrical",
  "General Repair",
];

const TIME_SLOTS = [
  "Morning (9:30 AM – 12:00 PM)",
  "Afternoon (12:00 PM – 3:30 PM)",
  "Late Day (3:30 PM – 6:00 PM)",
];

export function MaintenancePageClient({
  services,
}: {
  services: MaintenanceService[];
}) {
  const searchParams = useSearchParams();
  const settings = useSiteSettings();

  const initialSlug = searchParams.get("service") || "";
  const preselectedService = services.find((s) => s.slug === initialSlug);

  const [category, setCategory] = useState<"All" | MaintenanceCategory>("All");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(
    preselectedService
      ? [preselectedService.slug]
      : [services[0]?.slug || "oil-change"]
  );
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [vehicleInfo, setVehicleInfo] = useState("");
  const [preferredWindow, setPreferredWindow] = useState(TIME_SLOTS[0]);
  const [extraNotes, setExtraNotes] = useState("");

  const phoneHref = `tel:${settings.phone.replace(/[^0-9+]/g, "")}`;

  const visibleServices = useMemo(
    () =>
      category === "All"
        ? services
        : services.filter((s) => s.category === category),
    [services, category]
  );

  const selectedServiceObjects = useMemo(
    () => services.filter((s) => selectedSlugs.includes(s.slug)),
    [services, selectedSlugs]
  );

  const estimatedTotal = useMemo(
    () =>
      selectedServiceObjects.reduce((sum, s) => sum + Number(s.basePrice || 0), 0),
    [selectedServiceObjects]
  );

  const toggleServiceSelection = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const whatsAppSummaryMessage = useMemo(() => {
    const chosenList =
      selectedServiceObjects.length > 0
        ? selectedServiceObjects
            .map((s) => `- ${s.pricingTitle} (${s.priceDisplay})`)
            .join("\n")
        : "- General maintenance inquiry";

    const lines = [
      "Hi Prince Motors, I'd like to book a maintenance appointment:",
      "",
      chosenList,
    ];

    if (selectedServiceObjects.length > 0) {
      lines.push(`Estimated Base Total: ${formatCurrency(estimatedTotal)}+ CAD`);
    }
    if (vehicleInfo.trim()) {
      lines.push(`Vehicle: ${vehicleInfo.trim()}`);
    }
    if (preferredWindow) {
      lines.push(`Preferred Time: ${preferredWindow}`);
    }
    if (extraNotes.trim()) {
      lines.push(`Notes: ${extraNotes.trim()}`);
    }
    lines.push("", "Please let me know your next available appointment slot.");
    return lines.join("\n");
  }, [selectedServiceObjects, estimatedTotal, vehicleInfo, preferredWindow, extraNotes]);

  const whatsAppBookingHref = buildWhatsAppUrl(whatsAppSummaryMessage);
  const generalWhatsAppHref = buildWhatsAppUrl(
    "Hi Prince Motors, I'd like to book a maintenance service appointment. What times do you have available?"
  );

  return (
    <div className="bg-white">
      {/* Emerald Luxury Hero Banner */}
      <section className="pm-emerald-gradient border-b border-[#b08831]/40 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="w-full max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#b08831]/55 bg-white/10 px-3 py-1 text-[10.5px] font-bold tracking-[0.16em] text-[#e2c069] uppercase sm:px-3.5 sm:text-[11px]">
                <Wrench className="h-3.5 w-3.5 shrink-0" />
                Prince Auto Care • Maintenance Division
              </span>
              <h1 className="mt-3 font-serif text-[34px] font-bold leading-tight sm:text-5xl">
                Care that keeps you ready.
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-white/85 sm:text-[16.5px]">
                Explore our complete 10-service workshop catalog with transparent CAD pricing, then message us directly on WhatsApp to book your appointment. Honest advice, precise work, and zero guesswork.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                <a
                  href={generalWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-gold-shimmer inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white shadow-lg sm:px-7"
                >
                  <MessageCircle className="h-4 w-4" />
                  Book on WhatsApp
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:border-[#e2c069] sm:px-6 sm:py-3.5"
                >
                  <Phone className="h-4 w-4 text-[#e2c069]" />
                  Call {settings.phone}
                </a>
              </div>
            </div>

            <div className="w-full rounded-2xl border border-[#b08831]/45 bg-white/10 p-4 backdrop-blur-sm sm:w-auto sm:p-5">
              <div className="flex items-center gap-1 text-[#e2c069]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#e2c069]" />
                ))}
              </div>
              <p className="mt-2 text-lg font-extrabold text-white">
                4.9 / 5.0 Excellent on Google
              </p>
              <p className="text-xs text-white/75">
                Instant WhatsApp booking • Fair CAD rates • All major makes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 10-Service Transparent Pricing Catalog */}
      <section className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
              Upfront Service Pricing (CAD)
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#023016] sm:text-4xl">
              Complete Maintenance Catalog ({services.length} Services)
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  category === cat
                    ? "bg-[#023016] text-white"
                    : "border border-[#e1e8e3] bg-[#f7f9f7] text-[#43574b] hover:border-[#b08831]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          {visibleServices.map((srv) => {
            const isSelected = selectedSlugs.includes(srv.slug);
            const singleServiceWaHref = buildWhatsAppUrl(
              `Hi Prince Motors, I'd like to book "${srv.pricingTitle}" (${srv.priceDisplay}). When is your next available appointment?`
            );
            return (
              <div
                key={srv.id}
                className={`flex flex-col justify-between overflow-hidden rounded-3xl border p-5 transition-all sm:p-6 ${
                  isSelected
                    ? "border-[#b08831] bg-[#fbf6e9]/45 shadow-[0_16px_42px_rgba(2,48,22,0.08)]"
                    : "border-[#e1e8e3] bg-white hover:border-[#b08831]/65"
                }`}
              >
                <div>
                  {/* Mobile-first clean header: full-width title + zero overflowing price badge */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-xl font-bold text-[#b08831] tabular-nums">
                            {srv.number}
                          </span>
                          <span className="rounded-full bg-[#e9f1ec] px-2.5 py-0.5 text-[10.5px] font-bold text-[#023016] uppercase">
                            {srv.category}
                          </span>
                        </div>

                        {/* Compact Mobile Rate Pill */}
                        <span className="rounded-full border border-[#b08831]/45 bg-[#fbf6e9] px-3 py-1 text-xs font-extrabold text-[#023016] tabular-nums sm:hidden">
                          {srv.priceDisplay}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-serif text-[22px] font-bold leading-snug text-[#023016] sm:mt-2 sm:text-2xl">
                        {srv.pricingTitle}
                      </h3>
                    </div>

                    {/* Desktop / Tablet Boxed Rate Badge */}
                    <div className="hidden shrink-0 rounded-2xl border border-[#b08831]/35 bg-white px-4 py-2 text-right sm:block">
                      <span className="block text-[9.5px] font-bold tracking-wider text-[#8f6c23] uppercase">
                        {srv.priceType === "hourly"
                          ? "Labour Rate"
                          : srv.priceType === "starting_at"
                            ? "Estimate"
                            : "Fixed Rate"}
                      </span>
                      <span className="whitespace-nowrap text-lg font-extrabold text-[#023016] tabular-nums">
                        {srv.priceDisplay}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#43574b]">
                    {srv.description}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-[#8f6c23]">
                    {srv.priceNote}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-[#eff3f0] pt-4 text-xs text-[#023016]">
                    {srv.whatToExpect.map((item) => (
                      <li key={item} className="flex items-start gap-2 font-medium">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b08831]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#f7f9f7] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#43574b]">
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b08831]" />
                    <span>
                      <strong className="text-[#023016]">When to book: </strong>
                      {srv.whenToBook}
                    </span>
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleServiceSelection(srv.slug)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                      isSelected
                        ? "bg-[#023016] text-[#e2c069]"
                        : "border border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#023016]"
                    }`}
                  >
                    {isSelected ? "✓ Added to Estimate" : "+ Add to Visit"}
                  </button>
                  <a
                    href={singleServiceWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-[#023016] underline decoration-[#b08831] underline-offset-4 hover:text-[#b08831]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#b08831]" />
                    Book on WhatsApp →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* WhatsApp Visit Builder + Direct Contact & FAQs */}
      <section
        id="book-service"
        className="scroll-mt-24 border-y border-[#e1e8e3] bg-[#f7f9f7] py-14 sm:py-16"
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          {/* Left: Interactive WhatsApp Booking Concierge */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#e1e8e3] bg-white p-5 shadow-[0_18px_48px_rgba(2,48,22,0.06)] sm:p-9">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
                <MessageCircle className="h-3.5 w-3.5" />
                Instant WhatsApp Booking
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#023016]">
                Book Your Service on WhatsApp
              </h2>
              <p className="mt-1.5 text-sm text-[#6b7d72]">
                Choose the services you need below and tap the button — WhatsApp will open immediately with your exact service list ready to send directly to our workshop team.
              </p>

              <div className="mt-6 space-y-5">
                {/* Multi-Service Selector Chips + Live Estimate */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#023016] uppercase">
                      Selected Services ({selectedServiceObjects.length})
                    </span>
                    <span className="rounded-full bg-[#fbf6e9] px-3 py-1 text-xs font-extrabold text-[#023016] ring-1 ring-[#b08831]/40 tabular-nums">
                      Est. Base Total: {formatCurrency(estimatedTotal)}+
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {services.map((s) => {
                      const active = selectedSlugs.includes(s.slug);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => toggleServiceSelection(s.slug)}
                          className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                            active
                              ? "border-[#023016] bg-[#023016] text-white"
                              : "border-[#e1e8e3] bg-[#f7f9f7] text-[#43574b] hover:border-[#b08831]"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {s.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Vehicle & Preferred Window for Faster WhatsApp Reply */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Your Vehicle (Optional)
                    </label>
                    <input
                      type="text"
                      value={vehicleInfo}
                      onChange={(e) => setVehicleInfo(e.target.value)}
                      placeholder="e.g. 2022 Ford F-150 / Toyota Camry"
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Preferred Time Window
                    </label>
                    <select
                      value={preferredWindow}
                      onChange={(e) => setPreferredWindow(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Optional Notes (Warning Lights, Tire Size, Questions)
                  </label>
                  <input
                    type="text"
                    value={extraNotes}
                    onChange={(e) => setExtraNotes(e.target.value)}
                    placeholder="Optional details to include in your WhatsApp message..."
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  />
                </div>

                <a
                  href={whatsAppBookingHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(176,136,49,0.34)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Continue Booking on WhatsApp ({DEALERSHIP.whatsappDisplay})
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <p className="text-center text-xs text-[#6b7d72]">
                  Opens WhatsApp directly with your selected services pre-filled. Final price and scope are always confirmed before any work begins.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Direct Contact (WhatsApp / Call) + FAQ Accordion */}
          <div className="space-y-6 lg:col-span-5">
            <div className="pm-emerald-gradient rounded-3xl border border-[#b08831]/45 p-6 text-white shadow-lg sm:p-7">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Direct Workshop Line
              </span>
              <h3 className="mt-2 font-serif text-3xl font-bold">
                Two fast ways to book
              </h3>
              <p className="mt-2 text-sm text-white/80">
                Talk directly to our workshop specialists — no forms or waiting rooms, just quick WhatsApp booking and honest answers.
              </p>

              <div className="mt-6 space-y-3">
                <a
                  href={generalWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 text-[#023016] transition hover:bg-[#fbf6e9]"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-5 w-5 text-[#b08831]" />
                    <div>
                      <span className="block text-[10.5px] font-bold tracking-wider text-[#6b7d72] uppercase">
                        Book on WhatsApp
                      </span>
                      <span className="text-base font-extrabold">
                        {DEALERSHIP.whatsappDisplay}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#b08831]">Chat →</span>
                </a>

                <a
                  href={phoneHref}
                  className="flex items-center justify-between rounded-2xl border border-white/25 bg-white/10 px-5 py-4 text-white transition hover:border-[#e2c069]"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-[#e2c069]" />
                    <div>
                      <span className="block text-[10.5px] font-bold tracking-wider text-[#e2c069] uppercase">
                        Call Workshop Desk
                      </span>
                      <span className="text-base font-extrabold">
                        {settings.phone}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#e2c069]">Call →</span>
                </a>
              </div>
            </div>

            {/* FAQ Accordion */}
            <div className="rounded-3xl border border-[#e1e8e3] bg-white p-6 sm:p-7">
              <h3 className="font-serif text-2xl font-bold text-[#023016]">
                Good questions, clear answers.
              </h3>
              <div className="mt-4 divide-y divide-[#eff3f0]">
                {MAINTENANCE_FAQS.map((faq, idx) => (
                  <div key={faq.q} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 text-left text-sm font-bold text-[#023016]"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#b08831] transition-transform ${
                          openFaq === idx ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openFaq === idx ? (
                      <p className="mt-2 text-xs leading-relaxed text-[#43574b]">
                        {faq.a}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {/* Serviced Makes */}
            <div className="rounded-2xl border border-[#e1e8e3] bg-white p-5">
              <p className="flex items-center gap-2 text-xs font-bold text-[#023016] uppercase">
                <ShieldCheck className="h-4 w-4 text-[#b08831]" />
                All Major Makes Serviced
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {SERVICED_MAKES.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-[#f7f9f7] px-3 py-1 text-[11px] font-semibold text-[#023016] ring-1 ring-[#e1e8e3]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
