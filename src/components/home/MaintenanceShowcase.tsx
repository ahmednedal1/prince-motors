"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import type {
  MaintenanceCategory,
  MaintenanceService,
} from "@/types/maintenance";
import { SERVICED_MAKES } from "@/lib/data/maintenance";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";
import { Reveal } from "@/components/ui/Reveal";

const CATEGORIES: ("All" | MaintenanceCategory)[] = [
  "All",
  "Fluids",
  "Tires",
  "Brakes",
  "Suspension",
  "Electrical",
  "General Repair",
];

export function MaintenanceShowcase({
  services,
}: {
  services: MaintenanceService[];
}) {
  const settings = useSiteSettings();
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | MaintenanceCategory
  >("All");
  const [activeId, setActiveId] = useState<string>(services[0]?.id || "");

  const filtered = useMemo(
    () =>
      selectedCategory === "All"
        ? services
        : services.filter((s) => s.category === selectedCategory),
    [services, selectedCategory]
  );

  const activeService = useMemo(
    () => filtered.find((s) => s.id === activeId) || filtered[0] || services[0],
    [filtered, activeId, services]
  );

  const phoneHref = `tel:${settings.phone.replace(/[^0-9+]/g, "")}`;

  if (!activeService) return null;

  return (
    <section
      id="maintenance"
      className="border-y border-[#e1e8e3] bg-white py-14 sm:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#b08831]/40 bg-[#fbf6e9] px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#023016] uppercase">
                <Wrench className="h-3.5 w-3.5 text-[#b08831]" />
                Prince Auto Care • Workshop &amp; Maintenance
              </span>
              <h2 className="mt-3 font-serif text-[34px] font-bold leading-[1.1] tracking-[-0.02em] text-[#023016] sm:text-[48px]">
                Precision care. Every mile.
              </h2>
              <p className="mt-3 text-[16.5px] leading-relaxed text-[#43574b]">
                Honest advice, upfront CAD pricing, and skilled maintenance across all 10 essential workshop services — with explicit approval before any work begins.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/maintenance"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#023016] bg-white px-6 py-3 text-sm font-bold text-[#023016] transition hover:bg-[#023016] hover:text-white"
              >
                <span>All 10 Services &amp; Pricing</span>
                <ArrowRight className="h-4 w-4 text-[#b08831]" />
              </Link>
              <Link
                href="/maintenance#book-service"
                className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(176,136,49,0.32)]"
              >
                <Calendar className="h-4 w-4" />
                Book Maintenance
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Category Filter Bar */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  const firstMatch =
                    cat === "All"
                      ? services[0]
                      : services.find((s) => s.category === cat);
                  if (firstMatch) setActiveId(firstMatch.id);
                }}
                className={`relative rounded-full px-4 py-2 text-xs font-bold transition ${
                  isActive
                    ? "bg-[#023016] text-white shadow-xs"
                    : "border border-[#e1e8e3] bg-[#f7f9f7] text-[#43574b] hover:border-[#b08831] hover:text-[#023016]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 2-Column Interactive 01–10 Workshop Explorer (Prince Auto Care Signature Layout!) */}
        <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* LEFT (5 cols): Interactive Service Selector List */}
          <div className="space-y-2 lg:col-span-5">
            {filtered.map((srv) => {
              const selected = srv.id === activeService.id;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => setActiveId(srv.id)}
                  className={`group flex w-full items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition-all sm:gap-3 sm:px-4 sm:py-3.5 ${
                    selected
                      ? "border-[#b08831] bg-[#023016] text-white shadow-[0_14px_34px_rgba(2,48,22,0.18)]"
                      : "border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#b08831]/65 hover:bg-white"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                    <span
                      className={`font-serif text-base font-bold tabular-nums sm:text-lg ${
                        selected ? "text-[#e2c069]" : "text-[#b08831]"
                      }`}
                    >
                      {srv.number}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`truncate text-[13px] font-bold sm:text-sm ${
                          selected ? "text-white" : "text-[#023016]"
                        }`}
                      >
                        {srv.title}
                      </p>
                      <p
                        className={`text-[11px] font-semibold ${
                          selected ? "text-white/70" : "text-[#6b7d72]"
                        }`}
                      >
                        {srv.category}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums sm:px-3 sm:text-xs ${
                      selected
                        ? "bg-[#b08831] text-white"
                        : "bg-white text-[#023016] ring-1 ring-[#e1e8e3]"
                    }`}
                  >
                    {srv.priceDisplay}
                  </span>
                </button>
              );
            })}
          </div>

          {/* RIGHT (7 cols): Elevated Emerald & Gold Active Service Spotlight Card */}
          <div className="lg:col-span-7">
            <div className="pm-emerald-gradient relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#b08831]/50 p-5 text-white shadow-[0_26px_65px_rgba(2,48,22,0.18)] sm:p-10">
              <img
                src="/images/prince-motors-logo-light.png"
                alt=""
                aria-hidden
                className="pointer-events-none absolute -bottom-10 -right-8 h-64 w-auto opacity-[0.06]"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeService.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="relative"
                >
                  <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#b08831]/65 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-[#e2c069] uppercase">
                        Service {activeService.number} / 10
                      </span>
                      <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85">
                        {activeService.category}
                      </span>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="block text-[10px] font-bold tracking-[0.16em] text-[#e2c069] uppercase">
                        Transparent CAD Rate
                      </span>
                      <span className="font-serif text-3xl font-bold text-white tabular-nums sm:text-4xl">
                        {activeService.priceDisplay}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-4 font-serif text-[26px] font-bold leading-tight text-white sm:mt-5 sm:text-4xl">
                    {activeService.pricingTitle}
                  </h3>
                  <p className="mt-2 text-xs font-medium text-[#e2c069]">
                    {activeService.priceNote}
                  </p>
                  <p className="mt-4 text-[15.5px] leading-relaxed text-white/88">
                    {activeService.description}
                  </p>

                  {/* What to Expect Checklist */}
                  <div className="mt-6 rounded-2xl border border-white/15 bg-[#01210f]/55 p-5">
                    <p className="text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
                      What to Expect
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {activeService.whatToExpect.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-sm font-medium text-white/92"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#b08831] text-white">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* When to Book Interval Guidance */}
                  <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#b08831]/35 bg-white/8 px-4 py-3.5 text-xs leading-relaxed text-white/85">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#e2c069]" />
                    <div>
                      <strong className="font-bold text-[#e2c069]">
                        Recommended Interval:{" "}
                      </strong>
                      {activeService.whenToBook}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="relative mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/15 pt-5 sm:mt-8 sm:gap-3 sm:pt-6">
                <Link
                  href={`/maintenance?service=${encodeURIComponent(activeService.slug)}#book-service`}
                  className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_28px_rgba(176,136,49,0.38)] sm:w-auto sm:px-7"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span className="truncate">Book {activeService.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>

                <a
                  href={phoneHref}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-3 text-xs font-bold text-white transition hover:border-[#e2c069] hover:text-[#e2c069] sm:flex-none sm:px-5 sm:py-3.5"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#e2c069]" />
                  <span>Call</span>
                </a>

                <a
                  href="https://wa.me/15197290992"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-3 text-xs font-bold text-white transition hover:border-[#e2c069] hover:text-[#e2c069] sm:flex-none sm:px-5 sm:py-3.5"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#e2c069]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Step Workshop Flow + Vehicle Makes Serviced */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              num: "01",
              title: "Explore Clear Pricing",
              desc: "Review upfront CAD service rates across all 10 maintenance specialties with zero hidden fees.",
            },
            {
              num: "02",
              title: "Confirm Scope Upfront",
              desc: "Speak with a real workshop specialist — final price and scope are always approved before work begins.",
            },
            {
              num: "03",
              title: "Precision Care, On Time",
              desc: "Respectful turnaround, honest advice, and skilled maintenance keeping your vehicle road-ready.",
            },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-5"
            >
              <div className="flex items-center gap-2">
                <span className="font-serif text-2xl font-bold text-[#b08831]">
                  {step.num}
                </span>
                <span className="h-[1px] w-6 bg-[#b08831]/60" />
                <h4 className="text-sm font-bold text-[#023016]">{step.title}</h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#43574b]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Makes We Service Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e1e8e3] bg-white px-5 py-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#023016] uppercase">
            <ShieldCheck className="h-4 w-4 text-[#b08831]" />
            Makes We Service:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SERVICED_MAKES.map((mk) => (
              <span
                key={mk}
                className="rounded-full border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-1 text-[11px] font-semibold text-[#023016]"
              >
                {mk}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
