"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PaymentCalculator } from "@/components/shared/PaymentCalculator";
import { useGarage } from "@/components/providers/GarageProvider";

const TOTAL_STEPS = 9;

const VEHICLE_TYPES = [
  "SUV / Crossover",
  "Luxury Sedan",
  "Sport Coupe",
  "Pickup Truck",
  "Minivan / Family Van",
  "Electric / Hybrid",
];

const BUDGET_BANDS = [
  "Under $350 / month",
  "$350 – $500 / month",
  "$500 – $700 / month",
  "$700 – $950 / month",
  "$950+ / month",
];

const CREDIT_BANDS = [
  { label: "Excellent (750+)", sub: "Prime bank rates" },
  { label: "Good (660 – 749)", sub: "Competitive tier-1 lenders" },
  { label: "Fair (580 – 659)", sub: "Flexible Ontario options" },
  { label: "Rebuilding (< 580)", sub: "All credit welcomed" },
  { label: "New to Canada / First-Time Buyer", sub: "Dedicated newcomer programs" },
];

const EMPLOYMENT_STATUSES = [
  "Full-Time Salaried / Hourly",
  "Self-Employed / Business Owner",
  "Contract / Commission",
  "Part-Time",
  "Retired / Pension",
  "Other Verifiable Income",
];

const RESIDENCE_TYPES = ["Own Home / Condo", "Rent", "Live with Family", "Other"];

