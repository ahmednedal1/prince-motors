import React from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdminSession } from "@/lib/admin/auth";
import { readLocalStore } from "@/lib/admin/store";
import { getSiteSettings } from "@/lib/supabase/repository";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { SEED_VEHICLES } from "@/lib/data/vehicles";
import { AdminStudioClient } from "@/components/admin/AdminStudioClient";
import type { AdminLead, LeadStatus } from "@/types/site";
import type { Vehicle } from "@/types/vehicle";
import type { MaintenanceService } from "@/types/maintenance";
import { SEED_MAINTENANCE_SERVICES } from "@/lib/data/maintenance";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Admin Studio",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    redirect("/admin/login");
  }

  let vehicles: Vehicle[] = [];
  let reviews: {
    id: string;
    authorName: string;
    city: string;
    vehiclePurchased: string;
    rating: number;
    quote: string;
    source: string;
    published?: boolean;
  }[] = [];
  let leads: AdminLead[] = [];
  let maintenanceServices: MaintenanceService[] = SEED_MAINTENANCE_SERVICES;
  const settings = await getSiteSettings();

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const [vRes, rRes, mRes, inq, fin, sell, td, srv, msg] = await Promise.all([
      supabase!.from("vehicles").select("*").order("created_at", { ascending: false }),
      supabase!.from("reviews").select("*").order("sort_order", { ascending: true }),
      supabase!.from("maintenance_services").select("*").order("sort_order", { ascending: true }),
      supabase!.from("vehicle_inquiries").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("financing_applications").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("sell_car_requests").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("test_drive_bookings").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("service_bookings").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(50),
    ]);

    if (mRes.data && mRes.data.length > 0) {
      maintenanceServices = mRes.data.map((r) => ({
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
        whatToExpect: Array.isArray(r.what_to_expect) ? r.what_to_expect : [],
        active: r.active,
        sortOrder: r.sort_order,
      }));
    }

    vehicles = (vRes.data || []).map((row) => ({
      id: String(row.id),
      slug: String(row.slug),
      stockNumber: String(row.stock_number),
      vin: String(row.vin),
      year: Number(row.year),
      make: String(row.make),
      model: String(row.model),
      trim: String(row.trim || ""),
      bodyStyle: row.body_style as Vehicle["bodyStyle"],
      price: Number(row.price),
      originalPrice: row.original_price ? Number(row.original_price) : null,
      mileage: Number(row.mileage),
      exteriorColor: String(row.exterior_color || ""),
      exteriorHex: String(row.exterior_hex || "#023016"),
      interiorColor: String(row.interior_color || "Obsidian Leather"),
      transmission: String(row.transmission || "Automatic"),
      drivetrain: String(row.drivetrain || "AWD"),
      engine: String(row.engine || ""),
      fuelType: String(row.fuel_type || "Gasoline"),
      doors: String(row.doors || "4-door"),
      cylinders: String(row.cylinders || "4 Cylinder"),
      featured: Boolean(row.featured),
      status: (row.status as Vehicle["status"]) || "available",
      carfaxClean: Boolean(row.carfax_clean ?? true),
      carfaxUrl: String(row.carfax_url || "#carfax-report"),
      oneOwner: Boolean(row.one_owner),
      noAccidents: Boolean(row.no_accidents ?? true),
      badges: Array.isArray(row.badges) ? row.badges : [],
      images: Array.isArray(row.images) ? row.images : [],
      description: String(row.description || ""),
      features:
        row.features && Object.keys(row.features).length > 0
          ? row.features
          : SEED_VEHICLES[0].features,
      model3dStyle: (row.model_3d_style as Vehicle["model3dStyle"]) || "suv",
      createdAt: String(row.created_at),
    }));

    reviews = (rRes.data || []).map((r) => ({
      id: r.id,
      authorName: r.author_name,
      city: r.city,
      vehiclePurchased: r.vehicle_purchased,
      rating: r.rating,
      quote: r.quote,
      source: r.source,
      published: r.published,
    }));

    leads = [
      ...(inq.data || []).map((r) => ({
        id: r.id,
        category: "vehicle_inquiry" as const,
        name: r.full_name,
        email: r.email,
        phone: r.phone,
        summary: `${r.vehicle_title} (${r.vehicle_stock || "Stock"})`,
        details: r,
        status: (r.status || "new") as LeadStatus,
        internalNotes: r.internal_notes || "",
        createdAt: r.created_at,
      })),
      ...(fin.data || []).map((r) => ({
        id: r.id,
        category: "financing_application" as const,
        name: `${r.first_name} ${r.last_name}`.trim(),
        email: r.email,
        phone: r.phone,
        summary: `${r.desired_vehicle || r.vehicle_type} • ${r.monthly_budget}`,
        details: r,
        status: (r.status || "new") as LeadStatus,
        internalNotes: r.internal_notes || "",
        createdAt: r.created_at,
      })),
      ...(sell.data || []).map((r) => ({
        id: r.id,
        category: "sell_car" as const,
        name: r.full_name,
        email: r.email,
        phone: r.phone,
        summary: `Sell/Trade: ${r.year} ${r.make} ${r.model}`,
        details: r,
        status: (r.status || "new") as LeadStatus,
        internalNotes: r.internal_notes || "",
        createdAt: r.created_at,
      })),
      ...(td.data || []).map((r) => ({
        id: r.id,
        category: "test_drive" as const,
        name: r.full_name,
        email: r.email,
        phone: r.phone,
        summary: `Test Drive: ${r.vehicle_title} (${r.preferred_date})`,
        details: r,
        status: (r.status || "new") as LeadStatus,
        internalNotes: r.internal_notes || "",
        createdAt: r.created_at,
      })),
      ...(srv.data || []).map((r) => ({
        id: r.id,
        category: "service_booking" as const,
        name: r.full_name,
        email: r.email,
        phone: r.phone,
        summary: `Service: ${Array.isArray(r.selected_services) ? r.selected_services.join(", ") : "Maintenance"}`,
        details: r,
        status: (r.status || "new") as LeadStatus,
        internalNotes: r.internal_notes || "",
        createdAt: r.created_at,
      })),
      ...(msg.data || []).map((r) => ({
        id: r.id,
        category: "contact" as const,
        name: r.full_name,
        email: r.email,
        phone: r.phone,
        summary: r.subject || "Contact Message",
        details: r,
        status: (r.status || "new") as LeadStatus,
        internalNotes: r.internal_notes || "",
        createdAt: r.created_at,
      })),
    ].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } else {
    const local = await readLocalStore();
    vehicles = local.vehicles;
    reviews = local.reviews;
    leads = local.leads;
    maintenanceServices = local.maintenanceServices;
  }

  return (
    <AdminStudioClient
      ownerEmail={session.email || "owner@princemotors.ca"}
      storageMode={session.mode}
      initialVehicles={vehicles}
      initialSettings={settings}
      initialReviews={reviews}
      initialLeads={leads}
      initialMaintenanceServices={maintenanceServices}
    />
  );
}
