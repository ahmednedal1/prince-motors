import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import { PaymentCalculator } from "@/components/shared/PaymentCalculator";

export const metadata: Metadata = {
  title: "Bad Credit Car Loans Mississauga & GTA",
  description:
    "Rebuilding credit, new to Canada, or self-employed? Prince Motors helps Mississauga & GTA drivers get approved quickly with respectful, transparent Ontario auto loans.",
};

export default function BadCreditCarLoansPage() {
  return (
    <div className="bg-white">
      <section className="pm-emerald-gradient border-b border-[#b08831]/40 py-16 text-white">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
            All Credit Situations Welcome
          </span>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl">
            Bad Credit Car Loans in Mississauga &amp; the GTA
          </h1>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-white/82">
            Past credit bumps shouldn&apos;t stop you from driving a safe, inspected vehicle. Our specialists work confidentially with 18+ Ontario lenders to rebuild your credit with every on-time payment.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/financing"
              className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-extrabold text-white shadow-lg"
            >
              <Sparkles className="h-4 w-4" />
              Start 2-Minute Pre-Approval
            </Link>
            <Link
              href="/vehicles?maxPrice=25000"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-4 text-sm font-bold text-white hover:border-[#e2c069]"
            >
              Browse Under $25k Vehicles
              <ArrowRight className="h-4 w-4 text-[#e2c069]" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-7">
          <h2 className="font-serif text-3xl font-bold text-[#023016]">
            Who we help get approved across Ontario
          </h2>
          <p className="text-[15.5px] leading-relaxed text-[#43574b]">
            Every credit journey is unique. We structure realistic weekly or bi-weekly plans that report directly to Equifax and TransUnion Canada so your credit score climbs while you drive.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              "Rebuilding Credit & Past Collections",
              "New to Canada / Work Permit Holders",
              "First-Time Auto Buyers (No Credit History)",
              "Self-Employed & Rideshare / Gig Income",
              "Consumer Proposal & Discharged Bankruptcy",
              "Zero-Down & Trade-In Equity Programs",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-4"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#023016] text-[#e2c069]">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-sm font-bold text-[#023016]">{item}</span>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-[#b08831]/40 bg-[#fbf6e9] p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#023016]">
              <ShieldCheck className="h-5 w-5 text-[#b08831]" />
              100% Confidential &amp; Judgement-Free Process
            </div>
            <p className="mt-2 text-sm text-[#43574b]">
              Your information is encrypted and reviewed solely by our Mississauga finance directors to present your strongest approval options — with zero obligation.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <PaymentCalculator initialPrice={19990} compact />
        </div>
      </div>
    </div>
  );
}