export function FinancingWizardClient() {
  const searchParams = useSearchParams();
  const { pushToast } = useGarage();

  const prefilledVehicle = searchParams.get("vehicle") || "";
  const prefilledVin = searchParams.get("vin") || "";
  const prefilledPrice = Number(searchParams.get("price")) || 34990;

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    vehicleType: "SUV / Crossover",
    desiredVehicle: prefilledVehicle,
    desiredVin: prefilledVin,
    monthlyBudget: "$500 – $700 / month",
    hasTradeIn: false,
    tradeInDetails: "",
    creditScoreBand: "Good (660 – 749)",
    employmentStatus: "Full-Time Salaried / Hourly",
    monthlyIncome: "5800",
    employerName: "",
    employmentDuration: "2+ years",
    residenceType: "Own Home / Condo",
    monthlyHousingPayment: "2100",
    city: "Mississauga",
    province: "Ontario",
    postalCode: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    consentCreditCheck: true,
  });

  const update = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  const canProceed = (): boolean => {
    if (step === 6) return Number(form.monthlyIncome) > 0;
    if (step === 8) return form.city.trim().length >= 2;
    if (step === 9) {
      return (
        form.firstName.trim().length >= 1 &&
        form.lastName.trim().length >= 1 &&
        form.email.includes("@") &&
        form.phone.trim().length >= 7 &&
        form.consentCreditCheck
      );
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceed()) {
      setError("Please complete the required contact fields and consent.");
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "financing_application",
          payload: {
            ...form,
            monthlyIncome: Number(form.monthlyIncome) || 0,
            monthlyHousingPayment: Number(form.monthlyHousingPayment) || 0,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to submit application.");
      }
      setSubmittedRef(data.referenceId);
      pushToast("Pre-Approval Application Submitted", `Ref ${data.referenceId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission error.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Luxury Architectural Hero Header */}
      <section className="pm-emerald-gradient border-b border-[#b08831]/40 py-14 text-white">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Mississauga Auto Financing
              </span>
              <h1 className="mt-3 font-serif text-4xl font-bold leading-tight sm:text-5xl">
                Get Pre-Approved Today
              </h1>
              <p className="mt-3 text-[16.5px] leading-relaxed text-white/82">
                Complete our famous 2-minute 9-step application. We partner with 18+ prime banks and specialty Ontario lenders for every credit profile.
              </p>
            </div>
            <a
              href="#calculator"
              className="rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition hover:border-[#e2c069]"
            >
              Jump to Payment Calculator ↓
            </a>
          </div>
        </div>
      </section>

      {/* 2-Column Main Workspace (9-Step Wizard Left + Payment Calculator Right) */}
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* LEFT: 9-Step Wizard */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-[#e1e8e3] bg-white shadow-[0_20px_55px_rgba(2,48,22,0.07)]">
            {/* Wizard Progress Bar Header */}
            <div className="border-b border-[#e1e8e3] bg-[#f7f9f7] px-6 py-5 sm:px-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
                    Famous 2-Minute Application
                  </span>
                  <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#023016]">
                    Step {step} of {TOTAL_STEPS}
                  </h2>
                </div>
                <span className="rounded-full border border-[#b08831]/40 bg-[#fbf6e9] px-3.5 py-1 text-xs font-extrabold text-[#023016] tabular-nums">
                  {progressPct}% Complete
                </span>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#e1e8e3]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#023016] via-[#064b24] to-[#b08831]"
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>

              {form.desiredVehicle ? (
                <div className="mt-3.5 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#023016] ring-1 ring-[#e1e8e3]">
                  <span className="h-2 w-2 rounded-full bg-[#b08831]" />
                  Applying for: <strong>{form.desiredVehicle}</strong>
                </div>
              ) : null}
            </div>

            {submittedRef ? (
              <div className="p-8 text-center sm:p-12">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#023016] text-[#e2c069]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="mt-5 font-serif text-3xl font-bold text-[#023016]">
                  Pre-Approval Request Received!
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#43574b]">
                  Confirmation Reference:{" "}
                  <strong className="text-[#b08831]">{submittedRef}</strong>. Our Mississauga Finance Director is reviewing your lender options and will contact you promptly with tailored payment plans.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/vehicles"
                    className="rounded-full bg-[#023016] px-7 py-3 text-sm font-bold text-white hover:bg-[#064b24]"
                  >
                    Browse Showroom Inventory
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setStep(1);
                    }}
                    className="rounded-full border border-[#023016] px-6 py-3 text-sm font-bold text-[#023016]"
                  >
                    Start New Application
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.22 }}
                    className="min-h-[270px]"
                  >
                    {step === 1 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          What type of vehicle are you looking for?
                        </h3>
                        <p className="mt-1 text-sm text-[#6b7d72]">
                          Select your preferred category so we can match lender programs.
                        </p>
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {VEHICLE_TYPES.map((vt) => (
                            <button
                              key={vt}
                              type="button"
                              onClick={() => {
                                update("vehicleType", vt);
                                setStep(2);
                              }}
                              className={`rounded-2xl border p-4 text-left text-sm font-bold transition ${
                                form.vehicleType === vt
                                  ? "border-[#023016] bg-[#023016] text-white shadow-md"
                                  : "border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#b08831] hover:bg-white"
                              }`}
                            >
                              {vt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          What is your comfortable monthly budget?
                        </h3>
                        <p className="mt-1 text-sm text-[#6b7d72]">
                          We structure payments around your comfort zone — never above it.
                        </p>
                        <div className="mt-5 space-y-2.5">
                          {BUDGET_BANDS.map((band) => (
                            <button
                              key={band}
                              type="button"
                              onClick={() => {
                                update("monthlyBudget", band);
                                setStep(3);
                              }}
                              className={`flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-sm font-bold transition ${
                                form.monthlyBudget === band
                                  ? "border-[#023016] bg-[#023016] text-white"
                                  : "border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#b08831] hover:bg-white"
                              }`}
                            >
                              <span>{band}</span>
                              <ArrowRight className="h-4 w-4 text-[#b08831]" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          Do you have a vehicle to trade in?
                        </h3>
                        <p className="mt-1 text-sm text-[#6b7d72]">
                          Trading in reduces your Ontario HST payable on your next vehicle.
                        </p>
                        <div className="mt-5 grid grid-cols-2 gap-3">
                          {[
                            { val: true, label: "Yes, I have a trade-in" },
                            { val: false, label: "No trade-in" },
                          ].map((opt) => (
                            <button
                              key={String(opt.val)}
                              type="button"
                              onClick={() => update("hasTradeIn", opt.val)}
                              className={`rounded-2xl border p-5 text-sm font-bold transition ${
                                form.hasTradeIn === opt.val
                                  ? "border-[#023016] bg-[#023016] text-white"
                                  : "border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#b08831]"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                        {form.hasTradeIn ? (
                          <div className="mt-5">
                            <label className="block text-xs font-bold text-[#023016] uppercase">
                              Trade-In Year, Make, Model &amp; Approx. KM
                            </label>
                            <input
                              type="text"
                              value={form.tradeInDetails}
                              onChange={(e) =>
                                update("tradeInDetails", e.target.value)
                              }
                              placeholder="e.g. 2019 Honda CR-V Touring — 88,000 km"
                              className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                            />
                          </div>
                        ) : null}
                      </div>
                    )}

                    {step === 4 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          How would you describe your credit profile?
                        </h3>
                        <p className="mt-1 text-sm text-[#6b7d72]">
                          Honest answers help us route you to the fastest approval with lowest APR.
                        </p>
                        <div className="mt-5 space-y-2.5">
                          {CREDIT_BANDS.map((band) => (
                            <button
                              key={band.label}
                              type="button"
                              onClick={() => {
                                update("creditScoreBand", band.label);
                                setStep(5);
                              }}
                              className={`flex w-full items-center justify-between rounded-2xl border px-5 py-3.5 text-left transition ${
                                form.creditScoreBand === band.label
                                  ? "border-[#023016] bg-[#023016] text-white"
                                  : "border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#b08831] hover:bg-white"
                              }`}
                            >
                              <div>
                                <span className="block text-sm font-bold">
                                  {band.label}
                                </span>
                                <span
                                  className={`text-xs ${
                                    form.creditScoreBand === band.label
                                      ? "text-[#e2c069]"
                                      : "text-[#6b7d72]"
                                  }`}
                                >
                                  {band.sub}
                                </span>
                              </div>
                              <ArrowRight className="h-4 w-4 text-[#b08831]" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 5 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          What is your current employment status?
                        </h3>
                        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {EMPLOYMENT_STATUSES.map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                update("employmentStatus", st);
                                setStep(6);
                              }}
                              className={`rounded-2xl border p-4 text-left text-sm font-bold transition ${
                                form.employmentStatus === st
                                  ? "border-[#023016] bg-[#023016] text-white"
                                  : "border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#b08831] hover:bg-white"
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 6 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          Monthly income &amp; employer details
                        </h3>
                        <p className="mt-1 text-sm text-[#6b7d72]">
                          Approximate gross monthly income before tax (CAD).
                        </p>
                        <div className="mt-5 space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-[#023016] uppercase">
                              Gross Monthly Income (CAD) *
                            </label>
                            <input
                              type="number"
                              min={500}
                              value={form.monthlyIncome}
                              onChange={(e) =>
                                update("monthlyIncome", e.target.value)
                              }
                              className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm font-bold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                            />
                          </div>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs font-bold text-[#023016] uppercase">
                                Employer / Company Name
                              </label>
                              <input
                                type="text"
                                value={form.employerName}
                                onChange={(e) =>
                                  update("employerName", e.target.value)
                                }
                                placeholder="Company name"
                                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#023016] uppercase">
                                Time at Job
                              </label>
                              <select
                                value={form.employmentDuration}
                                onChange={(e) =>
                                  update("employmentDuration", e.target.value)
                                }
                                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                              >
                                <option>Less than 6 months</option>
                                <option>6 – 12 months</option>
                                <option>1 – 2 years</option>
                                <option>2+ years</option>
                                <option>5+ years</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 7 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          Your current living situation
                        </h3>
                        <div className="mt-5 grid grid-cols-2 gap-3">
                          {RESIDENCE_TYPES.map((rt) => (
                            <button
                              key={rt}
                              type="button"
                              onClick={() => update("residenceType", rt)}
                              className={`rounded-2xl border p-4 text-sm font-bold transition ${
                                form.residenceType === rt
                                  ? "border-[#023016] bg-[#023016] text-white"
                                  : "border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#b08831]"
                              }`}
                            >
                              {rt}
                            </button>
                          ))}
                        </div>
                        <div className="mt-5">
                          <label className="block text-xs font-bold text-[#023016] uppercase">
                            Monthly Rent or Mortgage (CAD)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={form.monthlyHousingPayment}
                            onChange={(e) =>
                              update("monthlyHousingPayment", e.target.value)
                            }
                            className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm font-bold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                          />
                        </div>
                      </div>
                    )}

                    {step === 8 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          Where in Ontario do you reside?
                        </h3>
                        <div className="mt-5 space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-[#023016] uppercase">
                              City *
                            </label>
                            <input
                              type="text"
                              value={form.city}
                              onChange={(e) => update("city", e.target.value)}
                              placeholder="Mississauga"
                              className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-[#023016] uppercase">
                                Province
                              </label>
                              <input
                                type="text"
                                value={form.province}
                                onChange={(e) =>
                                  update("province", e.target.value)
                                }
                                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#023016] uppercase">
                                Postal Code
                              </label>
                              <input
                                type="text"
                                value={form.postalCode}
                                onChange={(e) =>
                                  update(
                                    "postalCode",
                                    e.target.value.toUpperCase()
                                  )
                                }
                                placeholder="L5C 2R9"
                                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 9 && (
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-[#023016]">
                          Final Step — Where should we send your pre-approval?
                        </h3>
                        <div className="mt-5 space-y-4">
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs font-bold text-[#023016] uppercase">
                                First Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={form.firstName}
                                onChange={(e) =>
                                  update("firstName", e.target.value)
                                }
                                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] focus:border-[#b08831] focus:bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#023016] uppercase">
                                Last Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={form.lastName}
                                onChange={(e) =>
                                  update("lastName", e.target.value)
                                }
                                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] focus:border-[#b08831] focus:bg-white"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs font-bold text-[#023016] uppercase">
                                Email Address *
                              </label>
                              <input
                                type="email"
                                required
                                value={form.email}
                                onChange={(e) =>
                                  update("email", e.target.value)
                                }
                                placeholder="you@example.com"
                                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] focus:border-[#b08831] focus:bg-white"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#023016] uppercase">
                                Phone Number *
                              </label>
                              <input
                                type="tel"
                                required
                                value={form.phone}
                                onChange={(e) =>
                                  update("phone", e.target.value)
                                }
                                placeholder="(905) 555-0192"
                                className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] focus:border-[#b08831] focus:bg-white"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#023016] uppercase">
                              Specific Vehicle (Optional)
                            </label>
                            <input
                              type="text"
                              value={form.desiredVehicle}
                              onChange={(e) =>
                                update("desiredVehicle", e.target.value)
                              }
                              placeholder="e.g. 2024 Mercedes-Benz GLC 300"
                              className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] focus:border-[#b08831] focus:bg-white"
                            />
                          </div>

                          <label className="flex items-start gap-3 rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] p-3.5 text-xs text-[#43574b]">
                            <input
                              type="checkbox"
                              checked={form.consentCreditCheck}
                              onChange={(e) =>
                                update("consentCreditCheck", e.target.checked)
                              }
                              className="mt-0.5 h-4 w-4 accent-[#023016]"
                            />
                            <span>
                              I authorize Prince Motors and its Canadian lending partners to review my pre-approval eligibility and contact me with tailored rate options.
                            </span>
                          </label>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {error ? (
                  <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                    {error}
                  </p>
                ) : null}

                {/* Step Navigation Controls */}
                <div className="mt-8 flex items-center justify-between border-t border-[#eff3f0] pt-5">
                  <button
                    type="button"
                    disabled={step === 1}
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e8e3] px-5 py-2.5 text-sm font-bold text-[#023016] transition hover:border-[#023016] disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>

                  {step < TOTAL_STEPS ? (
                    <button
                      type="button"
                      disabled={!canProceed()}
                      onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#023016] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#064b24] disabled:opacity-40"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4 text-[#e2c069]" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting || !canProceed()}
                      className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(176,136,49,0.38)] disabled:opacity-50"
                    >
                      <Sparkles className="h-4 w-4" />
                      {submitting ? "Submitting..." : "Submit Pre-Approval"}
                    </button>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-center gap-5 text-[11.5px] text-[#6b7d72]">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5 text-[#b08831]" />
                    256-Bit Encrypted
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#b08831]" />
                    No Obligation to Buy
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* RIGHT: Synchronized Ontario Payment Calculator */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <PaymentCalculator
              initialPrice={prefilledPrice}
              vehicleTitle={prefilledVehicle || undefined}
              compact
              showPreApproveCta={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
