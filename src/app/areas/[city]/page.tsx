import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { DEALERSHIP } from "@/lib/dealership";
import { getFeaturedVehicles } from "@/lib/supabase/repository";
import { VehicleCard } from "@/components/vehicles/VehicleCard";

const ALL_CITIES = [
  ...DEALERSHIP.gtaCitiesNearYou,
  ...DEALERSHIP.gtaCitiesExtended,
];

function formatCityName(slug: string): string {
  const found = ALL_CITIES.find((c) => c.slug === slug.toLowerCase());
  if (found) return found.name;
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateStaticParams() {
  const seen = new Set<string>();
  return ALL_CITIES.filter((c) => {
    if (seen.has(c.slug)) return false;
    seen.add(c.slug);
    return true;
  }).map((c) => ({ city: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city } = await params;
  const cityName = formatCityName(city);
  return {
    title: `Used Luxury & Certified Cars Near ${cityName}, ON`,
    description: `Shop Prince Motors' inspected pre-owned SUVs, sedans, and coupes serving ${cityName} and the Greater Toronto Area with fast Ontario financing.`,
  };
}

export default async function AreaCityPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city } = await params;
  const cityName = formatCityName(city);
  const vehicles = (await getFeaturedVehicles()).slice(0, 8);

  return (
    <div className="bg-white">
      <section className="pm-emerald-gradient border-b border-[#b08831]/40 py-14 text-white">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b08831]/50 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#e2c069] uppercase">
            <MapPin className="h-3.5 w-3.5" />
            Serving {cityName}, Ontario
          </span>
          <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">
            Used &amp; Luxury Cars Near {cityName}, ON
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] text-white/82">
            Just minutes from {cityName}, Prince Motors in Mississauga offers 150-point inspected SUVs, sedans, trucks, and EVs with fast 2-minute Ontario financing and top-dollar trade-ins.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/vehicles"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-bold text-[#023016]"
            >
              Browse Full Inventory
              <ArrowRight className="h-4 w-4 text-[#b08831]" />
            </Link>
            <Link
              href="/financing"
              className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-extrabold text-white"
            >
              <Sparkles className="h-4 w-4" />
              Get Pre-Approved
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold tracking-[0.18em] text-[#b08831] uppercase">
              Ready for {cityName} Delivery
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#023016]">
              Featured Showroom Vehicles
            </h2>
          </div>
          <Link
            href="/vehicles"
            className="text-sm font-bold text-[#023016] hover:text-[#b08831]"
          >
            View All →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {vehicles.map((v, i) => (
            <VehicleCard key={v.id} vehicle={v} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
