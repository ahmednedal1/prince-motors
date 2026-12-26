import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin/auth";
import { readLocalStore, writeLocalStore } from "@/lib/admin/store";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import { SEED_VEHICLES } from "@/lib/data/vehicles";
import type { Vehicle } from "@/types/vehicle";

function slugifyVehicle(year: number, make: string, model: string, suffix?: string) {
  const base = `${year}-${make}-${model}${suffix ? `-${suffix}` : ""}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base;
}

function vehicleToDbRow(v: Partial<Vehicle>) {
  const row: Record<string, unknown> = {};
  if (v.slug !== undefined) row.slug = v.slug;
  if (v.stockNumber !== undefined) row.stock_number = v.stockNumber;
  if (v.vin !== undefined) row.vin = v.vin;
  if (v.year !== undefined) row.year = Number(v.year);
  if (v.make !== undefined) row.make = v.make;
  if (v.model !== undefined) row.model = v.model;
  if (v.trim !== undefined) row.trim = v.trim;
  if (v.bodyStyle !== undefined) row.body_style = v.bodyStyle;
  if (v.price !== undefined) row.price = Number(v.price);
  if (v.originalPrice !== undefined)
    row.original_price = v.originalPrice ? Number(v.originalPrice) : null;
  if (v.mileage !== undefined) row.mileage = Number(v.mileage);
  if (v.exteriorColor !== undefined) row.exterior_color = v.exteriorColor;
  if (v.exteriorHex !== undefined) row.exterior_hex = v.exteriorHex;
  if (v.interiorColor !== undefined) row.interior_color = v.interiorColor;
  if (v.transmission !== undefined) row.transmission = v.transmission;
  if (v.drivetrain !== undefined) row.drivetrain = v.drivetrain;
  if (v.engine !== undefined) row.engine = v.engine;
  if (v.fuelType !== undefined) row.fuel_type = v.fuelType;
  if (v.doors !== undefined) row.doors = v.doors;
  if (v.cylinders !== undefined) row.cylinders = v.cylinders;
  if (v.featured !== undefined) row.featured = Boolean(v.featured);
  if (v.status !== undefined) row.status = v.status;
  if (v.carfaxClean !== undefined) row.carfax_clean = Boolean(v.carfaxClean);
  if (v.carfaxUrl !== undefined) row.carfax_url = v.carfaxUrl;
  if (v.oneOwner !== undefined) row.one_owner = Boolean(v.oneOwner);
  if (v.noAccidents !== undefined) row.no_accidents = Boolean(v.noAccidents);
  if (v.badges !== undefined) row.badges = v.badges;
  if (v.images !== undefined) row.images = v.images;
  if (v.description !== undefined) row.description = v.description;
  if (v.features !== undefined) row.features = v.features;
  if (v.model3dStyle !== undefined) row.model_3d_style = v.model3dStyle;
  return row;
}

function mapRowToVehicle(row: Record<string, unknown>): Vehicle {
  return {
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
    badges: Array.isArray(row.badges) ? (row.badges as string[]) : [],
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    description: String(row.description || ""),
    features:
      row.features && typeof row.features === "object"
        ? (row.features as Vehicle["features"])
        : SEED_VEHICLES[0].features,
    model3dStyle: (row.model_3d_style as Vehicle["model3dStyle"]) || "suv",
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function revalidateShowroom(slug?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/vehicles");
  revalidatePath("/test-drive");
  if (slug) revalidatePath(`/inventory/${slug}`);
}

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase!
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({
      ok: true,
      vehicles: (data || []).map((r) => mapRowToVehicle(r as Record<string, unknown>)),
    });
  }

  const store = await readLocalStore();
  return NextResponse.json({ ok: true, vehicles: store.vehicles });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Vehicle>;
    const year = Number(body.year) || 2024;
    const make = String(body.make || "").trim();
    const model = String(body.model || "").trim();
    if (!make || !model || !body.price) {
      return NextResponse.json(
        { ok: false, error: "Year, Make, Model, and Price are required." },
        { status: 400 }
      );
    }

    const randCode = Math.floor(1000 + Math.random() * 8999);
    const stockNumber = String(body.stockNumber || `PM-${randCode}`).trim();
    const vin = String(
      body.vin || `PM${year}${Math.random().toString(36).slice(2, 13).toUpperCase()}`
    )
      .trim()
      .toUpperCase();
    const slug =
      String(body.slug || "").trim() ||
      slugifyVehicle(year, make, model, String(randCode));

    const bodyStyle = (body.bodyStyle || "SUV / Crossover") as Vehicle["bodyStyle"];
    const model3dStyle: Vehicle["model3dStyle"] =
      bodyStyle === "Truck"
        ? "truck"
        : bodyStyle === "Sedan"
          ? "sedan"
          : bodyStyle === "Coupe"
            ? "coupe"
            : bodyStyle === "Minivan / Van"
              ? "van"
              : "suv";

    const newVehicle: Vehicle = {
      id: `pm-v-${Date.now()}`,
      slug,
      stockNumber,
      vin,
      year,
      make,
      model,
      trim: String(body.trim || "Certified Showroom Edition").trim(),
      bodyStyle,
      price: Number(body.price),
      originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
      mileage: Number(body.mileage || 0),
      exteriorColor: String(body.exteriorColor || "Pearl White").trim(),
      exteriorHex: String(body.exteriorHex || "#023016"),
      interiorColor: String(body.interiorColor || "Black Leather").trim(),
      transmission: String(body.transmission || "Automatic").trim(),
      drivetrain: String(body.drivetrain || "AWD").trim(),
      engine: String(body.engine || "Turbocharged").trim(),
      fuelType: String(body.fuelType || "Gasoline").trim(),
      doors: String(body.doors || "4-door"),
      cylinders: String(body.cylinders || "4 Cylinder"),
      featured: Boolean(body.featured ?? true),
      status: (body.status as Vehicle["status"]) || "available",
      carfaxClean: Boolean(body.carfaxClean ?? true),
      carfaxUrl: String(body.carfaxUrl || "#carfax-report"),
      oneOwner: Boolean(body.oneOwner ?? true),
      noAccidents: Boolean(body.noAccidents ?? true),
      badges:
        Array.isArray(body.badges) && body.badges.length > 0
          ? body.badges
          : ["CLEAN CARFAX", "NO ACCIDENTS"],
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/vehicles/ford-f150-raptor.jpg"],
      description:
        String(body.description || "").trim() ||
        `Inspected ${year} ${make} ${model} available at Prince Motors Mississauga with full Ontario CARFAX documentation.`,
      features: body.features || SEED_VEHICLES[0].features,
      model3dStyle: body.model3dStyle || model3dStyle,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      const { data, error } = await supabase!
        .from("vehicles")
        .insert(vehicleToDbRow(newVehicle))
        .select("*")
        .single();
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
      }
      const created = mapRowToVehicle(data as Record<string, unknown>);
      revalidateShowroom(created.slug);
      return NextResponse.json({ ok: true, vehicle: created });
    }

    const store = await readLocalStore();
    store.vehicles = [newVehicle, ...store.vehicles];
    await writeLocalStore(store);
    revalidateShowroom(newVehicle.slug);
    return NextResponse.json({ ok: true, vehicle: newVehicle });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to add vehicle." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<Vehicle> & { id?: string };
    if (!body.id) {
      return NextResponse.json(
        { ok: false, error: "Vehicle ID is required." },
        { status: 400 }
      );
    }

    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      const { data, error } = await supabase!
        .from("vehicles")
        .update(vehicleToDbRow(body))
        .eq("id", body.id)
        .select("*")
        .single();
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
      }
      const updated = mapRowToVehicle(data as Record<string, unknown>);
      revalidateShowroom(updated.slug);
      return NextResponse.json({ ok: true, vehicle: updated });
    }

    const store = await readLocalStore();
    const idx = store.vehicles.findIndex((v) => v.id === body.id);
    if (idx === -1) {
      return NextResponse.json(
        { ok: false, error: "Vehicle not found." },
        { status: 404 }
      );
    }

    const updated: Vehicle = {
      ...store.vehicles[idx],
      ...body,
      price: body.price !== undefined ? Number(body.price) : store.vehicles[idx].price,
      originalPrice:
        body.originalPrice !== undefined
          ? body.originalPrice
            ? Number(body.originalPrice)
            : null
          : store.vehicles[idx].originalPrice,
      mileage:
        body.mileage !== undefined
          ? Number(body.mileage)
          : store.vehicles[idx].mileage,
      year: body.year !== undefined ? Number(body.year) : store.vehicles[idx].year,
    };
    store.vehicles[idx] = updated;
    await writeLocalStore(store);
    revalidateShowroom(updated.slug);
    return NextResponse.json({ ok: true, vehicle: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to update vehicle." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { ok: false, error: "Vehicle ID is required." },
        { status: 400 }
      );
    }

    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      const { error } = await supabase!.from("vehicles").delete().eq("id", id);
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
      }
      revalidateShowroom();
      return NextResponse.json({ ok: true });
    }

    const store = await readLocalStore();
    const removed = store.vehicles.find((v) => v.id === id);
    store.vehicles = store.vehicles.filter((v) => v.id !== id);
    await writeLocalStore(store);
    revalidateShowroom(removed?.slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to delete vehicle." },
      { status: 500 }
    );
  }
}
