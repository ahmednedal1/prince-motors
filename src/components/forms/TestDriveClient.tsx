"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  KeyRound,
  Send,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import { DEALERSHIP, formatCurrency } from "@/lib/dealership";
import { useGarage } from "@/components/providers/GarageProvider";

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
    a: "Absolutely. Many GTA clients compare two or three SUVs or sedans back-to-back. Simply mention any additional vehicles in the comments box so our showroom concierge prepares them ahead of time.",
  },
  {
    q: "Is there any obligation to buy after a test drive?",
    a: "Never. At Prince Motors we believe the right vehicle speaks for itself — zero pressure, honest answers, and relaxed guidance.",
  },
];

export function TestDriveClient({ vehicles }: { vehicles: Vehicle[] }) {
  const searchParams = useSearchParams();
  const prefilledVehicle = searchParams.get("vehicle") || "";
  const prefilledVin = searchParams.get("vin") || "";
  const { pushToast } = useGarage();

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [selectedTitle, setSelectedTitle] = useState(
    prefilledVehicle ||
      (vehicles[0]
        ? `${vehicles[0].year} ${vehicles[0].make} ${vehicles[0].model}`
        : "")
  );
  const [preferredDate, setPreferredDate] = useState(tomorrow);
  const [preferredTime, setPreferredTime] = useState("2:30 PM");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [comments, setComments] = useState("");
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const matched = vehicles.find(
      (v) => `${v.year} ${v.make} ${v.model}` === selectedTitle
    );

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "test_drive",
          payload: {
            vehicleId: matched?.id ?? null,
            vehicleTitle: selectedTitle,
            vehicleVin: matched?.vin ?? (prefilledVin || null),
            fullName,
            email,
            phone,
            preferredDate,
            preferredTime,
            comments,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to book test drive.");
      }
      setSubmittedRef(data.referenceId);
      pushToast("Test Drive Reserved", `Ref ${data.referenceId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Emerald Hero Banner */}
      <section className="pm-emerald-gradient border-b border-[#b08831]/40 py-14 text-white">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
            Private Showroom Appointment
          </span>
          <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">
            Book a Test Drive in Mississauga
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] text-white/82">
            Reserve your preferred vehicle and arrival window — we will have it sanitized, warmed up, and waiting at our Burnhamthorpe showroom.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        {/* 3-Step Process Cards (Exact AutoCity Pattern, Luxury Restyle) */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: Car,
              title: "Pick a Vehicle",
              body: "Choose any luxury or everyday vehicle from our Mississauga showroom inventory.",
            },
            {
              step: "02",
              icon: Calendar,
              title: "Send Your Request",
              body: "Select your ideal day and time slot — takes less than 30 seconds online.",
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

        {/* Form + FAQ Grid */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#e1e8e3] bg-white p-6 shadow-[0_18px_48px_rgba(2,48,22,0.06)] sm:p-8">
              {submittedRef ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-[#023016]" />
                  <h3 className="mt-4 font-serif text-3xl font-bold text-[#023016]">
                    Test Drive Confirmed!
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#43574b]">
                    Reference <strong className="text-[#b08831]">{submittedRef}</strong>. We look forward to welcoming you on{" "}
                    <strong>{preferredDate}</strong> at{" "}
                    <strong>{preferredTime}</strong> for the{" "}
                    <strong>{selectedTitle}</strong>.
                  </p>
                  <Link
                    href="/vehicles"
                    className="mt-6 inline-block rounded-full bg-[#023016] px-7 py-3 text-sm font-bold text-white"
                  >
                    Continue Exploring Inventory
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h2 className="font-serif text-3xl font-bold text-[#023016]">
                      Reserve Your Appointment
                    </h2>
                    <p className="mt-1 text-sm text-[#6b7d72]">
                      Open Monday–Saturday at {DEALERSHIP.addressLine1}.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Select Vehicle *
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
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm font-semibold text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        Preferred Time *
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

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(905) 555-0192"
                        className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Additional Notes or Second Vehicle to Compare
                    </label>
                    <textarea
                      rows={3}
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      placeholder="Any questions or another vehicle you'd like parked alongside..."
                      className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                    />
                  </div>

                  {error ? (
                    <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                      {error}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(176,136,49,0.34)] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting
                      ? "Booking Your Test Drive..."
                      : "Confirm Test Drive Reservation"}
                  </button>
                </form>
              )}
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
                Prefer to drop by today? Visit us at {DEALERSHIP.fullAddress} or call{" "}
                <a href={DEALERSHIP.phoneHref} className="font-bold text-[#e2c069] underline">
                  {DEALERSHIP.phone}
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
