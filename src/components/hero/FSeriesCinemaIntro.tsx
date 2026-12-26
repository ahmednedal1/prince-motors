"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";

interface ShowcaseCar {
  id: string;
  shortName: string;
  category: string;
  title: string;
  subtitle: string;
  image: string;
  hp: string;
  engine: string;
  price: string;
  slug: string;
  v8Pitch: number; // base Hz for synthesized V8 engine note
}

const SHOWCASE_CARS: ShowcaseCar[] = [
  {
    id: "mustang-s650",
    shortName: "Mustang GT",
    category: "American Muscle Icon",
    title: "2024 Ford Mustang GT S650",
    subtitle:
      "7th-generation 5.0L Coyote V8 finished in Vapor Metallic with Bronze Appearance wheels, active valve performance exhaust, and digital cockpit.",
    image: "/images/vehicles/ford-mustang-s650.jpg",
    hp: "486 HP",
    engine: "5.0L Coyote V8",
    price: "$56,990",
    slug: "2024-ford-mustang-gt-s650-fastback",
    v8Pitch: 58,
  },
  {
    id: "challenger-hellcat",
    shortName: "SRT Hellcat",
    category: "Supercharged Muscle",
    title: "2023 Dodge Challenger SRT Hellcat",
    subtitle:
      "Supercharged 6.2L HEMI V8 delivering unmistakable thunder with satin-black hood, 6-piston Brembo brakes, and clean one-owner Ontario history.",
    image: "/images/vehicles/dodge-challenger-hellcat.jpg",
    hp: "717 HP",
    engine: "6.2L Supercharged HEMI",
    price: "$86,900",
    slug: "2023-dodge-challenger-srt-hellcat",
    v8Pitch: 48,
  },
  {
    id: "corvette-c8",
    shortName: "Corvette C8",
    category: "Mid-Engine American Supercar",
    title: "2024 Chevrolet Corvette Stingray C8",
    subtitle:
      "Torch Red mid-engine LT2 V8 paired with lightning 8-speed dual-clutch shifting, Z51 performance package, and removable roof panel.",
    image: "/images/vehicles/chevrolet-corvette-c8.jpg",
    hp: "495 HP",
    engine: "6.2L Mid-Engine V8",
    price: "$92,900",
    slug: "2024-chevrolet-corvette-stingray-c8-z51",
    v8Pitch: 66,
  },
  {
    id: "camaro-ss",
    shortName: "Camaro SS",
    category: "Track-Bred Muscle",
    title: "2024 Chevrolet Camaro SS 2SS",
    subtitle:
      "Summit White wide-stance coupe powered by the naturally aspirated 6.2L LT1 V8, gloss black 20-inch wheels, Recaro seating, and Magnetic Ride Control.",
    image: "/images/vehicles/chevrolet-camaro-zl1.jpg",
    hp: "455 HP",
    engine: "6.2L LT1 V8",
    price: "$54,990",
    slug: "2024-chevrolet-camaro-2ss-coupe",
    v8Pitch: 54,
  },
  {
    id: "f150-raptor",
    shortName: "F-150 Raptor",
    category: "Ford F-Series® Flagship",
    title: "2024 Ford F-150® Raptor 4x4",
    subtitle:
      "Showroom-condition Oxford White SuperCrew equipped with FOX™ Live Valve internal bypass shocks, 37-inch tires, and SYNC® 4 digital display.",
    image: "/images/vehicles/ford-f150-raptor.jpg",
    hp: "450 HP",
    engine: "3.5L High-Output EcoBoost",
    price: "$84,990",
    slug: "2024-ford-f-150-raptor-4x4-supercrew",
    v8Pitch: 52,
  },
  {
    id: "super-duty",
    shortName: "Super Duty",
    category: "Ford F-Series® Heavy-Duty",
    title: "2024 Ford Super Duty® King Ranch",
    subtitle:
      "Oxford White Pearl dually built around the 6.7L Power Stroke® Turbo Diesel with 1,200 lb-ft of torque and bespoke Kingsville leather interior.",
    image: "/images/vehicles/ford-super-duty.jpg",
    hp: "1,200 lb-ft",
    engine: "6.7L Power Stroke Diesel",
    price: "$89,900",
    slug: "2024-ford-f-250-super-duty-king-ranch-diesel",
    v8Pitch: 42,
  },
];

const SLIDE_DURATION_MS = 5200;

