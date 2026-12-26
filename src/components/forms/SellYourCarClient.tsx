"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import { DEALERSHIP } from "@/lib/dealership";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useGarage } from "@/components/providers/GarageProvider";

interface PreviewPhoto {
  file: File;
  previewUrl: string;
}

const MAX_PHOTOS = 5;
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function SellYourCarClient() {
  const searchParams = useSearchParams();
  const tradeFor = searchParams.get("tradeFor") || "";
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { pushToast } = useGarage();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [year, setYear] = useState("2021");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [mileage, setMileage] = useState("");
  const [vin, setVin] = useState("");
  const [vehicleNotes, setVehicleNotes] = useState(
    tradeFor ? `Interested in trading toward: ${tradeFor}. ` : ""
  );
  const [photos, setPhotos] = useState<PreviewPhoto[]>([]);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming = Array.from(fileList);
    const valid: PreviewPhoto[] = [];

    for (const file of incoming) {
      if (photos.length + valid.length >= MAX_PHOTOS) break;
      if (file.size > MAX_SIZE_BYTES) {
        setError(`${file.name} exceeds the 10 MB photo limit.`);
        continue;
      }
      valid.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    if (valid.length > 0) {
      setError(null);
      setPhotos((prev) => [...prev, ...valid]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const uploadedPaths: string[] = [];
      const supabase = getSupabaseBrowserClient();

      if (supabase && photos.length > 0) {
        for (const item of photos) {
          const safeName = item.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
          const storagePath = `submissions/${Date.now()}-${safeName}`;
          const { error: uploadErr } = await supabase.storage
            .from("trade-in-photos")
            .upload(storagePath, item.file, { upsert: false });
          if (!uploadErr) {
            uploadedPaths.push(storagePath);
          }
        }
      } else {
        photos.forEach((p) => uploadedPaths.push(p.file.name));
      }

      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "sell_car",
          payload: {
            fullName,
            email,
            phone,
            year: Number(year),
            make,
            model,
            mileage: Number(mileage) || 0,
            vin: vin || null,
            vehicleNotes,
            photoUrls: uploadedPaths,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to submit appraisal request.");
      }

      setSubmittedRef(data.referenceId);
      pushToast("Appraisal Request Sent", `Ref ${data.referenceId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white pb-20 pt-8">
      <div className="mx-auto max-w-[1060px] px-4 sm:px-6 lg:px-8">
        {/* Rounded Emerald Hero Card (Exact AutoCity structure upgraded to Luxury) */}
        <div className="pm-emerald-gradient relative overflow-hidden rounded-3xl border border-[#b08831]/45 p-8 text-white shadow-[0_24px_65px_rgba(2,48,22,0.16)] sm:p-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
              Instant Market Appraisal
            </span>
            <h1 className="mt-3 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              Sell your car to Prince Motors in Mississauga
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-white/82">
              Skip private-sale tire kickers. Get a transparent same-day cash or trade-in offer — even if your vehicle currently has a loan or lease balance.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={DEALERSHIP.phoneHref}
                className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-white"
              >
                <Phone className="h-4 w-4" />
                Call {DEALERSHIP.phone}
              </a>
              <Link
                href="/vehicles"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:border-[#e2c069]"
              >
                Browse Inventory
                <ArrowRight className="h-4 w-4 text-[#e2c069]" />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
            {[
              { icon: Banknote, title: "Top GTA Market Offers", sub: "Same-day certified cheque or e-transfer" },
              { icon: Clock, title: "Fast 20-Minute Inspection", sub: "No obligation to buy from us" },
              { icon: ShieldCheck, title: "We Handle Lien Payoffs", sub: "All paperwork & MTO transfers handled" },
            ].map((perk) => {
              const Icon = perk.icon;
              return (
                <div key={perk.title} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#e2c069]" />
                  <div>
                    <p className="text-sm font-bold text-white">{perk.title}</p>
                    <p className="text-xs text-white/75">{perk.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 9-Field Valuation Form + Drag-and-Drop 5-Photo Uploader */}
        <div className="mt-10 rounded-3xl border border-[#e1e8e3] bg-white p-6 shadow-[0_16px_48px_rgba(2,48,22,0.06)] sm:p-10">
          {submittedRef ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14 text-[#023016]" />
              <h2 className="mt-4 font-serif text-3xl font-bold text-[#023016]">
                Vehicle Appraisal Submitted!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#43574b]">
                Reference <strong className="text-[#b08831]">{submittedRef}</strong>. Our Mississauga acquisitions buyer is reviewing your{" "}
                <strong>
                  {year} {make} {model}
                </strong>{" "}
                and will send your valuation shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="mt-6 rounded-full bg-[#023016] px-7 py-3 text-sm font-bold text-white"
              >
                Appraise Another Vehicle
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h2 className="font-serif text-3xl font-bold text-[#023016]">
                  Tell us about your vehicle
                </h2>
                <p className="mt-1 text-sm text-[#6b7d72]">
                  Fields marked * are required. Adding photos helps us deliver our highest upfront offer.
                </p>
              </div>

              {/* Contact Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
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

              {/* Vehicle Details Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Year *
                  </label>
                  <input
                    type="number"
                    required
                    min={1990}
                    max={2027}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Make *
                  </label>
                  <input
                    type="text"
                    required
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    placeholder="e.g. Mercedes-Benz"
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Model *
                  </label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="e.g. C 300 4MATIC"
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    Mileage (km) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    placeholder="e.g. 62000"
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#023016] uppercase">
                    VIN (Optional)
                  </label>
                  <input
                    type="text"
                    value={vin}
                    onChange={(e) => setVin(e.target.value.toUpperCase())}
                    placeholder="17-character VIN"
                    className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#023016] uppercase">
                  Tell us about your vehicle (trim, condition, options, lien)
                </label>
                <textarea
                  rows={4}
                  value={vehicleNotes}
                  onChange={(e) => setVehicleNotes(e.target.value)}
                  placeholder="Trim level, winter tires, service records, accident history, or payout balance..."
                  className="mt-1.5 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-4 py-3 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                />
              </div>

              {/* 5-Photo Drag & Drop Uploader (Wired to Supabase Storage bucket!) */}
              <div>
                <label className="block text-xs font-bold text-[#023016] uppercase">
                  Upload Vehicle Photos (Up to {MAX_PHOTOS} photos • JPG, PNG, WEBP, HEIC • Max 10 MB each)
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    addFiles(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
                    dragging
                      ? "border-[#b08831] bg-[#fbf6e9]"
                      : "border-[#c8d4cc] bg-[#f7f9f7] hover:border-[#b08831]"
                  }`}
                >
                  <UploadCloud className="h-9 w-9 text-[#b08831]" />
                  <p className="mt-2.5 text-sm font-bold text-[#023016]">
                    Drag &amp; drop vehicle photos here, or click to browse
                  </p>
                  <p className="mt-1 text-xs text-[#6b7d72]">
                    {photos.length} / {MAX_PHOTOS} photos attached
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/heic"
                    multiple
                    onChange={(e) => addFiles(e.target.files)}
                    className="hidden"
                  />
                </div>

                {photos.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {photos.map((p, idx) => (
                      <div
                        key={p.previewUrl}
                        className="relative overflow-hidden rounded-xl border border-[#e1e8e3] bg-white"
                      >
                        <img
                          src={p.previewUrl}
                          alt={`Upload preview ${idx + 1}`}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removePhoto(idx);
                          }}
                          aria-label="Remove photo"
                          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#023016]/85 text-white hover:bg-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {error ? (
                <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="pm-gold-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl px-8 py-4 text-[15.5px] font-extrabold text-white shadow-[0_12px_28px_rgba(176,136,49,0.36)] disabled:opacity-60"
              >
                {submitting
                  ? "Uploading & Submitting Valuation..."
                  : "Get My Prince Motors Offer"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
