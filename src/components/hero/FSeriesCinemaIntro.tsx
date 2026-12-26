"use client";

import React, { useEffect, useMemo, useState } from "react";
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

interface CinemaScene {
  id: string;
  label: string;
  durationMs: number;
  kind: "photo" | "kinetic" | "montage" | "crest";
  image?: string;
  montageImages?: { src: string; name: string; tag: string }[];
  badge?: string;
  stat?: string;
  kineticTop?: string;
  kineticBottom?: string;
  vehicleSlug?: string;
  panFrom: { scale: number; x: string; y: string };
  panTo: { scale: number; x: string; y: string };
}

const SCENES: CinemaScene[] = [
  {
    id: "raptor-opener",
    label: "F-150 Raptor",
    durationMs: 2900,
    kind: "photo",
    image: "/images/vehicles/ford-f150-raptor.jpg",
    badge: "2024 FORD F-150® RAPTOR • SHOWROOM EDITION",
    stat: "450 HP • FOX™ LIVE VALVE • 4X4 SUPERCREW",
    vehicleSlug: "2024-ford-f-150-raptor-4x4-supercrew",
    panFrom: { scale: 1.04, x: "0%", y: "0%" },
    panTo: { scale: 1.13, x: "-1.5%", y: "-1%" },
  },
  {
    id: "kinetic-will",
    label: "Prince Crown",
    durationMs: 1700,
    kind: "kinetic",
    kineticTop: "WHERE THERE'S A WILL",
    kineticBottom: "THERE'S F-SERIES®",
    panFrom: { scale: 1, x: "0%", y: "0%" },
    panTo: { scale: 1, x: "0%", y: "0%" },
  },
  {
    id: "super-duty",
    label: "Super Duty",
    durationMs: 3000,
    kind: "photo",
    image: "/images/vehicles/ford-super-duty.jpg",
    badge: "2026 FORD SUPER DUTY® KING RANCH • 6.7L POWER STROKE",
    stat: "40,000 LBS MAX TOWING • 1,200 LB-FT TORQUE",
    vehicleSlug: "2024-ford-f-250-super-duty-king-ranch-diesel",
    panFrom: { scale: 1.12, x: "1.8%", y: "0%" },
    panTo: { scale: 1.03, x: "-1.2%", y: "0%" },
  },
  {
    id: "lightning-award",
    label: "Lightning & Heritage",
    durationMs: 3100,
    kind: "photo",
    image: "/images/vehicles/ford-f150-lightning.jpg",
    badge: "PRINCE MOTORS • MISSISSAUGA'S #1 CURATED SHOWROOM",
    stat: "580 HP DUAL MOTOR • 775 LB-FT • ZERO EMISSIONS",
    vehicleSlug: "2024-ford-f-150-lightning-platinum-awd",
    panFrom: { scale: 1.04, x: "-1%", y: "0%" },
    panTo: { scale: 1.12, x: "1.5%", y: "-1%" },
  },
  {
    id: "luxury-fleet",
    label: "Flagship Fleet",
    durationMs: 3400,
    kind: "montage",
    badge: "PLUS CURATED EUROPEAN & EXECUTIVE ARRIVALS",
    montageImages: [
      {
        src: "/images/vehicles/porsche-macan.jpg",
        name: "2023 Porsche Macan S",
        tag: "Sport Chrono AWD",
      },
      {
        src: "/images/vehicles/mercedes-glc-300.jpg",
        name: "2024 Mercedes-Benz GLC 300",
        tag: "4MATIC AMG Line",
      },
      {
        src: "/images/vehicles/bmw-x5.jpg",
        name: "2024 BMW X5 xDrive40i",
        tag: "M Sport Package",
      },
      {
        src: "/images/vehicles/range-rover-velar.jpg",
        name: "2023 Range Rover Velar",
        tag: "R-Dynamic S AWD",
      },
    ],
    panFrom: { scale: 1.04, x: "0%", y: "0%" },
    panTo: { scale: 1.1, x: "0%", y: "0%" },
  },
  {
    id: "prince-crest",
    label: "Prince Motors",
    durationMs: 2600,
    kind: "crest",
    image: "/images/showroom/dealership-exterior.jpg",
    badge: "700 BURNHAMTHORPE RD W • MISSISSAUGA, ON",
    stat: "10,000+ GTA DRIVERS SERVED • 150-POINT CERTIFIED",
    panFrom: { scale: 1.05, x: "0%", y: "0%" },
    panTo: { scale: 1.13, x: "0%", y: "-1%" },
  },
];

