"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  MapPin,
  Menu,
  Phone,
  Scale,
  Sparkles,
  X,
} from "lucide-react";
import { DEALERSHIP } from "@/lib/dealership";
import { useGarage } from "@/components/providers/GarageProvider";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

const NAV_LINKS = [
  { href: "/vehicles", label: "Inventory", highlight: false },
  { href: "/maintenance", label: "Maintenance", highlight: false },
  { href: "/financing", label: "Get Pre-Approved", highlight: true },
  { href: "/sell-your-car", label: "Sell Your Car", highlight: false },
  { href: "/about-us", label: "About Us", highlight: false },
  { href: "/contact", label: "Contact", highlight: false },
] as const;

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { savedIds, compareVehicles, setCompareModalOpen } = useGarage();
  const settings = useSiteSettings();
  const phoneHref = `tel:${settings.phone.replace(/[^0-9+]/g, "")}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 w-full pt-[env(safe-area-inset-top,0px)] transition-all duration-300 ${
        scrolled
          ? "border-b border-[#e1e8e3] bg-white/95 shadow-[0_8px_30px_rgba(2,48,22,0.06)] backdrop-blur-xl"
          : "border-b border-[#e1e8e3]/80 bg-white"
      }`}
    >
      {/* Ultra-thin 2px Burnished Gold top accent bar */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#023016] via-[#b08831] to-[#023016]" />

      <div className="mx-auto flex h-[64px] max-w-[1320px] items-center justify-between gap-2 px-3.5 sm:h-[74px] sm:gap-3 sm:px-6 lg:px-8">
        {/* Left: Prince Motors Crest + Wordmark */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2 focus:outline-none sm:gap-2.5"
          aria-label="Prince Motors Home"
        >
          <img
            src="/images/prince-motors-crest.png"
            alt="Prince Motors Crown Emblem"
            className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-11"
          />
          <div className="flex flex-col leading-none">
            <span className="font-serif text-[18px] font-bold tracking-[0.12em] text-[#023016] sm:text-[22px] sm:tracking-[0.14em]">
              PRINCE
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-[8.5px] font-semibold tracking-[0.28em] text-[#023016]/85 sm:gap-1.5 sm:text-[9.5px] sm:tracking-[0.34em]">
              <span className="h-[1px] w-2.5 bg-[#b08831] sm:w-3" />
              MOTORS
              <span className="h-[1px] w-2.5 bg-[#b08831] sm:w-3" />
            </span>
          </div>
        </Link>

        {/* Center: Flat Desktop Navigation (matching AutoCity clarity + luxury polish) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-7"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href);

            if (item.highlight) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="pm-gold-shimmer inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-bold tracking-wide text-white shadow-[0_8px_20px_rgba(176,136,49,0.34)] transition-transform hover:-translate-y-0.5 xl:px-5 xl:py-2.5 xl:text-[14px]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative whitespace-nowrap py-1 text-[13.5px] font-semibold transition-colors xl:text-[14.5px] ${
                  isActive
                    ? "text-[#023016]"
                    : "text-[#023016]/80 hover:text-[#023016]"
                }`}
              >
                {item.label}
                {isActive ? (
                  <motion.span
                    layoutId="pm-nav-underline"
                    className="absolute -bottom-1 left-0 right-0 h-[2px] rounded-full bg-[#b08831]"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Right: Utility Actions + Call Us Pill */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 xl:gap-2.5">
          {compareVehicles.length > 0 ? (
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="hidden items-center gap-1.5 rounded-full border border-[#b08831]/40 bg-[#fbf6e9] px-3 py-2 text-xs font-bold text-[#023016] transition hover:border-[#b08831] sm:inline-flex"
              title="Compare selected vehicles"
            >
              <Scale className="h-3.5 w-3.5 text-[#b08831]" />
              <span>Compare ({compareVehicles.length})</span>
            </button>
          ) : null}

          <Link
            href="/vehicles?saved=1"
            aria-label={`Saved vehicles (${savedIds.length})`}
            title="Saved Garage"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#e1e8e3] bg-white text-[#023016] transition hover:border-[#b08831] hover:text-[#b08831] sm:h-10 sm:w-10"
          >
            <Heart
              className={`h-4 w-4 ${savedIds.length > 0 ? "fill-[#b08831] text-[#b08831]" : ""}`}
            />
            {savedIds.length > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#023016] px-1 text-[10px] font-bold text-white">
                {savedIds.length}
              </span>
            ) : null}
          </Link>

          <a
            href={settings.mapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Get directions to Prince Motors"
            title="Get directions"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e1e8e3] bg-white text-[#023016] transition hover:border-[#023016] hover:bg-[#f7f9f7] sm:h-10 sm:w-10"
          >
            <MapPin className="h-4 w-4 text-[#023016]" />
          </a>

          {/* Desktop Call Us Pill */}
          <a
            href={phoneHref}
            className="hidden items-center gap-2 rounded-full bg-[#023016] px-5 py-2.5 text-[14px] font-bold text-white shadow-[0_6px_18px_rgba(2,48,22,0.2)] transition hover:-translate-y-0.5 hover:bg-[#064b24] sm:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 text-[#c9a043]" />
            <span>Call us</span>
          </a>

          {/* Mobile Phone Icon */}
          <a
            href={phoneHref}
            aria-label="Call Prince Motors"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#023016] text-white sm:hidden"
          >
            <Phone className="h-4 w-4 text-[#c9a043]" />
          </a>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e1e8e3] bg-white text-[#023016] transition hover:border-[#023016] sm:h-10 sm:w-10 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#e1e8e3] bg-white shadow-[0_20px_40px_rgba(2,48,22,0.12)] lg:hidden"
          >
            <nav className="flex flex-col px-5 py-5">
              {NAV_LINKS.map((item) =>
                item.highlight ? (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="pm-gold-shimmer my-2.5 flex items-center justify-center gap-2 rounded-full py-3.5 text-[16px] font-bold text-white shadow-[0_8px_20px_rgba(176,136,49,0.3)]"
                  >
                    <Sparkles className="h-4 w-4" />
                    {item.label}
                  </Link>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="border-b border-[#eff3f0] py-3.5 text-[16px] font-semibold text-[#023016] transition hover:text-[#b08831]"
                  >
                    {item.label}
                  </Link>
                )
              )}
              <Link
                href="/test-drive"
                className="border-b border-[#eff3f0] py-3.5 text-[16px] font-semibold text-[#023016] transition hover:text-[#b08831]"
              >
                Book a Test Drive
              </Link>
              <div className="mt-4 flex items-center justify-between text-xs text-[#43574b]">
                <span>{settings.phone}</span>
                <span>{settings.city}, {settings.province}</span>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
