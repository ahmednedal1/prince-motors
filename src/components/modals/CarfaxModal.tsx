"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  FileCheck2,
  MapPin,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import { formatNumber } from "@/lib/dealership";

interface CarfaxModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
}

export function CarfaxModal({ vehicle, onClose }: CarfaxModalProps) {
  useEffect(() => {
    if (!vehicle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [vehicle, onClose]);
  return (
    <AnimatePresence>
      {vehicle ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-[#023016]/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 14 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#e1e8e3] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="pm-emerald-gradient flex items-start justify-between px-6 py-5 text-white">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-[#e2c069] uppercase">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  CARFAX Canada Verified Summary
                </div>
                <h3 className="mt-2 font-serif text-2xl font-bold">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </h3>
                <p className="mt-0.5 text-xs text-white/75">
                  VIN: {vehicle.vin} • Stock #{vehicle.stockNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close CARFAX report"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Verification Highlights */}
            <div className="p-6">
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    icon: ShieldCheck,
                    title: vehicle.noAccidents
                      ? "No Accidents Reported"
                      : "Inspected History",
                    sub: "Zero insurance collision claims on file",
                  },
                  {
                    icon: MapPin,
                    title: "Ontario Registered",
                    sub: "Clean provincial branding — Normal status",
                  },
                  {
                    icon: CheckCircle2,
                    title: vehicle.oneOwner
                      ? "One-Owner Vehicle"
                      : "Verified Ownership",
                    sub: "Full Canadian lien-free title check",
                  },
                  {
                    icon: Wrench,
                    title: "150-Point Certified",
                    sub: `Verified Odometer: ${formatNumber(vehicle.mileage)} km`,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-3.5"
                    >
                      <Icon className="h-5 w-5 text-[#b08831]" />
                      <p className="mt-2 text-sm font-bold text-[#023016]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6b7d72]">{item.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl border border-[#b08831]/30 bg-[#fbf6e9] p-4 text-xs leading-relaxed text-[#023016]">
                <strong>Full Printed &amp; Digital PDF Included:</strong> Every Prince Motors client receives the complete, unredacted CARFAX Canada report and Ontario UVIP/OMVIC disclosures prior to purchase.
              </div>

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-[#023016] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#064b24]"
                >
                  Close Summary
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
