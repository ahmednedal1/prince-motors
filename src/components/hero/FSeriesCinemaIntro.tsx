"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

interface CinemaScene {
  id: string;
  label: string;
  shortLabel: string;
  durationMs: number;
  kind: "photo" | "kinetic" | "crest";
  image?: string;
  badge?: string;
  title?: string;
  stat?: string;
  price?: string;
  kineticTop?: string;
  kineticBottom?: string;
  vehicleSlug?: string;
  panFrom: { scale: number; x: string; y: string };
  panTo: { scale: number; x: string; y: string };
}

const MUSCLE_SCENES: CinemaScene[] = [
  {
    id: "mustang-s650",
    label: "Mustang GT",
    shortLabel: "Mustang",
    durationMs: 3600,
    kind: "photo",
    image: "/images/vehicles/ford-mustang-s650.jpg",
    badge: "AMERICAN MUSCLE • 2024 FORD MUSTANG GT S650",
    title: "2024 Ford Mustang GT S650",
    stat: "486 HP • 5.0L COYOTE V8 • BRONZE PACKAGE",
    price: "$56,990",
    vehicleSlug: "2024-ford-mustang-gt-s650-fastback",
    panFrom: { scale: 1.0, x: "0%", y: "0%" },
    panTo: { scale: 1.03, x: "-0.4%", y: "0%" },
  },
  {
    id: "prince-crown",
    label: "Prince Crown",
    shortLabel: "Crown",
    durationMs: 2000,
    kind: "kinetic",
    kineticTop: "WHERE THERE'S A WILL",
    kineticBottom: "THERE'S AMERICAN MUSCLE",
    panFrom: { scale: 1, x: "0%", y: "0%" },
    panTo: { scale: 1, x: "0%", y: "0%" },
  },
  {
    id: "challenger-hellcat",
    label: "SRT Hellcat",
    shortLabel: "Hellcat",
    durationMs: 3800,
    kind: "photo",
    image: "/images/vehicles/dodge-challenger-hellcat.jpg",
    badge: "SUPERCHARGED MUSCLE • 2023 DODGE CHALLENGER SRT",
    title: "2023 Dodge Challenger SRT Hellcat",
    stat: "717 HP • 6.2L SUPERCHARGED HEMI V8 • WIDEBODY",
    price: "$86,900",
    vehicleSlug: "2023-dodge-challenger-srt-hellcat",
    panFrom: { scale: 1.03, x: "0.4%", y: "0%" },
    panTo: { scale: 1.0, x: "-0.3%", y: "0%" },
  },
  {
    id: "corvette-c8",
    label: "Corvette C8",
    shortLabel: "Corvette",
    durationMs: 3800,
    kind: "photo",
    image: "/images/vehicles/chevrolet-corvette-c8.jpg",
    badge: "MID-ENGINE SUPERCAR • 2024 CORVETTE STINGRAY",
    title: "2024 Chevrolet Corvette Stingray C8",
    stat: "495 HP • 6.2L MID-ENGINE LT2 V8 • Z51 PACKAGE",
    price: "$92,900",
    vehicleSlug: "2024-chevrolet-corvette-stingray-c8-z51",
    panFrom: { scale: 1.0, x: "-0.3%", y: "0%" },
    panTo: { scale: 1.03, x: "0.4%", y: "0%" },
  },
  {
    id: "camaro-ss",
    label: "Camaro 2SS",
    shortLabel: "Camaro",
    durationMs: 3600,
    kind: "photo",
    image: "/images/vehicles/chevrolet-camaro-zl1.jpg",
    badge: "TRACK-BRED MUSCLE • 2024 CHEVROLET CAMARO",
    title: "2024 Chevrolet Camaro 2SS Coupe",
    stat: "455 HP • 6.2L LT1 V8 • MAGNETIC RIDE CONTROL",
    price: "$54,990",
    vehicleSlug: "2024-chevrolet-camaro-2ss-coupe",
    panFrom: { scale: 1.03, x: "-0.3%", y: "0%" },
    panTo: { scale: 1.0, x: "0.3%", y: "0%" },
  },
  {
    id: "prince-motors",
    label: "Prince Motors",
    shortLabel: "Showroom",
    durationMs: 2800,
    kind: "crest",
    image: "/images/showroom/dealership-exterior.jpg",
    badge: "700 BURNHAMTHORPE RD W • MISSISSAUGA, ON",
    stat: "10,000+ GTA DRIVERS SERVED • 150-POINT CERTIFIED",
    panFrom: { scale: 1.02, x: "0%", y: "0%" },
    panTo: { scale: 1.06, x: "0%", y: "-0.5%" },
  },
];

