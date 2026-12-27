"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

interface FSeriesModelCard {
  id: string;
  name: string;
  eyebrow: string;
  image: string;
  headlineStat: string;
  summary: string;
  highlights: string[];
  ctaLabel: string;
  href: string;
}

const FSERIES_MODELS: FSeriesModelCard[] = [
  {
    id: "f150",
    name: "Ford F-150® & Raptor",
    eyebrow: "Light-Duty Legend • Gas, Hybrid & Electric",
    image: "/images/vehicles/ford-f150-raptor.jpg",
    headlineStat: "Up to 13,500 lbs Towing • 450–720 HP",
    summary:
      "Available in Lariat 4x4 EcoBoost®, Raptor FOX™ Live Valve off-road performance, and 580-hp Lightning Platinum electric — curated and 150-point inspected by Prince Motors.",
    highlights: [
      "3.5L EcoBoost® V6, High-Output Raptor & Dual-Motor EV",
      "Pro Power Onboard™ & 12-inch SYNC® 4 Digital Cockpit",
      "Clean Ontario CARFAX & competitive GTA financing",
    ],
    ctaLabel: "Shop Ford F-150®",
    href: "/vehicles?make=Ford&q=F-150",
  },
  {
    id: "superduty",
    name: "Ford Super Duty®",
    eyebrow: "Heavy-Duty Command • F-250 / F-350 / F-450",
    image: "/images/vehicles/ford-super-duty.jpg",
    headlineStat: "Up to 40,000 lbs Towing • 1,200 lb-ft Diesel",
    summary:
      "King Ranch®, Platinum, and Tremor® Super Duty builds engineered for uncompromising heavy hauling, commercial confidence, and executive cabin luxury.",
    highlights: [
      "6.7L High-Output Power Stroke® V8 Turbo Diesel",
      "Pro Trailer Backup Assist™ & 360° Trailer Camera System",
      "Commercial & personal Ontario lease/finance programs",
    ],
    ctaLabel: "Shop Super Duty®",
    href: "/vehicles?make=Ford&q=Super+Duty",
  },
];

const CAPABILITY_CARDS = [
  {
    id: "raptor-r",
    title: "Off-Road Dominance",
    subtitle: "F-150® Raptor & Tremor®",
    image: "/images/vehicles/ford-f150-raptor-r.jpg",
    detail:
      "Long-travel FOX™ shocks, 37-inch all-terrain tires, Terrain Management System™, and trail-ready skid plating built for every Ontario season.",
    href: "/inventory/2024-ford-f-150-raptor-4x4-supercrew",
  },
  {
    id: "lightning",
    title: "All-Electric Torque",
    subtitle: "F-150® Lightning Platinum",
    image: "/images/vehicles/ford-f150-lightning.jpg",
    detail:
      "Instant 775 lb-ft of dual-motor AWD torque, Mega Power Frunk storage, and Whisper-Quiet luxury cabin with zero tailpipe emissions.",
    href: "/inventory/2024-ford-f-150-lightning-platinum-awd",
  },
  {
    id: "tremor",
    title: "Heavy-Duty Precision",
    subtitle: "Super Duty® Tremor & Lariat",
    image: "/images/vehicles/ford-f250-tremor.jpg",
    detail:
      "Factory-lifted off-road heavy-duty stance paired with leather executive seating, Bang & Olufsen® Unleashed audio, and commanding towing power.",
    href: "/inventory/2024-ford-f-250-super-duty-king-ranch-diesel",
  },
];

