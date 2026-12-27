"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Calendar,
  Car,
  ChevronDown,
  Clock,
  KeyRound,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import {
  DEALERSHIP,
  buildWhatsAppUrl,
  formatCurrency,
} from "@/lib/dealership";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

const TIME_SLOTS = [
  "10:30 AM",
  "11:30 AM",
  "1:00 PM",
  "2:30 PM",
  "4:00 PM",
  "5:30 PM",
  "6:30 PM",
];

const FAQS = [
  {
    q: "What should I bring to my Prince Motors test drive?",
    a: "Please bring a valid Ontario driver's licence (G or G2). We take care of dealer plates, insurance coverage during the drive, and have your chosen vehicle detailed and parked right out front.",
  },
  {
    q: "Can I test drive more than one vehicle during my visit?",
    a: "Absolutely. Many GTA clients compare two or three vehicles back-to-back. Simply mention any additional vehicles in your WhatsApp message so our showroom concierge prepares them ahead of time.",
  },
  {
    q: "Is there any obligation to buy after a test drive?",
    a: "Never. At Prince Motors we believe the right vehicle speaks for itself — zero pressure, honest answers, and relaxed guidance.",
  },
];

export function TestDriveClient({ vehicles }: { vehicles: Vehicle[] }) {
  const searchParams = useSearchParams();
  const settings = useSiteSettings();
  const prefilledVehicle = searchParams.get("vehicle") || "";

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [selectedTitle, setSelectedTitle] = useState(
    prefilledVehicle ||
      (vehicles[0]
        ? `${vehicles[0].year} ${vehicles[0].make} ${vehicles[0].model}`
        : "")
  );
  const [preferredDate, setPreferredDate] = useState(tomorrow);
  const [preferredTime, setPreferredTime] = useState("2:30 PM");
  const [notes, setNotes] = useState("");
  const [openFaq, setOpenFaq] = useState<number>(0);

  const matchedVehicle = useMemo(
    () =>
      vehicles.find(
        (v) => `${v.year} ${v.make} ${v.model}` === selectedTitle
      ),
    [vehicles, selectedTitle]
  );

  const whatsAppHref = useMemo(() => {
    const vehicleDetail = matchedVehicle
      ? `${selectedTitle} (Stock #${matchedVehicle.stockNumber}, ${formatCurrency(matchedVehicle.price)})`
      : selectedTitle || "a vehicle from your showroom";

    const lines = [
      "Hi Prince Motors, I'd like to book a test drive:",
      "",
      `Vehicle: ${vehicleDetail}`,
      `Preferred Date: ${preferredDate}`,
      `Preferred Time: ${preferredTime}`,
    ];
    if (notes.trim()) {
      lines.push(`Notes: ${notes.trim()}`);
    }
    lines.push("", "Please confirm if this time works.");
    return buildWhatsAppUrl(lines.join("\n"));
  }, [matchedVehicle, selectedTitle, preferredDate, preferredTime, notes]);

  const phoneHref = `tel:${settings.phone.replace(/[^0-9+]/g, "")}`;

  return (
    <div className="bg-white">
      {/* Emerald Hero Banner */}
      <section className="pm-emerald-gradient border-b border-[#b08831]/40 py-12 text-white sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
            <MessageCircle className="h-3.5 w-3.5" />
            Instant WhatsApp Test Drive Booking
          </span>
          <h1 className="mt-3 font-serif text-[34px] font-bold sm:text-5xl">
            Book a Test Drive on WhatsApp
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] text-white/82 sm:text-[16px]">
            Pick your vehicle and preferred arrival window, then tap once to message us directly on WhatsApp — we will have it detailed, warmed up, and waiting at our Mississauga showroom.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        {/* 3-Step Process Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: Car,
              title: "Pick a Vehicle",
              body: "Choose any American Muscle, Ford F-Series, or luxury vehicle from our showroom inventory.",
            },
            {
              step: "02",
              icon: Calendar,
              title: "Message on WhatsApp",
              body: "Select your ideal day and time, then tap once to confirm directly with our team on WhatsApp.",
            },
            {
              step: "03",
              icon: KeyRound,
              title: "Come Drive It",
              body: "Arrive to a reserved front-row showcase with keys ready and zero pressure.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.step}
                className="rounded-3xl border border-[#e1e8e3] bg-[#f7f9f7] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl font-bold text-[#b08831]">
                    {card.step}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#023016] text-[#e2c069]">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#023016]">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#43574b]">
                  {card.body}
                </p>
              </div>
            );
          })}
        </div>

        {/* WhatsApp Booking Selector + FAQ Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#e1e8e3] bg-white p-5 shadow-[0_18px_48px_rgba(2,48,22,0.06)] sm:p-8">
              <div className="space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
                    <MessageCircle className="h-3.5 w-3.5" />
                    Direct WhatsApp Concierge
                  </span>
                  <h2 className="mt-1 font-serif text-3xl font-bold text-[#023016]">
                    Prepare Your Test Drive Message
                  </h2>
                  <p className="mt-1 text-sm text-[#6b7d72]">
                    Open Monday–Saturday at {settings.addressLine1}. No online forms — confirm directly in WhatsApp.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Select Vehicle
                  </label>
                  <select
                    value={selectedTitle}
                    onChange={(e) => setSelectedTitle(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm font-semibold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  >
                    {vehicles.map((v) => {
                      const label = `${v.year} ${v.make} ${v.model}`;
                      return (
                        <option key={v.id} value={label}>
                          {label} — {formatCurrency(v.price)} ({v.stockNumber})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm font-semibold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Preferred Time
                    </label>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setPreferredTime(slot)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                            preferredTime === slot
                              ? "border-[#023016] bg-[#023016] text-white"
                              : "border-[#e1e8e3] bg-[#f7f9f7] text-[#023016] hover:border-[#b08831]"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Optional Note or Second Vehicle to Compare
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any questions or another vehicle you'd like parked alongside..."
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  />
                </div>

                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(176,136,49,0.34)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Book Test Drive on WhatsApp ({DEALERSHIP.whatsappDisplay})
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href={phoneHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-6 py-3.5 text-sm font-bold text-[#023016] transition hover:border-[#023016]"
                >
                  <Phone className="h-4 w-4 text-[#b08831]" />
                  Or Call Showroom: {settings.phone}
                </a>
              </div>
            </div>
          </div>

          {/* Right: FAQ Accordion + Showroom Hours Card */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#e1e8e3] bg-[#f7f9f7] p-6 sm:p-7">
              <h3 className="font-serif text-2xl font-bold text-[#023016]">
                Test Drive Questions
              </h3>
              <div className="mt-4 divide-y divide-[#e1e8e3]">
                {FAQS.map((item, idx) => (
                  <div key={item.q} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 text-left text-sm font-bold text-[#023016]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#b08831] transition-transform ${
                          openFaq === idx ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openFaq === idx ? (
                      <p className="mt-2.5 text-xs leading-relaxed text-[#43574b]">
                        {item.a}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <div className="pm-emerald-gradient rounded-3xl p-6 text-white">
              <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#e2c069] uppercase">
                <Clock className="h-4 w-4" />
                Walk-Ins Always Welcome
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-white/85">
                Prefer to drop by today? Visit us at {settings.addressLine1}, {settings.city}, {settings.province} or message us on{" "}
                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#e2c069] underline"
                >
                  WhatsApp ({DEALERSHIP.whatsappDisplay})
                </a>{" "}
                30 minutes ahead so we can pull your vehicle inside our dry showroom bay.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