export function FSeriesCinemaIntro() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [montageSubIndex, setMontageSubIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const activeScene = SCENES[sceneIndex];

  // Smooth 60fps progress ticker synced to active scene duration
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const startTime = performance.now() - (progress / 100) * activeScene.durationMs;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / activeScene.durationMs) * 100);
      setProgress(pct);

      if (activeScene.kind === "montage" && activeScene.montageImages) {
        const sub = Math.min(
          activeScene.montageImages.length - 1,
          Math.floor((pct / 100) * activeScene.montageImages.length)
        );
        setMontageSubIndex(sub);
      }

      if (pct >= 100) {
        setProgress(0);
        setMontageSubIndex(0);
        setSceneIndex((prev) => (prev + 1) % SCENES.length);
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
    setMontageSubIndex(0);
  };

  const handleReplay = () => {
    setSceneIndex(0);
    setProgress(0);
    setMontageSubIndex(0);
    setIsPlaying(true);
  };

  const currentMontageItem = useMemo(() => {
    if (activeScene.kind !== "montage" || !activeScene.montageImages) return null;
    return (
      activeScene.montageImages[montageSubIndex] ?? activeScene.montageImages[0]
    );
  }, [activeScene, montageSubIndex]);

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-[#023016]/15 bg-[#023016] shadow-[0_28px_80px_rgba(2,48,22,0.22)]">
      {/* 16:9 Full-Bleed Cinema Viewport (Ford F-Series proportions) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/8.6] lg:aspect-[16/8.2]">
        <AnimatePresence mode="wait">
          {/* SCENE KIND: PHOTO (Raptor, Super Duty, Lightning) */}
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
                alt={activeScene.label}
                initial={activeScene.panFrom}
                animate={isPlaying ? activeScene.panTo : activeScene.panFrom}
                transition={{
                  duration: activeScene.durationMs / 1000,
                  ease: "linear",
                }}
                className="h-full w-full object-cover"
              />

              {/* Subtle Golden Anamorphic Lens Sweep */}
              <motion.div
                aria-hidden
                initial={{ x: "-110%", opacity: 0 }}
                animate={{ x: "130%", opacity: [0, 0.45, 0] }}
                transition={{ duration: 2.2, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#e2c069]/25 to-transparent"
              />

              {/* Ford-style Center Award Seal Overlay on Lightning Scene */}
              {activeScene.id === "lightning-award" ? (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="pointer-events-none absolute inset-x-4 top-12 flex justify-center sm:top-16"
                >
                  <div className="inline-flex items-center gap-3.5 rounded-2xl border border-[#b08831]/65 bg-[#023016]/82 px-5 py-3 text-white shadow-2xl backdrop-blur-md">
                    <img
                      src="/images/prince-motors-logo-light.png"
                      alt="Prince Motors Crown"
                      className="h-10 w-auto object-contain"
                    />
                    <div className="h-8 w-[1px] bg-[#b08831]/55" />
                    <div className="text-left">
                      <p className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.22em] text-[#e2c069] uppercase">
                        <Award className="h-3.5 w-3.5" />
                        Mississauga Curated Division
                      </p>
                      <p className="mt-0.5 text-xs font-bold tracking-[0.14em] text-white uppercase sm:text-sm">
                        F-Series® &amp; Flagship Luxury Showroom
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </motion.div>
          ) : null}

          {/* SCENE KIND: FORD-STYLE KINETIC TYPOGRAPHY INTERLUDE ON #023016 EMERALD */}
          {activeScene.kind === "kinetic" ? (
            <motion.div
              key={activeScene.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="pm-emerald-gradient absolute inset-0 flex flex-col items-center justify-center px-6 pb-16 text-center"
            >
              {/* Subtle Radial Gold Aura */}
              <div
                aria-hidden
                className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(176,136,49,0.22)_0%,transparent_70%)] blur-2xl"
              />
              <motion.img
                src="/images/prince-motors-logo-light.png"
                alt="Prince Motors Crown Logo"
                initial={{ opacity: 0, scale: 0.84 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-16 w-auto object-contain sm:h-20"
              />
              <motion.p
                initial={{ opacity: 0, y: 14, letterSpacing: "0.26em" }}
                animate={{ opacity: 1, y: 0, letterSpacing: "0.14em" }}
                transition={{ delay: 0.14, duration: 0.42 }}
                className="relative mt-5 font-sans text-xl font-black tracking-[0.14em] text-white uppercase sm:text-3xl lg:text-4xl"
              >
                {activeScene.kineticTop}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.48, duration: 0.42 }}
                className="relative mt-1.5 font-serif text-3xl font-bold tracking-[0.06em] text-[#e2c069] uppercase sm:text-5xl lg:text-6xl"
              >
                {activeScene.kineticBottom}
              </motion.p>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.65, duration: 0.45 }}
                className="relative mt-4 h-[2px] w-44 bg-gradient-to-r from-transparent via-[#e2c069] to-transparent"
              />
            </motion.div>
          ) : null}

          {/* SCENE KIND: RAPID MULTI-VEHICLE FLEET MONTAGE (THE OTHER CARS!) */}
          {activeScene.kind === "montage" && currentMontageItem ? (
            <motion.div
              key={`${activeScene.id}-${montageSubIndex}`}
              initial={{ opacity: 0.35, scale: 1.07 }}
              animate={{ opacity: 1, scale: 1.01 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.32, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <img
                src={currentMontageItem.src}
                alt={currentMontageItem.name}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute right-5 top-14 rounded-full border border-[#b08831]/65 bg-[#023016]/85 px-4 py-1.5 text-right backdrop-blur-md sm:right-8 sm:top-8">
                <span className="block text-[10px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
                  Showroom Fleet {montageSubIndex + 1}/4
                </span>
                <span className="block text-xs font-bold text-white sm:text-sm">
                  {currentMontageItem.name} • {currentMontageItem.tag}
                </span>
              </div>
            </motion.div>
          ) : null}

          {/* SCENE KIND: PRINCE MOTORS LOGO FINALE */}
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
                className="h-full w-full object-cover brightness-[0.55]"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-16 text-center">
                <motion.img
                  src="/images/prince-motors-logo-light.png"
                  alt="Prince Motors Official Crest"
                  initial={{ opacity: 0, y: 14, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="h-24 w-auto object-contain drop-shadow-[0_14px_30px_rgba(0,0,0,0.45)] sm:h-32"
                />
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className="mt-4 text-xs font-bold tracking-[0.28em] text-[#e2c069] uppercase sm:text-sm"
                >
                  Ford F-Series® • European SUVs • Executive Sedans
                </motion.p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Dual British Racing Green Luxury Scrims (Ford dual-scrim architecture in #023016!) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#023016]/75 via-[#023016]/25 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#023016]/96 via-[#023016]/70 to-transparent"
        />

        {/* Top-Left Live Cinema Film Tag + Prince Motors Mini Watermark */}
        <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2 sm:left-6 sm:top-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#b08831]/55 bg-[#023016]/85 px-3.5 py-1.5 text-[10.5px] font-bold tracking-[0.16em] text-[#e2c069] uppercase backdrop-blur-md">
            <span
              className={`h-2 w-2 rounded-full bg-[#e2c069] ${
                isPlaying ? "animate-pulse" : ""
              }`}
            />
            {activeScene.badge || "PRINCE MOTORS INTRO FILM"}
          </span>
        </div>

        {/* Bottom-Left Ford-Style Editorial Overlay (cleanly hidden during full-frame Kinetic & Crest title cards for zero overlap!) */}
        <AnimatePresence>
          {activeScene.kind !== "kinetic" && activeScene.kind !== "crest" ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28 }}
              className="absolute bottom-14 left-4 right-20 z-10 sm:bottom-16 sm:left-8 sm:right-28"
            >
              <div className="max-w-2xl text-left text-white">
                {activeScene.stat ? (
                  <p className="inline-block rounded-full border border-[#b08831]/45 bg-[#023016]/80 px-3 py-1 text-[10.5px] font-bold tracking-[0.18em] text-[#e2c069] uppercase backdrop-blur-md">
                    {activeScene.stat}
                  </p>
                ) : null}
                <h2 className="mt-2 font-serif text-2xl font-bold leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[44px]">
                  The Ford F-Series® &amp; Prince Collection
                </h2>
                <p className="mt-1.5 hidden max-w-xl text-sm text-white/90 sm:block">
                  Commanding F-150® Raptor, Super Duty® Diesel, and Lightning Platinum trucks alongside Mississauga&apos;s finest inspected luxury fleet.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <Link
                    href={
                      activeScene.vehicleSlug
                        ? `/inventory/${activeScene.vehicleSlug}`
                        : "/vehicles?make=Ford"
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#e2c069] underline decoration-[#b08831] underline-offset-4 transition hover:text-white sm:text-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {activeScene.vehicleSlug
                      ? `Inspect ${activeScene.label}`
                      : "Explore Ford F-Series Inventory"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/vehicles"
                    className="text-xs font-semibold text-white/85 underline-offset-4 hover:text-white hover:underline"
                  >
                    All Showroom Vehicles
                  </Link>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Bottom-Right Ford-Style Pause/Play + Replay Controls */}
        <div className="absolute bottom-14 right-4 z-10 flex items-center gap-2 sm:bottom-16 sm:right-7">
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay intro showcase"
            title="Replay Intro"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#023016]/75 text-white backdrop-blur-md transition hover:border-[#e2c069] hover:text-[#e2c069]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause intro video" : "Play intro video"}
            title={isPlaying ? "Pause" : "Play"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#b08831]/80 bg-[#023016]/85 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-[#b08831]"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>
        </div>

        {/* Bottom Interactive 6-Chapter Progress Scrubber Bar */}
        <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/15 bg-[#01210f]/80 px-4 py-2.5 backdrop-blur-md sm:px-8">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
            {SCENES.map((scene, idx) => {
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
                    className={`mt-1.5 block truncate text-[10px] font-bold tracking-wider uppercase transition ${
                      isActive
                        ? "text-[#e2c069]"
                        : "text-white/60 group-hover/chap:text-white"
                    }`}
                  >
                    0{idx + 1}. {scene.label}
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
