"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import { DEALERSHIP } from "@/lib/dealership";
import { useGarage } from "@/components/providers/GarageProvider";

export function ContactClient() {
  const { pushToast } = useGarage();
  const todayIndex = new Date().getDay();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Vehicle Availability & Pricing");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          payload: { fullName, email, phone, subject, message },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to send message.");
      }
      setSubmittedRef(data.referenceId);
      pushToast("Message Sent to Prince Motors", `Ref ${data.referenceId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Emerald Hero Banner (AutoCity parity) */}
      <section className="pm-emerald-gradient border-b border-[#b08831]/40 py-14 text-white">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
            Concierge Desk • Mississauga
          </span>
          <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">
            Contact Prince Motors
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] text-white/82">
            Have a question about a vehicle, trade-in, or financing option? Call, message, or stop by our Mississauga showroom six days a week.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={DEALERSHIP.phoneHref}
              className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-white"
            >
              <Phone className="h-4 w-4" />
              Call {DEALERSHIP.phone}
            </a>
            <a
              href={DEALERSHIP.mapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:border-[#e2c069]"
            >
              <MapPin className="h-4 w-4 text-[#e2c069]" />
              Get Directions
            </a>
            <Link
              href="/financing"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#023016] hover:bg-[#fbf6e9]"
            >
              <Sparkles className="h-4 w-4 text-[#b08831]" />
              Get Pre-Approved
            </Link>
          </div>
        </div>
      </section>

      {/* GTA Pills Strip */}
      <div className="border-b border-[#e1e8e3] bg-[#f7f9f7]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-2 px-4 py-4 sm:px-6 lg:px-8">
          <span className="mr-1 text-xs font-bold text-[#6b7d72]">
            Serving GTA Drivers:
          </span>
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

      {/* Main 2-Column Body */}
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Address, Direct Desk & Live Hours of Operation */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#e1e8e3] bg-[#f7f9f7] p-7">
              <h2 className="font-serif text-2xl font-bold text-[#023016]">
                Showroom &amp; Direct Line
              </h2>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#b08831]" />
                  <div>
                    <p className="font-bold text-[#023016]">Address</p>
                    <p className="text-[#43574b]">{DEALERSHIP.fullAddress}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#b08831]" />
                  <div>
                    <p className="font-bold text-[#023016]">Sales &amp; Finance</p>
                    <a
                      href={DEALERSHIP.phoneHref}
                      className="text-base font-extrabold text-[#023016] hover:text-[#b08831]"
                    >
                      {DEALERSHIP.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#b08831]" />
                  <div>
                    <p className="font-bold text-[#023016]">Email</p>
                    <a
                      href={DEALERSHIP.emailHref}
                      className="text-[#43574b] hover:text-[#023016]"
                    >
                      {DEALERSHIP.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#e1e8e3] bg-white p-7 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#023016]">
                  <Clock className="h-5 w-5 text-[#b08831]" />
                  Hours of Operation
                </h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f1ec] px-3 py-1 text-[11px] font-bold text-[#023016]">
                  <span className="h-2 w-2 rounded-full bg-[#064b24]" />
                  {todayIndex === 0 ? "Closed Today" : "Open 6 Days"}
                </span>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm">
                {DEALERSHIP.hours.map((h) => {
                  const isToday = h.dayIndex === todayIndex;
                  return (
                    <li
                      key={h.day}
                      className={`flex items-center justify-between border-b border-dashed border-[#e1e8e3] pb-2 last:border-b-0 ${
                        isToday ? "font-bold text-[#023016]" : "text-[#43574b]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        {isToday ? (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#064b24] ring-4 ring-[#e9f1ec]" />
                        ) : null}
                        {h.day}
                      </span>
                      <span>
                        {h.closed ? "Closed" : `${h.open} – ${h.close}`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right: Email Us Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#e1e8e3] bg-white p-7 shadow-[0_18px_48px_rgba(2,48,22,0.06)] sm:p-9">
              <span className="text-[11px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
                Direct Message
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#023016]">
                Email Us
              </h2>
              <p className="mt-1.5 text-sm text-[#6b7d72]">
                Our concierge desk typically replies within 15 minutes during business hours.
              </p>

              {submittedRef ? (
                <div className="mt-8 rounded-2xl border border-[#b08831]/40 bg-[#f7f9f7] p-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#023016]" />
                  <h3 className="mt-3 font-serif text-2xl font-bold text-[#023016]">
                    Message Delivered!
                  </h3>
                  <p className="mt-2 text-sm text-[#43574b]">
                    Reference <strong className="text-[#b08831]">{submittedRef}</strong>. Thank you for contacting Prince Motors — a specialist will follow up shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setMessage("");
                    }}
                    className="mt-5 rounded-full bg-[#023016] px-6 py-2.5 text-xs font-bold text-white"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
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

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                        Topic
                      </label>
                      <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm font-medium text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                      >
                        <option>Vehicle Availability &amp; Pricing</option>
                        <option>Auto Financing &amp; Pre-Approval</option>
                        <option>Trade-In / Sell My Car</option>
                        <option>Book a Test Drive</option>
                        <option>General Concierge Question</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can our Mississauga showroom team assist you today?"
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
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#023016] px-6 py-4 text-sm font-bold text-white shadow-md transition hover:bg-[#064b24] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4 text-[#e2c069]" />
                    {submitting ? "Sending..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Clean Z-Index Isolated Map */}
        <div className="relative isolate z-0 mt-12 overflow-hidden rounded-3xl border border-[#e1e8e3] shadow-sm">
          <iframe
            title="Prince Motors Location Map"
            src={DEALERSHIP.mapsEmbedUrl}
            className="h-[380px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
