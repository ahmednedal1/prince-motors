"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  FileCheck2,
  Gauge,
  Heart,
  Scale,
  Settings2,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import {
  estimateBiWeeklyPayment,
  formatCurrency,
  formatNumber,
} from "@/lib/dealership";
import { useGarage } from "@/components/providers/GarageProvider";

interface VehicleCardProps {
  vehicle: Vehicle;
  variant?: "featured" | "inventory";
  onOpenCarfax?: (vehicle: Vehicle) => void;
  index?: number;
}

export function VehicleCard({
  vehicle,
  variant = "featured",
  onOpenCarfax,
  index = 0,
}: VehicleCardProps) {
  const { isSaved, toggleSaved, isCompared, toggleCompare } = useGarage();
  const saved = isSaved(vehicle.id);
  const compared = isCompared(vehicle.id);
  const biWeekly = estimateBiWeeklyPayment(vehicle.price);
  const savings =
    vehicle.originalPrice && vehicle.originalPrice > vehicle.price
      ? vehicle.originalPrice - vehicle.price
      : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.035, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e1e8e3] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#b08831]/65 hover:shadow-[0_22px_50px_rgba(2,48,22,0.1)]"
    >
      {/* Subtle Top Gold Shimmer Bar on Hover */}
      <div className="h-[2.5px] w-full bg-transparent transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-[#023016] group-hover:via-[#b08831] group-hover:to-[#023016]" />

      {/* 4:3 Image Area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f7f9f7]">
        <Link href={`/inventory/${vehicle.slug}`} className="block h-full w-full">
          <img
            src={vehicle.images[0]}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#023016]/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </Link>

        {/* Top Left Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {savings > 0 ? (
            <span className="rounded-full bg-[#023016]/92 px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-[#e2c069] shadow-sm backdrop-blur-sm">
              SAVE {formatCurrency(savings)}
            </span>
          ) : null}
          {vehicle.carfaxClean ? (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-[#023016] shadow-sm backdrop-blur-sm">
              Clean CARFAX
            </span>
          ) : null}
        </div>

        {/* Top Right Quick Actions (Save & Compare) */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleSaved(vehicle)}
            aria-label={saved ? "Remove from saved vehicles" : "Save vehicle"}
            title={saved ? "Saved in Garage" : "Save to Garage"}
            className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-md transition ${
              saved
                ? "bg-[#023016] text-[#e2c069]"
                : "bg-white/92 text-[#023016] hover:bg-[#023016] hover:text-white"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? "fill-[#e2c069]" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(vehicle)}
            aria-label={compared ? "Remove from compare" : "Add to compare"}
            title={compared ? "In Comparison" : "Compare Side-by-Side"}
            className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-md transition ${
              compared
                ? "bg-[#b08831] text-white"
                : "bg-white/92 text-[#023016] hover:bg-[#b08831] hover:text-white"
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Bottom Body-Style Pill */}
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/92 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#023016] backdrop-blur-sm">
          {vehicle.bodyStyle}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link href={`/inventory/${vehicle.slug}`} className="group/title block">
          <h3 className="text-[17px] font-bold leading-snug text-[#023016] transition-colors group-hover/title:text-[#b08831]">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </h3>
          <p className="mt-1 line-clamp-1 text-[12.5px] font-medium text-[#6b7d72]">
            {vehicle.trim}
          </p>
        </Link>

        {/* Key Specs */}
        {variant === "inventory" ? (
          <dl className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2 border-y border-[#eff3f0] py-3 text-[11.5px]">
            <div>
              <dt className="text-[#6b7d72]">Mileage</dt>
              <dd className="font-semibold text-[#023016] tabular-nums">
                {formatNumber(vehicle.mileage)} km
              </dd>
            </div>
            <div>
              <dt className="text-[#6b7d72]">Stock #</dt>
              <dd className="font-semibold text-[#023016]">{vehicle.stockNumber}</dd>
            </div>
            <div>
              <dt className="text-[#6b7d72]">Drivetrain</dt>
              <dd className="font-semibold text-[#023016]">{vehicle.drivetrain}</dd>
            </div>
            <div>
              <dt className="text-[#6b7d72]">Transmission</dt>
              <dd className="truncate font-semibold text-[#023016]">
                {vehicle.transmission}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-[12.5px] text-[#43574b]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Gauge className="h-3.5 w-3.5 text-[#b08831]" />
              {formatNumber(vehicle.mileage)} km
            </span>
            <span className="inline-flex items-center gap-1">
              <Settings2 className="h-3.5 w-3.5 text-[#b08831]" />
              {vehicle.drivetrain}
            </span>
          </div>
        )}

        {/* Pricing Block */}
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              {vehicle.originalPrice && vehicle.originalPrice > vehicle.price ? (
                <span className="block text-xs font-medium text-[#8a9990] line-through tabular-nums">
                  {formatCurrency(vehicle.originalPrice)}
                </span>
              ) : null}
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="text-[21px] font-extrabold tracking-tight text-[#023016] tabular-nums sm:text-[22px]">
                  {formatCurrency(vehicle.price)}
                </span>
                <span className="whitespace-nowrap text-[11px] font-medium text-[#6b7d72]">
                  + tax &amp; lic
                </span>
              </div>
            </div>

            <div className="shrink-0 rounded-lg border border-[#b08831]/30 bg-[#fbf6e9] px-2.5 py-1 text-right">
              <span className="block text-[9.5px] font-bold tracking-wider text-[#8f6c23] uppercase">
                Est. Bi-Weekly
              </span>
              <span className="text-[13px] font-extrabold text-[#023016] tabular-nums">
                ${biWeekly}
              </span>
            </div>
          </div>

          {/* Inventory Variant Footer Actions (CARFAX + Make It Yours) */}
          {variant === "inventory" ? (
            <div className="mt-4 flex flex-col gap-2">
              {onOpenCarfax ? (
                <button
                  type="button"
                  onClick={() => onOpenCarfax(vehicle)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-xs font-bold text-[#023016] transition hover:border-[#b08831] hover:bg-[#fbf6e9]"
                >
                  <FileCheck2 className="h-3.5 w-3.5 text-[#b08831]" />
                  CARFAX Canada — View Report
                </button>
              ) : null}
              <Link
                href={`/inventory/${vehicle.slug}`}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#023016] px-4 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-[#064b24]"
              >
                <span>Make It Yours</span>
                <ArrowUpRight className="h-4 w-4 text-[#c9a043]" />
              </Link>
            </div>
          ) : (
            <Link
              href={`/inventory/${vehicle.slug}`}
              className="mt-4 inline-flex w-full items-center justify-between rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-xs font-bold text-[#023016] transition group-hover:border-[#023016] group-hover:bg-[#023016] group-hover:text-white"
            >
              <span>Inspect &amp; 3D View</span>
              <ArrowUpRight className="h-4 w-4 text-[#b08831] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#e2c069]" />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
