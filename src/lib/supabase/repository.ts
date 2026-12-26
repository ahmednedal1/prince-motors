import { cache } from "react";
import { SEED_REVIEWS, SEED_VEHICLES } from "@/lib/data/vehicles";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Review, Vehicle, VehicleFeatures } from "@/types/vehicle";

interface DbVehicleRow {
  id: string;
  slug: string;
  stock_number: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  body_style: Vehicle["bodyStyle"];
  price: number;
  original_price: number | null;
  mileage: number;
  exterior_color: string;
  exterior_hex: string;
  interior_color: string;
  transmission: string;
  drivetrain: string;
  engine: string;
  fuel_type: string;
  doors: string;
  cylinders: string;
  featured: boolean;
  status: Vehicle["status"];
  carfax_clean: boolean;
  carfax_url: string | null;
  one_owner: boolean;
  no_accidents: boolean;
  badges: string[] | null;
  images: string[] | null;
  description: string;
  features: VehicleFeatures | null;
  model_3d_style: Vehicle["model3dStyle"];
  created_at: string;
}

interface DbReviewRow {
  id: string;
  author_name: string;
  city: string;
  vehicle_purchased: string;
  rating: number;
  quote: string;
  source: string;
}

function mapDbVehicle(row: DbVehicleRow): Vehicle {
  return {
    id: row.id,
    slug: row.slug,
    stockNumber: row.stock_number,
    vin: row.vin,
    year: row.year,
    make: row.make,
    model: row.model,
    trim: row.trim,
    bodyStyle: row.body_style,
    price: row.price,
    originalPrice: row.original_price,
    mileage: row.mileage,
    exteriorColor: row.exterior_color,
    exteriorHex: row.exterior_hex || "#023016",
    interiorColor: row.interior_color || "Obsidian Leather",
    transmission: row.transmission,
    drivetrain: row.drivetrain,
    engine: row.engine,
    fuelType: row.fuel_type,
    doors: row.doors,
    cylinders: row.cylinders,
    featured: row.featured,
    status: row.status,
    carfaxClean: row.carfax_clean,
    carfaxUrl: row.carfax_url || "#carfax-report",
    oneOwner: row.one_owner,
    noAccidents: row.no_accidents,
    badges: Array.isArray(row.badges) ? row.badges : [],
    images: Array.isArray(row.images) ? row.images : [],
    description: row.description,
    features:
      row.features && Object.keys(row.features).length > 0
        ? row.features
        : SEED_VEHICLES[0].features,
    model3dStyle: row.model_3d_style || "suv",
    createdAt: row.created_at,
  };
}

export const getAllVehicles = cache(async (): Promise<Vehicle[]> => {
  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return SEED_VEHICLES;

    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("status", "available")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return SEED_VEHICLES;
    }

    return (data as DbVehicleRow[]).map(mapDbVehicle);
  } catch {
    return SEED_VEHICLES;
  }
});

export const getFeaturedVehicles = cache(async (): Promise<Vehicle[]> => {
  const all = await getAllVehicles();
  const featured = all.filter((v) => v.featured);
  return featured.length > 0 ? featured : all.slice(0, 12);
});

export const getVehicleBySlug = cache(
  async (slug: string): Promise<Vehicle | null> => {
    const all = await getAllVehicles();
    return all.find((v) => v.slug === slug) ?? null;
  }
);

export const getSimilarVehicles = cache(
  async (vehicle: Vehicle, limit = 4): Promise<Vehicle[]> => {
    const all = await getAllVehicles();
    const others = all.filter((v) => v.id !== vehicle.id);
    const sameStyle = others.filter((v) => v.bodyStyle === vehicle.bodyStyle);
    const rest = others.filter((v) => v.bodyStyle !== vehicle.bodyStyle);
    return [...sameStyle, ...rest].slice(0, limit);
  }
);

export const getPublishedReviews = cache(async (): Promise<Review[]> => {
  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return SEED_REVIEWS;

    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return SEED_REVIEWS;
    }

    return (data as DbReviewRow[]).map((r) => ({
      id: r.id,
      authorName: r.author_name,
      city: r.city,
      vehiclePurchased: r.vehicle_purchased,
      rating: r.rating,
      quote: r.quote,
      source: r.source,
    }));
  } catch {
    return SEED_REVIEWS;
  }
});
