"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, Sparkles } from "lucide-react";
import {
  calculateFinancingPayment,
  formatCurrency,
} from "@/lib/dealership";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

interface PaymentCalculatorProps {
  initialPrice?: number;
  vehicleTitle?: string;
  compact?: boolean;
  showPreApproveCta?: boolean;
}

const TERM_OPTIONS = [24, 36, 48, 60, 72, 84, 96];

export function PaymentCalculator({
  initialPrice = 34990,
  vehicleTitle,
  compact = false,
  showPreApproveCta = true,
}: PaymentCalculatorProps) {
  const settings = useSiteSettings();
  const [vehiclePrice, setVehiclePrice] = useState(initialPrice);
  const [downPayment, setDownPayment] = useState(2500);
  const [tradeInValue, setTradeInValue] = useState(0);
  const [tradeInOwed, setTradeInOwed] = useState(0);
  const [salesTaxRate, setSalesTaxRate] = useState<number>(
    settings.ontarioHstRate
  );
  const [interestRate, setInterestRate] = useState<number>(
    settings.defaultApr
  );
  const [termMonths, setTermMonths] = useState<number>(
    settings.defaultTermMonths
  );
  const [frequency, setFrequency] = useState<"weekly" | "biweekly" | "monthly">(
    "biweekly"
  );

  const result = useMemo(
    () =>
      calculateFinancingPayment({
        vehiclePrice,
        downPayment,
        tradeInValue,
        tradeInOwed,
        salesTaxRate,
        interestRate,
        termMonths,
        frequency,
      }),
    [
      vehiclePrice,
      downPayment,
      tradeInValue,
      tradeInOwed,
      salesTaxRate,
      interestRate,
      termMonths,
      frequency,
    ]
  );

  return (
    <div
      id="calculator"
      className="overflow-hidden rounded-3xl border border-[#e1e8e3] bg-white shadow-[0_18px_48px_rgba(2,48,22,0.06)]"
    >
      {/* Top Emerald Summary Display */}
      <div className="pm-emerald-gradient p-5 text-white sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#e2c069] uppercase sm:text-xs">
            <Calculator className="h-4 w-4 shrink-0" />
            <span>Ontario Payment Calculator</span>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/85">
            {salesTaxRate}% HST
          </span>
        </div>

        <div className="mt-4 flex flex-col items-start justify-between gap-4 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-baseline">
          <div>
            <p className="text-xs font-medium text-white/75">
              Estimated {result.frequencyLabel} Payment
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-serif text-4xl font-bold tracking-tight text-white tabular-nums sm:text-5xl">
                {formatCurrency(result.paymentAmount)}
              </span>
              <span className="text-sm font-semibold text-[#e2c069]">
                / {result.frequencyLabel.toLowerCase()}
              </span>
            </div>
          </div>

          {/* Frequency Segmented Control */}
          <div className="inline-flex rounded-full bg-white/10 p-1 backdrop-blur-sm">
            {(
              [
                ["weekly", "Weekly"],
                ["biweekly", "Bi-Weekly"],
                ["monthly", "Monthly"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFrequency(key)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  frequency === key
                    ? "bg-[#b08831] text-white shadow-sm"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Breakdown Pills */}
        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/15 pt-4 text-[11px] sm:gap-2.5 sm:text-xs">
          <div className="min-w-0">
            <span className="block truncate text-white/65">Financed</span>
            <span className="mt-0.5 block truncate font-bold text-white tabular-nums">
              {formatCurrency(result.principalFinanced)}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block truncate text-white/65">Ontario HST</span>
            <span className="mt-0.5 block truncate font-bold text-white tabular-nums">
              {formatCurrency(result.salesTax)}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block truncate text-white/65">Est. Interest</span>
            <span className="mt-0.5 block truncate font-bold text-[#e2c069] tabular-nums">
              {formatCurrency(result.totalInterest)}
            </span>
          </div>
        </div>
      </div>

      {/* Form Inputs (70% White luxury canvas) */}
      <div className={`grid gap-4 p-5 sm:p-7 ${compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
        <div>
          <label className="block text-xs font-bold tracking-wide text-[#023016] uppercase">
            Vehicle Price (CAD)
          </label>
          <input
            type="number"
            min={5000}
            max={300000}
            step={500}
            value={vehiclePrice}
            onChange={(e) => setVehiclePrice(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016] tabular-nums outline-none transition focus:border-[#b08831] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold tracking-wide text-[#023016] uppercase">
            Down Payment (CAD)
          </label>
          <input
            type="number"
            min={0}
            max={200000}
            step={500}
            value={downPayment}
            onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016] tabular-nums outline-none transition focus:border-[#b08831] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold tracking-wide text-[#023016] uppercase">
            Trade-In Value (CAD)
          </label>
          <input
            type="number"
            min={0}
            max={200000}
            step={500}
            value={tradeInValue}
            onChange={(e) => setTradeInValue(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016] tabular-nums outline-none transition focus:border-[#b08831] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold tracking-wide text-[#023016] uppercase">
            Trade-In Lien Balance
          </label>
          <input
            type="number"
            min={0}
            max={200000}
            step={500}
            value={tradeInOwed}
            onChange={(e) => setTradeInOwed(Math.max(0, Number(e.target.value)))}
            className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016] tabular-nums outline-none transition focus:border-[#b08831] focus:bg-white"
          />
        </div>

        {/* Term Selector */}
        <div className={compact ? "" : "sm:col-span-2"}>
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold tracking-wide text-[#023016] uppercase">
              Loan Term
            </label>
            <span className="text-xs font-extrabold text-[#b08831] tabular-nums">
              {termMonths} Months ({(termMonths / 12).toFixed(0)} yrs)
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TERM_OPTIONS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTermMonths(t)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold tabular-nums transition ${
                  termMonths === t
                    ? "border-[#023016] bg-[#023016] text-white"
                    : "border-[#e1e8e3] bg-white text-[#43574b] hover:border-[#b08831]"
                }`}
              >
                {t}m
              </button>
            ))}
          </div>
        </div>

        {/* APR Slider */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold tracking-wide text-[#023016] uppercase">
              Est. Interest Rate (APR)
            </label>
            <span className="text-xs font-extrabold text-[#023016] tabular-nums">
              {interestRate.toFixed(2)}%
            </span>
          </div>
          <input
            type="range"
            min={3.99}
            max={19.99}
            step={0.25}
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            className="pm-range mt-3 w-full"
          />
        </div>

        {/* Sales Tax Input */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold tracking-wide text-[#023016] uppercase">
              Sales Tax (Ontario HST)
            </label>
            <span className="text-xs font-extrabold text-[#023016] tabular-nums">
              {salesTaxRate}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={15}
            step={1}
            value={salesTaxRate}
            onChange={(e) => setSalesTaxRate(Number(e.target.value))}
            className="pm-range mt-3 w-full"
          />
        </div>

        {showPreApproveCta ? (
          <div className={compact ? "pt-2" : "pt-2 sm:col-span-2"}>
            <Link
              href={
                vehicleTitle
                  ? `/financing?vehicle=${encodeURIComponent(vehicleTitle)}`
                  : "/financing"
              }
              className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(176,136,49,0.3)]"
            >
              <Sparkles className="h-4 w-4" />
              Lock In Your Rate — 2 Minute Pre-Approval
            </Link>
            <p className="mt-2.5 text-center text-[11px] text-[#6b7d72]">
              *Estimates for illustration purposes on approved credit (O.A.C.). Ontario licensing extra.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
