"use client";

import React, { useRef, useState } from "react";
import { Plus, Star, Trash2, UploadCloud, X } from "lucide-react";
import type { BodyStyle, Vehicle } from "@/types/vehicle";

interface VehicleEditorModalProps {
  vehicle: Vehicle | null; // null = Add New Vehicle
  onClose: () => void;
  onSaved: (vehicle: Vehicle, isNew: boolean) => void;
}

const BODY_STYLES: BodyStyle[] = [
  "Truck",
  "SUV / Crossover",
  "Sedan",
  "Coupe",
  "Minivan / Van",
];

export function VehicleEditorModal({
  vehicle,
  onClose,
  onSaved,
}: VehicleEditorModalProps) {
  const isNew = !vehicle;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [year, setYear] = useState(vehicle?.year ?? 2024);
  const [make, setMake] = useState(vehicle?.make ?? "Ford");
  const [model, setModel] = useState(vehicle?.model ?? "");
  const [trim, setTrim] = useState(vehicle?.trim ?? "");
  const [bodyStyle, setBodyStyle] = useState<BodyStyle>(
    vehicle?.bodyStyle ?? "Truck"
  );
  const [price, setPrice] = useState(vehicle?.price ?? 59990);
  const [originalPrice, setOriginalPrice] = useState<string>(
    vehicle?.originalPrice ? String(vehicle.originalPrice) : ""
  );
  const [mileage, setMileage] = useState(vehicle?.mileage ?? 18500);
  const [stockNumber, setStockNumber] = useState(
    vehicle?.stockNumber ?? `PM-${Math.floor(4100 + Math.random() * 800)}`
  );
  const [vin, setVin] = useState(vehicle?.vin ?? "");
  const [exteriorColor, setExteriorColor] = useState(
    vehicle?.exteriorColor ?? "Oxford White"
  );
  const [exteriorHex, setExteriorHex] = useState(
    vehicle?.exteriorHex ?? "#F3F5F3"
  );
  const [interiorColor, setInteriorColor] = useState(
    vehicle?.interiorColor ?? "Black Leather"
  );
  const [transmission, setTransmission] = useState(
    vehicle?.transmission ?? "10-Speed Automatic"
  );
  const [drivetrain, setDrivetrain] = useState(vehicle?.drivetrain ?? "4x4");
  const [engine, setEngine] = useState(
    vehicle?.engine ?? "3.5L EcoBoost Twin-Turbo V6"
  );
  const [fuelType, setFuelType] = useState(vehicle?.fuelType ?? "Gasoline");
  const [doors, setDoors] = useState(vehicle?.doors ?? "4-door");
  const [cylinders, setCylinders] = useState(vehicle?.cylinders ?? "6 Cylinder");
  const [status, setStatus] = useState<Vehicle["status"]>(
    vehicle?.status ?? "available"
  );
  const [featured, setFeatured] = useState(vehicle?.featured ?? true);
  const [carfaxClean, setCarfaxClean] = useState(vehicle?.carfaxClean ?? true);
  const [oneOwner, setOneOwner] = useState(vehicle?.oneOwner ?? true);
  const [noAccidents, setNoAccidents] = useState(vehicle?.noAccidents ?? true);
  const [badgesText, setBadgesText] = useState(
    (vehicle?.badges ?? ["CLEAN CARFAX", "NO ACCIDENTS", "ONE OWNER"]).join(", ")
  );
  const [description, setDescription] = useState(vehicle?.description ?? "");
  const [images, setImages] = useState<string[]>(
    vehicle?.images?.length ? vehicle.images : ["/images/vehicles/ford-f150-raptor.jpg"]
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Photo upload failed.");
        }
        setImages((prev) => [data.url, ...prev]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const addImageByUrl = () => {
    const clean = newImageUrl.trim();
    if (!clean) return;
    setImages((prev) => [...prev, clean]);
    setNewImageUrl("");
  };

  const makeCoverPhoto = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [picked] = copy.splice(idx, 1);
      return [picked, ...copy];
    });
  };

  const removePhoto = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = {
        ...(vehicle ? { id: vehicle.id } : {}),
        year: Number(year),
        make: make.trim(),
        model: model.trim(),
        trim: trim.trim(),
        bodyStyle,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : null,
        mileage: Number(mileage),
        stockNumber: stockNumber.trim(),
        vin: vin.trim() || undefined,
        exteriorColor: exteriorColor.trim(),
        exteriorHex,
        interiorColor: interiorColor.trim(),
        transmission: transmission.trim(),
        drivetrain: drivetrain.trim(),
        engine: engine.trim(),
        fuelType: fuelType.trim(),
        doors,
        cylinders,
        status,
        featured,
        carfaxClean,
        oneOwner,
        noAccidents,
        badges: badgesText
          .split(",")
          .map((b) => b.trim().toUpperCase())
          .filter(Boolean),
        images:
          images.length > 0 ? images : ["/images/vehicles/ford-f150-raptor.jpg"],
        description: description.trim(),
      };

      const res = await fetch("/api/admin/vehicles", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to save vehicle.");
      }

      onSaved(data.vehicle, isNew);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[90] flex justify-end bg-[#023016]/55 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="pm-emerald-gradient flex items-center justify-between px-6 py-5 text-white">
          <div>
            <span className="text-[10.5px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
              {isNew ? "Add Showroom Inventory" : `Editing Stock #${vehicle.stockNumber}`}
            </span>
            <h2 className="font-serif text-2xl font-bold">
              {isNew
                ? "Add New Vehicle"
                : `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto p-6 sm:p-8"
        >
          {/* Identity & Status */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Year *
              </label>
              <input
                type="number"
                required
                min={1995}
                max={2027}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016]"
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
                placeholder="Ford"
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016]"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Model *
              </label>
              <input
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="F-150 Platinum 4x4"
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016]"
              />
            </div>
          </div>

          {/* Trim + Body Style + Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Trim &amp; Highlights Line
              </label>
              <input
                type="text"
                value={trim}
                onChange={(e) => setTrim(e.target.value)}
                placeholder="4x4 SuperCrew | Clean Carfax | Panoramic Roof"
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Body Style
              </label>
              <select
                value={bodyStyle}
                onChange={(e) => setBodyStyle(e.target.value as BodyStyle)}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016]"
              >
                {BODY_STYLES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing & Mileage Card */}
          <div className="rounded-2xl border border-[#b08831]/40 bg-[#fbf6e9]/55 p-4">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[#8f6c23] uppercase">
              Showroom Pricing &amp; Odometer
            </p>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-[#023016] uppercase">
                  Sale Price (CAD) *
                </label>
                <input
                  type="number"
                  required
                  min={1000}
                  step={1}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-white px-3.5 py-2.5 text-base font-extrabold text-[#023016] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#023016] uppercase">
                  Original / Was Price
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="Optional strikethrough"
                  className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-white px-3.5 py-2.5 text-sm font-bold text-[#023016] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#023016] uppercase">
                  Mileage (km) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={mileage}
                  onChange={(e) => setMileage(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-white px-3.5 py-2.5 text-sm font-bold text-[#023016] tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Identifiers & Specs */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Stock #
              </label>
              <input
                type="text"
                value={stockNumber}
                onChange={(e) => setStockNumber(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm text-[#023016]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                VIN
              </label>
              <input
                type="text"
                value={vin}
                onChange={(e) => setVin(e.target.value.toUpperCase())}
                placeholder="Auto-generated if blank"
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm text-[#023016]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Vehicle["status"])}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm font-bold text-[#023016]"
              >
                <option value="available">Available</option>
                <option value="pending">Pending Sale</option>
                <option value="sold">Sold</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Exterior Colour
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="color"
                  value={exteriorHex}
                  onChange={(e) => setExteriorHex(e.target.value)}
                  className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-[#e1e8e3]"
                />
                <input
                  type="text"
                  value={exteriorColor}
                  onChange={(e) => setExteriorColor(e.target.value)}
                  className="w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm text-[#023016]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Interior Colour
              </label>
              <input
                type="text"
                value={interiorColor}
                onChange={(e) => setInteriorColor(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm text-[#023016]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Drivetrain
              </label>
              <input
                type="text"
                value={drivetrain}
                onChange={(e) => setDrivetrain(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm text-[#023016]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Transmission
              </label>
              <input
                type="text"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm text-[#023016]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Engine
              </label>
              <input
                type="text"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm text-[#023016]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#023016] uppercase">
                Fuel Type
              </label>
              <input
                type="text"
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-sm text-[#023016]"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-4 rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-4 text-xs font-bold text-[#023016]">
            {[
              ["Featured on Homepage", featured, setFeatured],
              ["Clean CARFAX", carfaxClean, setCarfaxClean],
              ["No Accidents", noAccidents, setNoAccidents],
              ["One Owner", oneOwner, setOneOwner],
            ].map(([label, val, setter]) => (
              <label key={String(label)} className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={(e) =>
                    (setter as React.Dispatch<React.SetStateAction<boolean>>)(
                      e.target.checked
                    )
                  }
                  className="h-4 w-4 accent-[#023016]"
                />
                <span>{String(label)}</span>
              </label>
            ))}
          </div>

          {/* Badges & Description */}
          <div>
            <label className="block text-xs font-bold text-[#023016] uppercase">
              Badges (comma-separated)
            </label>
            <input
              type="text"
              value={badgesText}
              onChange={(e) => setBadgesText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#023016] uppercase">
              Showroom Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a luxury showroom overview..."
              className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
            />
          </div>

          {/* Vehicle Photo Manager */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#023016] uppercase">
                Vehicle Photos ({images.length})
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#023016] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#064b24]"
              >
                <UploadCloud className="h-3.5 w-3.5 text-[#e2c069]" />
                {uploading ? "Uploading..." : "Upload Photo"}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />
            </div>

            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Or paste image URL (e.g. /images/vehicles/ford-f150-raptor.jpg)"
                className="flex-1 rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2 text-xs text-[#023016]"
              />
              <button
                type="button"
                onClick={addImageByUrl}
                className="inline-flex items-center gap-1 rounded-xl border border-[#023016] px-3.5 py-2 text-xs font-bold text-[#023016] hover:bg-[#023016] hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add URL
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((src, idx) => (
                <div
                  key={`${src}-${idx}`}
                  className="group relative overflow-hidden rounded-xl border border-[#e1e8e3] bg-[#f7f9f7]"
                >
                  <img
                    src={src}
                    alt={`Vehicle photo ${idx + 1}`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {idx === 0 ? (
                    <span className="absolute left-1.5 top-1.5 rounded-full bg-[#023016] px-2 py-0.5 text-[9.5px] font-bold text-[#e2c069]">
                      COVER
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => makeCoverPhoto(idx)}
                      title="Set as Cover Photo"
                      className="absolute left-1.5 top-1.5 rounded-full bg-white/90 p-1 text-[#023016] opacity-0 transition group-hover:opacity-100"
                    >
                      <Star className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(idx)}
                    aria-label="Delete photo"
                    className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-red-600 hover:bg-red-600 hover:text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error ? (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-3 border-t border-[#e1e8e3] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#e1e8e3] px-6 py-2.5 text-sm font-bold text-[#43574b]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="pm-gold-shimmer rounded-full px-8 py-3 text-sm font-extrabold text-white shadow-md disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : isNew
                  ? "Publish Vehicle Live"
                  : "Save Vehicle Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
