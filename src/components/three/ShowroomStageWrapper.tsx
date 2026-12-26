"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Sparkles,
  Sun,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Model3DStyle } from "@/types/vehicle";

interface ShowroomStageWrapperProps {
  initialPaintHex?: string;
  initialBodyStyle?: Model3DStyle;
  allowSilhouetteSwitch?: boolean;
  heightClass?: string;
  badgeLabel?: string;
  images?: string[];
  vehicleTitle?: string;
}

const STUDIO_ENVIRONMENTS = [
  {
    id: "daylight",
    label: "Gallery White",
    filter: "contrast(1.03) saturate(1.05) brightness(1.02)",
    bg: "from-white via-[#f7f9f7] to-white",
    overlay: "from-transparent via-transparent to-[#023016]/15",
  },
  {
    id: "golden",
    label: "Golden Hour",
    filter: "contrast(1.08) saturate(1.16) sepia(0.14) brightness(1.01)",
    bg: "from-[#fbf6e9] via-white to-[#f7f9f7]",
    overlay: "from-[#b08831]/20 via-transparent to-[#023016]/25",
  },
  {
    id: "emerald",
    label: "Prince Studio",
    filter: "contrast(1.1) saturate(1.08) brightness(0.97)",
    bg: "from-[#023016] via-[#043e1e] to-[#01210f]",
    overlay: "from-[#023016]/35 via-transparent to-[#023016]/55",
  },
] as const;

export function ShowroomStageWrapper({
  images = ["/images/vehicles/ford-f150-raptor.jpg"],
  vehicleTitle = "Prince Motors Showcase Vehicle",
  heightClass = "h-[360px] sm:h-[430px]",
  badgeLabel = "Interactive 3D Studio Inspect • Move Cursor to Tilt & Zoom",
}: ShowroomStageWrapperProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [envIdx, setEnvIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 180,
    damping: 22,
  });

  const activeEnv = STUDIO_ENVIRONMENTS[envIdx];
  const currentImg = images[activeIdx] || images[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#e1e8e3] bg-white shadow-[0_24px_65px_rgba(2,48,22,0.1)]">
      {/* Interactive 3D Perspective Photorealistic Studio Stage */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: 1100 }}
        className={`relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-b ${activeEnv.bg} ${heightClass} cursor-grab active:cursor-grabbing`}
      >
        {/* Top Overlay Controls */}
        <div className="pointer-events-none absolute inset-x-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#b08831]/45 bg-white/92 px-3.5 py-1.5 text-[11px] font-bold text-[#023016] shadow-xs backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#b08831]" />
            <span>{badgeLabel}</span>
          </div>

          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#e1e8e3] bg-white/92 px-3 py-1.5 text-[11px] font-bold text-[#023016] shadow-xs backdrop-blur-md hover:border-[#b08831]"
          >
            {zoomed ? (
              <>
                <ZoomOut className="h-3.5 w-3.5 text-[#b08831]" />
                Reset Zoom
              </>
            ) : (
              <>
                <ZoomIn className="h-3.5 w-3.5 text-[#b08831]" />
                Inspect Detail
              </>
            )}
          </button>
        </div>

        {/* 3D Tilted Photorealistic Vehicle Plate */}
        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative z-10 h-[82%] w-[88%] overflow-hidden rounded-2xl border border-[#b08831]/40 shadow-[0_28px_60px_rgba(2,48,22,0.28)]"
        >
          <motion.img
            key={currentImg}
            src={currentImg}
            alt={vehicleTitle}
            initial={{ opacity: 0.2 }}
            animate={{ opacity: 1, scale: zoomed ? 1.28 : 1.02 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: activeEnv.filter }}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${activeEnv.overlay}`}
          />
        </motion.div>

        {/* Architectural Prince Emerald & Gold Turntable Ring Accent Below */}
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-16 h-32 w-[82%] rounded-[100%] border-2 border-[#b08831]/55 bg-[#023016]/10 blur-[1px]"
        />

        {/* Prev / Next Angle Controls */}
        {images.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIdx((i) => (i === 0 ? images.length - 1 : i - 1))
              }
              aria-label="Previous studio angle"
              className="absolute left-3.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[#023016] shadow-md hover:bg-[#023016] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIdx((i) => (i + 1) % images.length)}
              aria-label="Next studio angle"
              className="absolute right-3.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[#023016] shadow-md hover:bg-[#023016] hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>

      {/* Bottom Studio Lighting & Angle Dock */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e1e8e3] bg-white px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Sun className="h-4 w-4 text-[#b08831]" />
          <span className="text-[11px] font-bold tracking-[0.14em] text-[#6b7d72] uppercase">
            Lighting
          </span>
          <div className="flex items-center gap-1 rounded-full border border-[#e1e8e3] bg-[#f7f9f7] p-0.5">
            {STUDIO_ENVIRONMENTS.map((env, idx) => (
              <button
                key={env.id}
                type="button"
                onClick={() => setEnvIdx(idx)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  envIdx === idx
                    ? "bg-[#023016] text-white"
                    : "text-[#43574b] hover:text-[#023016]"
                }`}
              >
                {env.label}
              </button>
            ))}
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#43574b]">
          <RotateCw className="h-3.5 w-3.5 text-[#b08831]" />
          <span>
            Angle {activeIdx + 1} of {images.length}
          </span>
        </div>
      </div>
    </div>
  );
}