export function FSeriesCinemaIntro() {
  const settings = useSiteSettings();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [revving, setRevving] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const activeCar = SHOWCASE_CARS[activeIndex];

  // Auto-advance timer when playing
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    const startTime = performance.now() - (progress / 100) * SLIDE_DURATION_MS;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / SLIDE_DURATION_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        setProgress(0);
        setActiveIndex((prev) => (prev + 1) % SHOWCASE_CARS.length);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, isPlaying]);

  const selectCar = (idx: number) => {
    setActiveIndex(idx);
    setProgress(0);
  };

  const prevCar = () => {
    setActiveIndex((i) => (i === 0 ? SHOWCASE_CARS.length - 1 : i - 1));
    setProgress(0);
  };

  const nextCar = () => {
    setActiveIndex((i) => (i + 1) % SHOWCASE_CARS.length);
    setProgress(0);
  };

  // Native Web Audio API synthesized American V8 ignition & rev sound
  const playV8EngineSound = useCallback((baseFreq: number) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const duration = 1.65;

      // Primary sawtooth V8 firing fundamental + harmonic sub-rumble
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const oscSub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const masterGain = ctx.createGain();

      osc1.type = "sawtooth";
      osc2.type = "triangle";
      oscSub.type = "sine";

      // Rev envelope: ignition bark -> rev swell -> deep idle settle
      osc1.frequency.setValueAtTime(baseFreq * 0.85, now);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 2.55, now + 0.34);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.95);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, now + 1.18);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, now + duration);

      osc2.frequency.setValueAtTime(baseFreq * 1.5, now);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 3.8, now + 0.34);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.6, now + duration);

      oscSub.frequency.setValueAtTime(baseFreq * 0.5, now);
      oscSub.frequency.exponentialRampToValueAtTime(baseFreq * 1.2, now + 0.35);
      oscSub.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + duration);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.exponentialRampToValueAtTime(1150, now + 0.35);
      filter.frequency.exponentialRampToValueAtTime(360, now + 0.95);
      filter.frequency.exponentialRampToValueAtTime(880, now + 1.18);
      filter.frequency.exponentialRampToValueAtTime(200, now + duration);
      filter.Q.value = 3.2;

      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(0.24, now + 0.08);
      masterGain.gain.setValueAtTime(0.22, now + 1.15);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      oscSub.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      oscSub.start(now);
      osc1.stop(now + duration);
      osc2.stop(now + duration);
      oscSub.stop(now + duration);

      setRevving(true);
      window.setTimeout(() => setRevving(false), 1650);
    } catch {
      // Ignore browser audio policy restrictions
    }
  }, []);

  // If the owner uploaded a custom MP4 intro video URL in /admin, render it cleanly
  if (settings.introVideoUrl && settings.introVideoUrl.trim().length > 4) {
    return (
      <div className="overflow-hidden rounded-3xl border border-[#e1e8e3] bg-white shadow-[0_24px_70px_rgba(2,48,22,0.14)]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="pm-emerald-gradient flex flex-col justify-between p-7 text-white lg:col-span-5 sm:p-9">
            <div>
              <img
                src="/images/prince-motors-logo-light.png"
                alt="Prince Motors"
                className="h-12 w-auto object-contain"
              />
              <h2 className="mt-5 font-serif text-3xl font-bold leading-tight sm:text-4xl">
                {settings.cinemaTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                {settings.cinemaSubtitle}
              </p>
            </div>
            <Link
              href="/vehicles"
              className="pm-gold-shimmer mt-6 inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold text-white"
            >
              Explore Showroom Inventory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="bg-[#023016] lg:col-span-7">
            <video
              src={settings.introVideoUrl}
              autoPlay
              muted
              loop
              playsInline
              controls
              className="h-full min-h-[300px] w-full object-cover"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#023016]/15 bg-white shadow-[0_26px_75px_rgba(2,48,22,0.15)]">
      {/* ====================================================================
          CLEAN 2-ZONE ARCHITECTURAL SPLIT:
          Left (Emerald Editorial & Specs) | Right (100% Unobstructed Car Photo)
         ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANEL (5 cols): 100% Crisp Readable Typography on Deep Logo Green */}
        <div className="pm-emerald-gradient relative flex flex-col justify-between p-6 text-left text-white sm:p-8 lg:col-span-5 lg:p-9">
          {/* Subtle Gold Vertical Accent Line separating Panel & Photo */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-[2px] bg-gradient-to-b from-transparent via-[#b08831]/75 to-transparent lg:block"
          />

          <div>
            {/* Brand Header inside Panel */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/prince-motors-logo-light.png"
                  alt="Prince Motors Crown"
                  className="h-10 w-auto object-contain"
                />
                <span className="rounded-full border border-[#b08831]/55 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-[#e2c069] uppercase">
                  {activeCar.category}
                </span>
              </div>

              <span className="text-xs font-bold text-white/60 tabular-nums">
                0{activeIndex + 1} / 0{SHOWCASE_CARS.length}
              </span>
            </div>

            {/* Animated Vehicle Copy (Zero overlap over car!) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCar.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className="mt-6"
              >
                <h2 className="font-serif text-3xl font-bold leading-[1.12] text-white sm:text-[36px]">
                  {activeCar.title}
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-white/82">
                  {activeCar.subtitle}
                </p>

                {/* Clean 3-Stat Telemetry Bar */}
                <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-2xl border border-white/15 bg-[#01210f]/60 p-3.5">
                  <div>
                    <span className="block text-[9.5px] font-bold tracking-[0.14em] text-[#e2c069] uppercase">
                      Output
                    </span>
                    <span className="mt-0.5 block text-sm font-extrabold text-white tabular-nums">
                      {activeCar.hp}
                    </span>
                  </div>
                  <div className="border-x border-white/15 px-2.5">
                    <span className="block text-[9.5px] font-bold tracking-[0.14em] text-[#e2c069] uppercase">
                      Powertrain
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-bold text-white">
                      {activeCar.engine}
                    </span>
                  </div>
                  <div className="pl-1">
                    <span className="block text-[9.5px] font-bold tracking-[0.14em] text-[#e2c069] uppercase">
                      Price
                    </span>
                    <span className="mt-0.5 block text-sm font-extrabold text-[#e2c069] tabular-nums">
                      {activeCar.price}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Primary Actions: Inspect + Interactive V8 Start Sound + Play/Pause */}
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Link
              href={`/inventory/${activeCar.slug}`}
              className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-extrabold text-white shadow-[0_10px_24px_rgba(176,136,49,0.38)] sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Inspect {activeCar.shortName}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => playV8EngineSound(activeCar.v8Pitch)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-xs font-bold transition ${
                revving
                  ? "border-[#e2c069] bg-[#b08831] text-white"
                  : "border-white/30 bg-white/10 text-white hover:border-[#e2c069] hover:text-[#e2c069]"
              }`}
              title="Hear synthesized V8 engine start"
            >
              {revving ? (
                <Volume2 className="h-4 w-4 animate-pulse" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#e2c069]" />
              )}
              <span>{revving ? "Revving..." : "Hear Engine"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause showcase rotation" : "Play showcase rotation"}
              title={isPlaying ? "Pause Auto-Switch" : "Resume Auto-Switch"}
              className="ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:border-[#e2c069] hover:text-[#e2c069]"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>
          </div>
        </div>

        {/* RIGHT PANEL (7 cols): 100% UNOBSTRUCTED CRYSTAL-CLEAR VEHICLE PHOTO */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f7f9f7] lg:col-span-7 lg:aspect-auto lg:min-h-[430px]">
          <AnimatePresence mode="wait">
            <motion.img
              key={activeCar.image}
              src={activeCar.image}
              alt={activeCar.title}
              initial={{ opacity: 0.25, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full object-cover object-center"
            />
          </AnimatePresence>

          {/* Subtle Left/Right Quick Arrows on Image Edges (zero obstruction on car!) */}
          <button
            type="button"
            onClick={prevCar}
            aria-label="Previous American Muscle vehicle"
            className="absolute left-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#023016]/75 text-white shadow-lg backdrop-blur-md transition hover:bg-[#b08831]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={nextCar}
            aria-label="Next American Muscle vehicle"
            className="absolute right-3.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#023016]/75 text-white shadow-lg backdrop-blur-md transition hover:bg-[#b08831]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* ====================================================================
          BOTTOM INTERACTIVE AMERICAN MUSCLE & F-SERIES SELECTOR BAR
         ==================================================================== */}
      <div className="border-t border-[#e1e8e3] bg-[#f7f9f7] px-3 py-3 sm:px-5">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {SHOWCASE_CARS.map((car, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={car.id}
                type="button"
                onClick={() => selectCar(idx)}
                className={`group/tab relative overflow-hidden rounded-xl border px-3 py-2.5 text-left transition ${
                  active
                    ? "border-[#b08831] bg-[#023016] text-white shadow-sm"
                    : "border-[#e1e8e3] bg-white text-[#023016] hover:border-[#b08831]/65 hover:bg-[#fbf6e9]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`truncate text-xs font-extrabold ${
                      active ? "text-white" : "text-[#023016]"
                    }`}
                  >
                    {car.shortName}
                  </span>
                  <span
                    className={`shrink-0 text-[10px] font-bold ${
                      active ? "text-[#e2c069]" : "text-[#b08831]"
                    }`}
                  >
                    {car.hp}
                  </span>
                </div>
                <span
                  className={`mt-0.5 block truncate text-[10.5px] ${
                    active ? "text-white/75" : "text-[#6b7d72]"
                  }`}
                >
                  {car.engine}
                </span>

                {/* Live Gold Progress Bar underneath Active Vehicle */}
                <div
                  className={`mt-2 h-[2.5px] w-full overflow-hidden rounded-full ${
                    active ? "bg-white/20" : "bg-[#e1e8e3]"
                  }`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#b08831] to-[#e2c069] transition-[width] duration-75"
                    style={{ width: active ? `${progress}%` : "0%" }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