export function FSeriesModelsShowcase() {
  const settings = useSiteSettings();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    f150: false,
    superduty: false,
  });

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section id="f-series" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Ford.com-style Editorial Header + Benchmark Stats */}
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="text-[11.5px] font-bold tracking-[0.2em] text-[#b08831] uppercase">
                Ford F-Series® Flagship Division
              </span>
              <h2 className="mt-2 font-serif text-[34px] font-bold leading-[1.1] tracking-[-0.02em] text-[#023016] sm:text-[48px]">
                {settings.fseriesHeadline}
              </h2>
              <p className="mt-3 text-[16.5px] leading-relaxed text-[#43574b]">
                {settings.fseriesSubheadline}
              </p>
            </div>

            <div className="flex flex-wrap gap-6 border-t border-[#e1e8e3] pt-4 lg:border-t-0 lg:pt-0">
              {[
                { val: "13,500 lbs", label: "Max F-150® Towing" },
                { val: "40,000 lbs", label: "Super Duty® Towing" },
                { val: "1,200 lb-ft", label: "Power Stroke® Torque" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="font-serif text-2xl font-bold text-[#023016] tabular-nums sm:text-3xl">
                    {s.val}
                  </p>
                  <p className="text-[11px] font-bold tracking-wider text-[#b08831] uppercase">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* 2-Up Expandable Split Showcase (Clean Photo Top + Non-Overlapping Emerald Dock Below) */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {FSERIES_MODELS.map((card, i) => {
            const isOpen = Boolean(expanded[card.id]);
            return (
              <Reveal key={card.id} delay={i * 0.08}>
                <div className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#e1e8e3] bg-[#023016] shadow-[0_22px_55px_rgba(2,48,22,0.12)]">
                  {/* Unobstructed Truck Photography Stage */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#01210f]">
                    <img
                      src={card.image}
                      alt={card.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#023016]/75 to-transparent" />
                  </div>

                  {/* Clean Dedicated Emerald Editorial Panel (Zero Overlapping Text on Any Screen Size) */}
                  <div className="pm-emerald-gradient flex flex-1 flex-col justify-between border-t border-[#b08831]/40 p-5 text-white sm:p-7">
                    <div>
                      <span className="inline-block rounded-full border border-[#b08831]/55 bg-[#01210f]/75 px-3 py-1 text-[10px] font-bold tracking-[0.13em] text-[#e2c069] uppercase sm:text-[10.5px]">
                        {card.eyebrow}
                      </span>

                      <p className="mt-3 text-[11px] font-bold tracking-[0.14em] text-[#e2c069] uppercase sm:text-xs">
                        {card.headlineStat}
                      </p>

                      <button
                        type="button"
                        onClick={() => toggle(card.id)}
                        aria-expanded={isOpen}
                        className="mt-1.5 flex w-full items-center justify-between gap-3 text-left focus:outline-none"
                      >
                        <h3 className="font-serif text-[26px] font-bold leading-tight text-white sm:text-4xl">
                          {card.name}
                        </h3>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition group-hover:border-[#e2c069] group-hover:text-[#e2c069] sm:h-10 sm:w-10">
                          <ChevronDown
                            className={`h-4 w-4 transition-transform duration-300 sm:h-5 sm:w-5 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28 }}
                            className="overflow-hidden"
                          >
                            <p className="mt-3 text-sm leading-relaxed text-white/88">
                              {card.summary}
                            </p>
                            <ul className="mt-3 space-y-1.5 text-xs text-[#e2c069]">
                              {card.highlights.map((h) => (
                                <li key={h}>• {h}</li>
                              ))}
                            </ul>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3.5 border-t border-white/15 pt-4">
                      <Link
                        href={card.href}
                        className="inline-flex items-center gap-2 rounded-full border border-[#e2c069] bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#b08831] hover:text-white"
                      >
                        {card.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggle(card.id)}
                        className="text-xs font-semibold text-white/85 underline underline-offset-4 hover:text-[#e2c069]"
                      >
                        {isOpen ? "Hide Specs" : "View Specs & Powertrain"}
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* 3-Up Performance & Capability Cards (Clean Photo Top + Readable Emerald Footer Below) */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CAPABILITY_CARDS.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.07}>
              <Link
                href={item.href}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#e1e8e3] bg-[#023016] shadow-md transition hover:-translate-y-1 hover:border-[#b08831]/60"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#01210f]">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="pm-emerald-gradient flex flex-1 flex-col justify-between border-t border-[#b08831]/35 p-5 text-white">
                  <div>
                    <span className="text-[10.5px] font-bold tracking-[0.16em] text-[#e2c069] uppercase">
                      {item.subtitle}
                    </span>
                    <h4 className="mt-1 font-serif text-2xl font-bold leading-snug">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-white/82">
                      {item.detail}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#e2c069]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Inspect Vehicle
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
