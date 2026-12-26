import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  Car,
  CreditCard,
  Handshake,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DEALERSHIP } from "@/lib/dealership";

export const metadata: Metadata = {
  title: "About Prince Motors | Mississauga's Customer-First Showroom",
  description:
    "Discover the Prince Motors story — over 30 years of combined GTA automotive finance experience, transparent pricing, and 150-point certified luxury & everyday vehicles.",
};

export default function AboutUsPage() {
  return (
    <div className="bg-white">
      {/* Emerald Hero Banner */}
      <section className="pm-emerald-gradient border-b border-[#b08831]/40 py-16 text-white">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
            Our Heritage &amp; Philosophy
          </span>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl">
            About Prince Motors — Mississauga&apos;s Boutique Automotive Showroom
          </h1>
          <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-white/82">
            Built on honesty, curated quality, and over 30 years of combined GTA finance expertise — where every guest receives royal hospitality.
          </p>
        </div>
      </section>

      {/* 2-Column "We Always Put the Customer First" Story (AutoCity Parity + Luxury Polish) */}
      <section className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-6">
          <span className="text-[11.5px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
            Customer First Always
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold leading-tight text-[#023016] sm:text-4xl">
            We always put the customer first
          </h2>
          <p className="mt-4 text-[15.5px] leading-relaxed text-[#43574b]">
            Purchasing a pre-owned vehicle shouldn&apos;t feel exhausting, confusing, or rushed. At Prince Motors, we founded our Mississauga showroom on a simple conviction: hand-pick clean-history vehicles we would proudly put our own families in, price them transparently against the GTA market, and stand behind every single delivery.
          </p>
          <p className="mt-3 text-[15.5px] leading-relaxed text-[#43574b]">
            From flagship Mercedes-Benz, Porsche, and BMW SUVs to dependable everyday commuters under $20,000, every car goes through a thorough 150-point inspection and includes a full Ontario CARFAX report.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/vehicles"
              className="inline-flex items-center gap-2 rounded-full bg-[#023016] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#064b24]"
            >
              Explore Our Showroom
              <ArrowRight className="h-4 w-4 text-[#e2c069]" />
            </Link>
            <Link
              href="/financing"
              className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold text-white"
            >
              <Sparkles className="h-4 w-4" />
              Get Pre-Approved
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative">
            <div className="absolute -bottom-3 -left-3 h-full w-full rounded-3xl border-2 border-[#b08831]/40" />
            <div className="relative overflow-hidden rounded-3xl border border-[#e1e8e3] shadow-[0_22px_55px_rgba(2,48,22,0.14)]">
              <img
                src="/images/showroom/concierge-lounge.jpg"
                alt="Prince Motors Showroom Interior"
                className="aspect-[16/11] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Solid-Emerald Stat Cards (Exact AutoCity Stat Cadence: 2 min / 6 days / All / 16+) */}
      <section className="bg-[#f7f9f7] py-16">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {[
              { value: "2 min", label: "Online Pre-Approval Application" },
              { value: "6 days", label: "Open Every Week in Mississauga" },
              { value: "All", label: "Credit Profiles Respectfully Served" },
              { value: "16+", label: "GTA Communities We Deliver To" },
            ].map((s) => (
              <div
                key={s.label}
                className="pm-emerald-gradient rounded-3xl border border-[#b08831]/45 p-7 text-center text-white shadow-md"
              >
                <div className="font-serif text-4xl font-bold text-[#e2c069] sm:text-5xl">
                  {s.value}
                </div>
                <p className="mt-2 text-xs font-semibold tracking-wide text-white/85 uppercase">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Card "What We Can Do For You" Grid */}
      <section className="mx-auto max-w-[1320px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-[11.5px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
            Full-Service Concierge
          </span>
          <h2 className="mt-1.5 font-serif text-3xl font-bold text-[#023016] sm:text-4xl">
            What we can do for you
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Car,
              title: "Curated Pre-Owned Sales",
              body: "Hand-selected luxury SUVs, sedans, coupes, trucks, and EVs verified with Ontario CARFAX reports.",
              href: "/vehicles",
              cta: "Shop Inventory",
            },
            {
              icon: CreditCard,
              title: "Tailored Auto Financing",
              body: "Direct access to 18+ Canadian banks & specialty lenders — prime rates and bad-credit rebuilding.",
              href: "/financing",
              cta: "Apply Online",
            },
            {
              icon: Handshake,
              title: "Top-Dollar Trade-Ins & Buys",
              body: "Sell your car outright or apply its full value toward your next upgrade to save on Ontario HST.",
              href: "/sell-your-car",
              cta: "Value My Car",
            },
            {
              icon: ShieldCheck,
              title: "Protection & Extended Care",
              body: "Comprehensive mechanical warranties, gap coverage, and concierge MTO registration.",
              href: "/contact",
              cta: "Ask a Specialist",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-3xl border border-[#e1e8e3] bg-white p-6 transition hover:-translate-y-1 hover:border-[#b08831]/65 hover:shadow-[0_18px_42px_rgba(2,48,22,0.08)]"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7f9f7] text-[#023016] ring-1 ring-[#e1e8e3]">
                    <Icon className="h-5 w-5 text-[#b08831]" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#023016]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#43574b]">
                    {item.body}
                  </p>
                </div>
                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#023016] hover:text-[#b08831]"
                >
                  {item.cta}
                  <ArrowRight className="h-3.5 w-3.5 text-[#b08831]" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Promise Callout Bar */}
        <div className="mt-14 rounded-3xl border border-[#b08831]/40 bg-[#fbf6e9] p-8 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <Award className="mt-1 h-8 w-8 shrink-0 text-[#b08831]" />
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#023016]">
                  The Prince Motors Promise
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-[#43574b]">
                  Transparent vehicle history, honest answers, zero hidden surprises, and a relaxing gallery experience — every visit, every client.
                </p>
              </div>
            </div>
            <Link
              href="/test-drive"
              className="shrink-0 rounded-full bg-[#023016] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#064b24]"
            >
              Visit Our Showroom
            </Link>
          </div>
        </div>

        {/* Visit Prince Motors in Mississauga Card + GTA Cities */}
        <div className="mt-12 rounded-3xl border border-[#e1e8e3] bg-[#f7f9f7] p-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#023016]">
                Visit Prince Motors in Mississauga
              </h3>
              <p className="mt-1.5 flex items-center gap-2 text-sm text-[#43574b]">
                <MapPin className="h-4 w-4 text-[#b08831]" />
                {DEALERSHIP.fullAddress} • {DEALERSHIP.phone}
              </p>
            </div>
            <a
              href={DEALERSHIP.mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[#023016] bg-white px-6 py-2.5 text-sm font-bold text-[#023016] hover:bg-[#023016] hover:text-white"
            >
              Get Directions →
            </a>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {DEALERSHIP.gtaCitiesPrimary.map((c) => (
              <Link
                key={c.slug}
                href={`/areas/${c.slug}`}
                className="rounded-full border border-[#e1e8e3] bg-white px-3.5 py-1 text-xs font-semibold text-[#023016] hover:border-[#b08831]"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
