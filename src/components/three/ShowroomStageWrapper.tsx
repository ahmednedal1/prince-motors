"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Lightbulb, RotateCw, Sparkles, View } from "lucide-react";
import type { Model3DStyle } from "@/types/vehicle";
import type { CameraPreset } from "./ShowroomStage3D";

const ShowroomStage3D = dynamic(() => import("./ShowroomStage3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white via-[#f7f9f7] to-white sm:h-[440px] lg:h-[500px]">
      <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#e1e8e3] border-t-[#b08831]" />
      <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-[#023016]/70 uppercase">
        Preparing 3D Showroom Studio...
      </p>
    </div>
  ),
});

export const PAINT_SWATCHES = [
  { name: "Prince Racing Green", hex: "#023016" },
  { name: "Glacier Pearl", hex: "#ecefeb" },
  { name: "Obsidian Black", hex: "#141816" },
  { name: "Royal Champagne", hex: "#b08831" },
  { name: "Selenite Silver", hex: "#76807c" },
] as const;

const SILHOUETTES: { label: string; style: Model3DStyle }[] = [
  { label: "Grand Coupe", style: "coupe" },
  { label: "Luxury SUV", style: "suv" },
  { label: "Executive Sedan", style: "sedan" },
];

const CAMERA_ANGLES: { label: string; preset: CameraPreset }[] = [
  { label: "Studio 3/4", preset: "hero" },
  { label: "Profile", preset: "profile" },
  { label: "Front Grille", preset: "front" },
  { label: "Elevated", preset: "top" },
];

interface ShowroomStageWrapperProps {
  initialPaintHex?: string;
  initialBodyStyle?: Model3DStyle;
  allowSilhouetteSwitch?: boolean;
  heightClass?: string;
  badgeLabel?: string;
}

export function ShowroomStageWrapper({
  initialPaintHex = "#023016",
  initialBodyStyle = "suv",
  allowSilhouetteSwitch = true,
  heightClass = "h-[360px] sm:h-[420px] lg:h-[470px]",
  badgeLabel = "Interactive 3D Showroom • Drag to Orbit 360°",
}: ShowroomStageWrapperProps) {
  const [paintHex, setPaintHex] = useState(initialPaintHex);
  const [bodyStyle, setBodyStyle] = useState<Model3DStyle>(initialBodyStyle);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("hero");
  const [autoRotate, setAutoRotate] = useState(true);
  const [lightsOn, setLightsOn] = useState(true);

  const activePaintName =
    PAINT_SWATCHES.find((p) => p.hex.toLowerCase() === paintHex.toLowerCase())
      ?.name ?? "Custom Factory Finish";

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#e1e8e3] bg-gradient-to-b from-white via-[#f9fbf9] to-white shadow-[0_24px_70px_rgba(2,48,22,0.08)]">
      {/* Top Studio Overlay Bar */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#e1e8e3] bg-white/90 px-3.5 py-1.5 text-[11.5px] font-semibold text-[#023016] shadow-xs backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#b08831]" />
          <span>{badgeLabel}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLightsOn((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold backdrop-blur-md transition ${
              lightsOn
                ? "border-[#b08831]/50 bg-[#fbf6e9]/95 text-[#023016]"
                : "border-[#e1e8e3] bg-white/90 text-[#43574b]"
            }`}
            title="Toggle LED Headlights & Taillights"
          >
            <Lightbulb
              className={`h-3.5 w-3.5 ${lightsOn ? "text-[#b08831]" : "text-[#6b7d72]"}`}
            />
            <span className="hidden sm:inline">LEDs {lightsOn ? "On" : "Off"}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold backdrop-blur-md transition ${
              autoRotate
                ? "border-[#023016] bg-[#023016] text-white"
                : "border-[#e1e8e3] bg-white/90 text-[#023016]"
            }`}
            title="Toggle 360° Turntable Rotation"
          >
            <RotateCw
              className={`h-3.5 w-3.5 ${autoRotate ? "animate-spin text-[#c9a043]" : ""}`}
              style={autoRotate ? { animationDuration: "6s" } : undefined}
            />
            <span className="hidden sm:inline">360°</span>
          </button>
        </div>
      </div>

      {/* Real-Time Three.js WebGL Canvas */}
      <ShowroomStage3D
        paintHex={paintHex}
        bodyStyle={bodyStyle}
        cameraPreset={cameraPreset}
        autoRotate={autoRotate}
        lightsOn={lightsOn}
        heightClass={heightClass}
      />

      {/* Bottom Interactive Studio Control Dock */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e1e8e3] bg-white/95 px-4 py-3.5 sm:px-6">
        {/* Paint Finish Swatches */}
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold tracking-[0.14em] text-[#6b7d72] uppercase">
            Finish
          </span>
          <div className="flex items-center gap-2">
            {PAINT_SWATCHES.map((swatch) => {
              const active =
                paintHex.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.name}
                  type="button"
                  onClick={() => setPaintHex(swatch.hex)}
                  aria-label={`Select ${swatch.name} paint`}
                  title={swatch.name}
                  className={`h-6 w-6 rounded-full border transition-transform ${
                    active
                      ? "scale-110 ring-2 ring-[#b08831] ring-offset-2"
                      : "border-[#c8d4cc] hover:scale-105"
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>
          <span className="hidden text-xs font-semibold text-[#023016] md:inline">
            {activePaintName}
          </span>
        </div>

        {/* Silhouette + Camera Presets */}
        <div className="flex flex-wrap items-center gap-2">
          {allowSilhouetteSwitch ? (
            <div className="flex items-center rounded-full border border-[#e1e8e3] bg-[#f7f9f7] p-0.5">
              {SILHOUETTES.map((item) => (
                <button
                  key={item.style}
                  type="button"
                  onClick={() => setBodyStyle(item.style)}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition ${
                    bodyStyle === item.style
                      ? "bg-[#023016] text-white shadow-xs"
                      : "text-[#43574b] hover:text-[#023016]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex items-center gap-1 rounded-full border border-[#e1e8e3] bg-[#f7f9f7] p-0.5">
            <View className="ml-2 h-3.5 w-3.5 text-[#b08831]" />
            {CAMERA_ANGLES.map((angle) => (
              <button
                key={angle.preset}
                type="button"
                onClick={() => setCameraPreset(angle.preset)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  cameraPreset === angle.preset
                    ? "bg-white text-[#023016] shadow-xs ring-1 ring-[#b08831]/40"
                    : "text-[#43574b] hover:text-[#023016]"
                }`}
              >
                {angle.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
