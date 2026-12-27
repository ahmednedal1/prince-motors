"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Lock, MapPin, Phone, Mail, ShieldCheck } from "lucide-react";
import { DEALERSHIP } from "@/lib/dealership";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

export function Footer() {
  const settings = useSiteSettings();
  const phoneHref = `tel:${settings.phone.replace(/[^0-9+]/g, "")}`;
  const emailHref = `mailto:${settings.email}`;
  return (
    <footer className="border-t border-[#e1e8e3] bg-[#f7f9f7] text-[#0a1d12]">
      {/* Gold filigree accent line */}
      <div className="pm-gold-rule" />

      <div className="mx-auto max-w-[1320px] px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        {/* Top 5-Column SEO & Dealership Directory (100% AutoCity parity + Prince Motors polish) */}
        <div className="grid grid-cols-2 gap-8 pb-14 sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
              Browse by Type
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#43574b]">
              <li>
                <Link
                  href="/vehicles?bodyStyle=SUV+%2F+Crossover"
                  className="transition hover:text-[#023016]"
                >
                  Used SUVs &amp; Crossovers
                </Link>
              </li>
              <li>
                <Link
                  href="/vehicles?bodyStyle=Sedan"
                  className="transition hover:text-[#023016]"
                >
                  Used Luxury Sedans
                </Link>
              </li>
              <li>
                <Link
                  href="/vehicles?bodyStyle=Coupe"
                  className="transition hover:text-[#023016]"
                >
                  Used Coupes
                </Link>
              </li>
              <li>
                <Link
                  href="/vehicles?bodyStyle=Truck"
                  className="transition hover:text-[#023016]"
                >
                  Used Trucks
                </Link>
              </li>
              <li>
                <Link
                  href="/vehicles?bodyStyle=Minivan+%2F+Van"
                  className="transition hover:text-[#023016]"
                >
                  Used Minivans &amp; Vans
                </Link>
              </li>
              <li>
                <Link
                  href="/vehicles"
                  className="font-semibold text-[#023016] transition hover:text-[#b08831]"
                >
                  All Vehicles in Stock
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
              Used Cars Near You
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#43574b]">
              {DEALERSHIP.gtaCitiesNearYou.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/areas/${city.slug}`}
                    className="transition hover:text-[#023016]"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
              Used Cars in the GTA
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#43574b]">
              {DEALERSHIP.gtaCitiesExtended.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/areas/${city.slug}`}
                    className="transition hover:text-[#023016]"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/areas/mississauga"
                  className="font-semibold text-[#023016] transition hover:text-[#b08831]"
                >
                  All Areas We Serve
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
              Financing &amp; Trade
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#43574b]">
              <li>
                <Link
                  href="/financing"
                  className="transition hover:text-[#023016]"
                >
                  Get Pre-Approved
                </Link>
              </li>
              <li>
                <Link
                  href="/sell-your-car"
                  className="transition hover:text-[#023016]"
                >
                  Sell or Trade Your Car
                </Link>
              </li>
              <li>
                <Link
                  href="/bad-credit-car-loans"
                  className="transition hover:text-[#023016]"
                >
                  Bad Credit Car Loans
                </Link>
              </li>
              <li>
                <Link
                  href="/financing#calculator"
                  className="transition hover:text-[#023016]"
                >
                  Payment Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/maintenance"
                  className="transition hover:text-[#023016]"
                >
                  Maintenance &amp; Pricing
                </Link>
              </li>
              <li>
                <Link
                  href="/test-drive"
                  className="transition hover:text-[#023016]"
                >
                  Book a Test Drive
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#b08831] uppercase">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#43574b]">
              <li>
                <Link
                  href="/about-us"
                  className="transition hover:text-[#023016]"
                >
                  About Prince Motors
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition hover:text-[#023016]"
                >
                  Contact &amp; Showroom
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="transition hover:text-[#023016]"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>

            <div className="mt-6 rounded-xl border border-[#e1e8e3] bg-white p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#023016]">
                <ShieldCheck className="h-4 w-4 text-[#b08831]" />
                <span>OMVIC &amp; UCDA Registered</span>
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#6b7d72]">
                Every vehicle includes a transparent Ontario history disclosure &amp; 150-point inspection.
              </p>
            </div>
          </div>
        </div>

        {/* Middle Brand, Hours, Visit & Social Row */}
        <div className="grid grid-cols-1 gap-10 border-t border-[#e1e8e3] py-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1.2fr_1fr_0.9fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/images/prince-motors-logo.png"
                alt="Prince Motors Logo"
                className="h-16 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-[#43574b]">
              Located in the heart of Mississauga, Prince Motors curates inspected luxury and everyday pre-owned vehicles with boutique hospitality and transparent financing.
            </p>
            <div className="mt-4 flex flex-col gap-1.5 text-[14px] font-medium text-[#023016]">
              <a
                href={phoneHref}
                className="inline-flex items-center gap-2 hover:text-[#b08831]"
              >
                <Phone className="h-3.5 w-3.5 text-[#b08831]" />
                {settings.phone}
              </a>
              <a
                href={emailHref}
                className="inline-flex items-center gap-2 hover:text-[#b08831]"
              >
                <Mail className="h-3.5 w-3.5 text-[#b08831]" />
                {settings.email}
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-[12px] font-bold tracking-[0.14em] text-[#023016] uppercase">
              Showroom Hours
            </h4>
            <div className="mt-3.5 space-y-2 text-[14px] text-[#43574b]">
              <div className="flex justify-between gap-4 border-b border-dashed border-[#e1e8e3] pb-1.5">
                <span>Mon – Thu</span>
                <span className="font-semibold text-[#023016]">
                  {settings.hours[0]?.closed
                    ? "Closed"
                    : `${settings.hours[0]?.open || "10:00 AM"} – ${settings.hours[0]?.close || "7:30 PM"}`}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-dashed border-[#e1e8e3] pb-1.5">
                <span>Fri – Sat</span>
                <span className="font-semibold text-[#023016]">
                  {settings.hours[4]?.closed
                    ? "Closed"
                    : `${settings.hours[4]?.open || "10:00 AM"} – ${settings.hours[4]?.close || "6:30 PM"}`}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Sunday</span>
                <span className="font-semibold text-[#6b7d72]">
                  {settings.hours[6]?.closed
                    ? "Closed"
                    : `${settings.hours[6]?.open} – ${settings.hours[6]?.close}`}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-[12px] font-bold tracking-[0.14em] text-[#023016] uppercase">
              Visit Our Showroom
            </h4>
            <p className="mt-3.5 text-[14px] leading-relaxed text-[#43574b]">
              {settings.addressLine1}
              <br />
              {settings.city}, {settings.province} {settings.postalCode}
            </p>
            <div className="mt-4 flex flex-col gap-2 text-[14px] font-semibold text-[#023016]">
              <a
                href={settings.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#b08831]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#b08831]" />
                Get Directions
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 hover:text-[#b08831]"
              >
                Send Us a Message
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-[12px] font-bold tracking-[0.14em] text-[#023016] uppercase">
              Connect
            </h4>
            <div className="mt-4 flex items-center gap-3">
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Prince Motors on Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e1e8e3] bg-white text-[#023016] shadow-xs transition hover:-translate-y-0.5 hover:border-[#b08831] hover:text-[#b08831]"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2z" />
                </svg>
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Prince Motors on Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e1e8e3] bg-white text-[#023016] shadow-xs transition hover:-translate-y-0.5 hover:border-[#b08831] hover:text-[#b08831]"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4a3.9 3.9 0 0 1-1.4-.9 3.9 3.9 0 0 1-.9-1.4c-.2-.4-.4-1.1-.4-2.2-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4 1.3-.1 1.6-.1 4.9-.1zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z" />
                </svg>
              </a>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#6b7d72]">
              Follow fresh showroom arrivals, bespoke trade-ins, and GTA delivery highlights.
            </p>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#e1e8e3] pt-6 text-[12.5px] text-[#6b7d72] sm:flex-row sm:items-center">
          <p className="leading-relaxed">
            © {new Date().getFullYear()} {settings.legalName} All rights reserved. Prices are in CAD + HST &amp; licensing.
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] sm:text-[12.5px]">
            <Link
              href="/privacy-policy"
              className="whitespace-nowrap hover:text-[#023016]"
            >
              Privacy Policy
            </Link>
            <span aria-hidden className="text-[#c8d4cc]">|</span>
            <span className="whitespace-nowrap">
              {settings.city}, {settings.province}
            </span>
            <span aria-hidden className="text-[#c8d4cc]">|</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-[#023016]/80 hover:text-[#b08831]"
            >
              <Lock className="h-3 w-3 text-[#b08831]" />
              Owner Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
