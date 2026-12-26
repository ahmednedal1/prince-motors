"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Scale, Trash2, X } from "lucide-react";
import { useGarage } from "@/components/providers/GarageProvider";
import {
  estimateBiWeeklyPayment,
  formatCurrency,
  formatNumber,
} from "@/lib/dealership";

export function CompareModal() {
  const {
    compareVehicles,
    compareModalOpen,
    setCompareModalOpen,
    toggleCompare,
    clearCompare,
  } = useGarage();

  useEffect(() => {
    if (!compareModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCompareModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [compareModalOpen, setCompareModalOpen]);

  return (
    <>
      {/* Sticky Bottom Compare Pill Tray when vehicles are selected */}
      <AnimatePresence>
        {compareVehicles.length > 0 && !compareModalOpen ? (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#b08831]/40 bg-[#023016] px-4 py-2.5 text-white shadow-[0_18px_45px_rgba(2,48,22,0.32)]"
          >
            <Scale className="h-4 w-4 text-[#c9a043]" />
            <span className="text-xs font-semibold sm:text-sm">
              {compareVehicles.length} vehicle{compareVehicles.length > 1 ? "s" : ""} in compare
            </span>
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="pm-gold-shimmer rounded-full px-4 py-1.5 text-xs font-bold text-white"
            >
              Compare Now
            </button>
            <button
              type="button"
              onClick={clearCompare}
              aria-label="Clear comparison"
              className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {compareModalOpen && compareVehicles.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#023016]/55 p-4 backdrop-blur-sm"
            onClick={() => setCompareModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] w-full max-w-5xl overflow-auto rounded-3xl border border-[#e1e8e3] bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-[#e1e8e3] pb-5">
                <div>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
                    Prince Motors Concierge Compare
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#023016] sm:text-3xl">
                    Side-by-Side Vehicle Comparison
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e8e3] px-3.5 py-2 text-xs font-semibold text-[#43574b] hover:border-[#023016] hover:text-[#023016]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareModalOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e1e8e3] text-[#023016] hover:bg-[#f7f9f7]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                {compareVehicles.map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7]"
                  >
                    <div className="relative aspect-[4/3] bg-white">
                      <img
                        src={v.images[0]}
                        alt={`${v.year} ${v.make} ${v.model}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => toggleCompare(v)}
                        aria-label="Remove from comparison"
                        className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#023016] shadow-sm hover:text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="text-base font-bold text-[#023016]">
                        {v.year} {v.make} {v.model}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#6b7d72]">
                        {v.trim}
                      </p>

                      <div className="mt-3 rounded-xl bg-white p-3 ring-1 ring-[#e1e8e3]">
                        <div className="flex items-baseline justify-between">
                          <span className="text-lg font-extrabold text-[#023016] tabular-nums">
                            {formatCurrency(v.price)}
                          </span>
                          <span className="text-xs font-semibold text-[#b08831] tabular-nums">
                            ~${estimateBiWeeklyPayment(v.price)}/bi-wk
                          </span>
                        </div>
                      </div>

                      <dl className="mt-4 space-y-2 text-xs">
                        {[
                          ["Mileage", `${formatNumber(v.mileage)} km`],
                          ["Body Style", v.bodyStyle],
                          ["Drivetrain", v.drivetrain],
                          ["Engine", v.engine],
                          ["Fuel Type", v.fuelType],
                          ["Exterior", v.exteriorColor],
                          ["Stock #", v.stockNumber],
                        ].map(([label, val]) => (
                          <div
                            key={label}
                            className="flex justify-between gap-2 border-b border-dashed border-[#e1e8e3] pb-1.5"
                          >
                            <dt className="text-[#6b7d72]">{label}</dt>
                            <dd className="text-right font-semibold text-[#023016]">
                              {val}
                            </dd>
                          </div>
                        ))}
                        <div className="flex items-center justify-between pt-1">
                          <dt className="text-[#6b7d72]">History</dt>
                          <dd className="inline-flex items-center gap-1 font-semibold text-[#023016]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#b08831]" />
                            Clean CARFAX
                          </dd>
                        </div>
                      </dl>

                      <Link
                        href={`/inventory/${v.slug}`}
                        onClick={() => setCompareModalOpen(false)}
                        className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#023016] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#064b24]"
                      >
                        View Full Details
                        <ArrowRight className="h-3.5 w-3.5 text-[#c9a043]" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
