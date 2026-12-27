import { cache } from "react";
import { SEED_REVIEWS, SEED_VEHICLES } from "@/lib/data/vehicles";
import { SEED_MAINTENANCE_SERVICES } from "@/lib/data/maintenance";
import {
  DEFAULT_SITE_SETTINGS,
  readLocalStore,
} from "@/lib/admin/store";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { Review, Vehicle, VehicleFeatures } from "@/types/vehicle";
import type { SiteSettings } from "@/types/site";
import type { MaintenanceService } from "@/types/maintenance";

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
    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("vehicles")
          .select("*")
          .eq("status", "available")
          .order("featured", { ascending: false })
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          return (data as DbVehicleRow[]).map(mapDbVehicle);
        }
      }
    }

    const store = await readLocalStore();
    return store.vehicles.filter((v) => v.status === "available");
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
    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("reviews")
          .select("*")
          .eq("published", true)
          .order("sort_order", { ascending: true });

        if (!error && data && data.length > 0) {
          return (data as DbReviewRow[]).map((r) => ({
            id: r.id,
            authorName: r.author_name,
            city: r.city,
            vehiclePurchased: r.vehicle_purchased,
            rating: r.rating,
            quote: r.quote,
            source: r.source,
          }));
        }
      }
    }

    const store = await readLocalStore();
    return store.reviews.filter((r) => r.published !== false);
  } catch {
    return SEED_REVIEWS;
  }
});

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      if (supabase) {
        const { data } = await supabase
          .from("site_settings")
          .select("*")
          .eq("id", "default")
          .maybeSingle();

        if (data) {
          return {
            ...DEFAULT_SITE_SETTINGS,
            dealershipName:
              data.dealership_name || DEFAULT_SITE_SETTINGS.dealershipName,
            legalName: data.legal_name || DEFAULT_SITE_SETTINGS.legalName,
            tagline: data.tagline || DEFAULT_SITE_SETTINGS.tagline,
            phone: data.phone || DEFAULT_SITE_SETTINGS.phone,
            email: data.email || DEFAULT_SITE_SETTINGS.email,
            addressLine1:
              data.address_line1 || DEFAULT_SITE_SETTINGS.addressLine1,
            city: data.city || DEFAULT_SITE_SETTINGS.city,
            province: data.province || DEFAULT_SITE_SETTINGS.province,
            postalCode: data.postal_code || DEFAULT_SITE_SETTINGS.postalCode,
            mapsDirectionsUrl:
              data.maps_directions_url ||
              DEFAULT_SITE_SETTINGS.mapsDirectionsUrl,
            mapsEmbedUrl:
              data.maps_embed_url || DEFAULT_SITE_SETTINGS.mapsEmbedUrl,
            instagramUrl:
              data.instagram_url || DEFAULT_SITE_SETTINGS.instagramUrl,
            facebookUrl: data.facebook_url || DEFAULT_SITE_SETTINGS.facebookUrl,
            hours:
              Array.isArray(data.hours) && data.hours.length === 7
                ? data.hours
                : DEFAULT_SITE_SETTINGS.hours,
            heroEyebrow:
              data.hero_eyebrow || DEFAULT_SITE_SETTINGS.heroEyebrow,
            heroHeadline:
              data.hero_headline || DEFAULT_SITE_SETTINGS.heroHeadline,
            heroHeadlineAccent:
              data.hero_headline_accent ||
              DEFAULT_SITE_SETTINGS.heroHeadlineAccent,
            heroSubheadline:
              data.hero_subheadline || DEFAULT_SITE_SETTINGS.heroSubheadline,
            introVideoUrl: data.intro_video_url || "",
            cinemaTitle:
              data.cinema_title || DEFAULT_SITE_SETTINGS.cinemaTitle,
            cinemaSubtitle:
              data.cinema_subtitle || DEFAULT_SITE_SETTINGS.cinemaSubtitle,
            cinemaScenes:
              Array.isArray(data.cinema_scenes) && data.cinema_scenes.length > 0
                ? data.cinema_scenes
                : DEFAULT_SITE_SETTINGS.cinemaScenes,
            fseriesHeadline:
              data.fseries_headline || DEFAULT_SITE_SETTINGS.fseriesHeadline,
            fseriesSubheadline:
              data.fseries_subheadline ||
              DEFAULT_SITE_SETTINGS.fseriesSubheadline,
            aboutHeadline:
              data.about_headline || DEFAULT_SITE_SETTINGS.aboutHeadline,
            aboutBody1: data.about_body_1 || DEFAULT_SITE_SETTINGS.aboutBody1,
            aboutBody2: data.about_body_2 || DEFAULT_SITE_SETTINGS.aboutBody2,
            ontarioHstRate: Number(
              data.ontario_hst_rate ?? DEFAULT_SITE_SETTINGS.ontarioHstRate
            ),
            defaultApr: Number(
              data.default_apr ?? DEFAULT_SITE_SETTINGS.defaultApr
            ),
            defaultTermMonths: Number(
              data.default_term_months ??
                DEFAULT_SITE_SETTINGS.defaultTermMonths
            ),
          };
        }
      }
    }

    const store = await readLocalStore();
    return store.settings;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
});

export const getMaintenanceServices = cache(
  async (): Promise<MaintenanceService[]> => {
    try {
      if (isSupabaseServerConfigured()) {
        const supabase = await getSupabaseServerClient();
        if (supabase) {
          const { data, error } = await supabase
            .from("maintenance_services")
            .select("*")
            .eq("active", true)
            .order("sort_order", { ascending: true });
          if (!error && data && data.length > 0) {
            return data.map((r) => ({
              id: r.id,
              number: r.number,
              slug: r.slug,
              title: r.title,
              pricingTitle: r.pricing_title,
              category: r.category,
              priceDisplay: r.price_display,
              basePrice: Number(r.base_price),
              priceType: r.price_type,
              priceNote: r.price_note,
              description: r.description,
              whenToBook: r.when_to_book,
              whatToExpect: Array.isArray(r.what_to_expect)
                ? r.what_to_expect
                : [],
              active: r.active,
              sortOrder: r.sort_order,
            }));
          }
        }
      }

      const store = await readLocalStore();
      return store.maintenanceServices.filter((s) => s.active !== false);
    } catch {
      return SEED_MAINTENANCE_SERVICES;
    }
  }
);