export function FSeriesCinemaIntro() {
  const settings = useSiteSettings();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const activeScene = MUSCLE_SCENES[sceneIndex];

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const startTime = performance.now() - (progress / 100) * activeScene.durationMs;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / activeScene.durationMs) * 100);
      setProgress(pct);

      if (pct >= 100) {
        setProgress(0);
        setSceneIndex((prev) => (prev + 1) % MUSCLE_SCENES.length);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneIndex, isPlaying]);

  const jumpToScene = (idx: number) => {
    setSceneIndex(idx);
    setProgress(0);
  };

  const handleReplay = () => {
    setSceneIndex(0);
    setProgress(0);
    setIsPlaying(true);
  };

  // Optional custom MP4 uploaded via /admin
  if (settings.introVideoUrl && settings.introVideoUrl.trim().length > 4) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-[#023016]/15 bg-[#023016] shadow-[0_28px_80px_rgba(2,48,22,0.22)]">
        <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/8.6] lg:aspect-[16/8.2]">
          <video
            src={settings.introVideoUrl}
            autoPlay
            muted
            loop
            playsInline
            controls
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-[#023016]/18 bg-[#023016] shadow-[0_28px_80px_rgba(2,48,22,0.22)]">
      {/* FULL-BLEED 16:9 AMERICAN MUSCLE CINEMA STAGE */}
      <div className="relative aspect-[16/9.2] w-full overflow-hidden sm:aspect-[16/9] lg:aspect-[16/8.8]">
        <AnimatePresence mode="wait">
          {/* SCENE KIND: FULL-BLEED AMERICAN MUSCLE CAR PHOTO */}
          {activeScene.kind === "photo" && activeScene.image ? (
            <motion.div
              key={activeScene.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <motion.img
                src={activeScene.image}
                alt={activeScene.title || activeScene.label}
                initial={activeScene.panFrom}
                animate={isPlaying ? activeScene.panTo : activeScene.panFrom}
                transition={{
                  duration: activeScene.durationMs / 1000,
                  ease: "linear",
                }}
                className="h-full w-full object-cover object-[50%_56%]"
              />

              {/* Subtle Golden Anamorphic Lens Sweep */}
              <motion.div
                aria-hidden
                initial={{ x: "-110%", opacity: 0 }}
                animate={{ x: "130%", opacity: [0, 0.38, 0] }}
                transition={{ duration: 2.1, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#e2c069]/22 to-transparent"
              />

              {/* Subtle Top-Right Curated Division Seal on Corvette C8 */}
              {activeScene.id === "corvette-c8" ? (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.45 }}
                  className="pointer-events-none absolute right-4 top-4 hidden sm:block sm:right-6 sm:top-5"
                >
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-[#b08831]/60 bg-[#023016]/85 px-4 py-1.5 text-white shadow-lg backdrop-blur-md">
                    <Award className="h-3.5 w-3.5 text-[#e2c069]" />
                    <span className="text-[10.5px] font-bold tracking-[0.16em] text-[#e2c069] uppercase">
                      Prince Curated Muscle Division
                    </span>
                  </div>
                </motion.div>
              ) : null}
            </motion.div>
          ) : null}

          {/* SCENE KIND: FULL-FRAME KINETIC PRINCE MOTORS CROWN INTERLUDE */}
          {activeScene.kind === "kinetic" ? (
            <motion.div
              key={activeScene.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="pm-emerald-gradient absolute inset-0 flex flex-col items-center justify-center px-5 py-4 text-center sm:px-8"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(176,136,49,0.22)_0%,transparent_70%)] blur-2xl sm:h-[420px] sm:w-[420px]"
              />
              <motion.img
                src="/images/prince-motors-logo-light.png"
                alt="Prince Motors Crown Logo"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-12 w-auto object-contain sm:h-20"
              />
              <motion.p
                initial={{ opacity: 0, y: 12, letterSpacing: "0.2em" }}
                animate={{ opacity: 1, y: 0, letterSpacing: "0.14em" }}
                transition={{ delay: 0.14, duration: 0.4 }}
                className="relative mt-2.5 font-sans text-sm font-black tracking-[0.14em] text-white uppercase sm:mt-4 sm:text-3xl lg:text-4xl"
              >
                {activeScene.kineticTop}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.44, duration: 0.4 }}
                className="relative mt-1 font-serif text-xl font-bold tracking-[0.05em] text-[#e2c069] uppercase sm:mt-1.5 sm:text-5xl lg:text-6xl"
              >
                {activeScene.kineticBottom}
              </motion.p>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.62, duration: 0.42 }}
                className="relative mt-2.5 h-[2px] w-28 bg-gradient-to-r from-transparent via-[#e2c069] to-transparent sm:mt-4 sm:w-44"
              />
            </motion.div>
          ) : null}

          {/* SCENE KIND: PRINCE MOTORS SHOWROOM CREST FINALE */}
          {activeScene.kind === "crest" && activeScene.image ? (
            <motion.div
              key={activeScene.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0"
            >
              <motion.img
                src={activeScene.image}
                alt="Prince Motors Mississauga Showroom"
                initial={activeScene.panFrom}
                animate={isPlaying ? activeScene.panTo : activeScene.panFrom}
                transition={{
                  duration: activeScene.durationMs / 1000,
                  ease: "linear",
                }}
                className="h-full w-full object-cover brightness-[0.45]"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-5 py-4 text-center sm:px-8">
                <motion.img
                  src="/images/prince-motors-logo-light.png"
                  alt="Prince Motors Official Crest"
                  initial={{ opacity: 0, y: 10, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="h-16 w-auto object-contain drop-shadow-[0_14px_30px_rgba(0,0,0,0.5)] sm:h-32"
                />
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.22 }}
                  className="mt-2.5 text-[10px] font-bold tracking-[0.18em] text-[#e2c069] uppercase sm:mt-4 sm:text-sm sm:tracking-[0.26em]"
                >
                  American Muscle • Ford F-Series® • European Luxury
                </motion.p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Subtle Light Top Scrim on Desktop/Tablet only (zero overlay over car on mobile!) */}
        {activeScene.kind === "photo" ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-20 bg-gradient-to-b from-[#023016]/50 to-transparent sm:block"
          />
        ) : null}

        {/* Top-Left Compact Badge on sm:+ only — mobile displays it cleanly in the lower dock so car & crown are 100% unobstructed */}
        {activeScene.kind !== "kinetic" && activeScene.badge ? (
          <div className="absolute left-6 top-5 z-10 hidden sm:block">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#b08831]/60 bg-[#023016]/85 px-3.5 py-1.5 text-[10.5px] font-bold tracking-[0.16em] text-[#e2c069] uppercase shadow-md backdrop-blur-md">
              <span
                className={`h-2 w-2 rounded-full bg-[#e2c069] ${
                  isPlaying ? "animate-pulse" : ""
                }`}
              />
              {activeScene.badge}
            </span>
          </div>
        ) : null}
      </div>

      {/* ====================================================================
          CLEAN DEDICATED LOWER EDITORIAL & CONTROLS DOCK (BELOW THE PHOTO!)
          Zero text covering the car — 100% crisp reading + 100% clear car!
         ==================================================================== */}
      <div className="pm-emerald-gradient border-t border-[#b08831]/45 text-white">
        {/* Active Vehicle Caption Bar */}
        <div className="flex flex-col items-start justify-between gap-3.5 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-7">
          <div className="w-full min-w-0 text-left sm:w-auto sm:flex-1">
            {activeScene.badge ? (
              <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#e2c069]/90 uppercase sm:hidden">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full bg-[#e2c069] ${
                    isPlaying ? "animate-pulse" : ""
                  }`}
                />
                <span className="truncate">{activeScene.badge}</span>
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <h2 className="font-serif text-[21px] font-bold leading-tight text-white sm:text-2xl lg:text-[28px]">
                {activeScene.title || "Prince Motors — American Muscle Collection"}
              </h2>
              {activeScene.price ? (
                <span className="rounded-full border border-[#b08831]/65 bg-[#01210f]/75 px-3 py-0.5 text-xs font-extrabold text-[#e2c069] tabular-nums">
                  {activeScene.price}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-[11px] font-semibold tracking-[0.1em] text-[#e2c069]/95 uppercase sm:text-xs sm:tracking-[0.12em]">
              {activeScene.stat || "CURATED AMERICAN MUSCLE & FLAGSHIP LINEUP • MISSISSAUGA, ON"}
            </p>
          </div>

          <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:w-auto sm:justify-end">
            {activeScene.vehicleSlug ? (
              <Link
                href={`/inventory/${activeScene.vehicleSlug}`}
                className="pm-gold-shimmer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-extrabold text-white shadow-md sm:px-5"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Inspect {activeScene.label}
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ) : (
              <Link
                href="/vehicles?bodyStyle=Coupe"
                className="pm-gold-shimmer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-extrabold text-white shadow-md sm:px-5"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                Shop Muscle
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            )}

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay intro video"
                title="Replay"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:border-[#e2c069] hover:text-[#e2c069]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? "Pause intro video" : "Play intro video"}
                title={isPlaying ? "Pause" : "Play"}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#b08831]/80 bg-[#01210f] text-[#e2c069] transition hover:bg-[#b08831] hover:text-white"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Exact 6-Chapter Sleek Gold Progress Scrubber Bar */}
        <div className="border-t border-white/15 bg-[#01210f]/80 px-4 py-3 sm:px-7">
          <div className="grid grid-cols-3 gap-x-2.5 gap-y-2.5 sm:grid-cols-6 sm:gap-3.5">
            {MUSCLE_SCENES.map((scene, idx) => {
              const isActive = idx === sceneIndex;
              const isPast = idx < sceneIndex;
              const fillPct = isActive ? progress : isPast ? 100 : 0;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpToScene(idx)}
                  className="group/chap text-left focus:outline-none"
                >
                  <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#b08831] to-[#e2c069] transition-[width] duration-75"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                  <span
                    className={`mt-1.5 block truncate text-[9.5px] font-bold tracking-wider uppercase transition sm:text-[10px] ${
                      isActive
                        ? "text-[#e2c069]"
                        : "text-white/60 group-hover/chap:text-white"
                    }`}
                  >
                    <span className="sm:hidden">
                      0{idx + 1}. {scene.shortLabel}
                    </span>
                    <span className="hidden sm:inline">
                      0{idx + 1}. {scene.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
