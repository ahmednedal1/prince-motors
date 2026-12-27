import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin/auth";
import { readLocalStore, writeLocalStore } from "@/lib/admin/store";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { MaintenanceService } from "@/types/maintenance";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase!
      .from("maintenance_services")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!error && data && data.length > 0) {
      return NextResponse.json({
        ok: true,
        services: data.map((r) => ({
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
        })),
      });
    }
  }

  const store = await readLocalStore();
  return NextResponse.json({ ok: true, services: store.maintenanceServices });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<MaintenanceService> & {
      id?: string;
    };
    if (!body.id) {
      return NextResponse.json(
        { ok: false, error: "Service ID is required." },
        { status: 400 }
      );
    }

    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      const updates: Record<string, unknown> = {};
      if (body.title !== undefined) updates.title = body.title;
      if (body.pricingTitle !== undefined) updates.pricing_title = body.pricingTitle;
      if (body.priceDisplay !== undefined) updates.price_display = body.priceDisplay;
      if (body.basePrice !== undefined) updates.base_price = Number(body.basePrice);
      if (body.priceType !== undefined) updates.price_type = body.priceType;
      if (body.priceNote !== undefined) updates.price_note = body.priceNote;
      if (body.description !== undefined) updates.description = body.description;
      if (body.whenToBook !== undefined) updates.when_to_book = body.whenToBook;
      if (body.whatToExpect !== undefined) updates.what_to_expect = body.whatToExpect;
      if (body.active !== undefined) updates.active = Boolean(body.active);

      const { error } = await supabase!
        .from("maintenance_services")
        .update(updates)
        .eq("id", body.id);
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
      }
      revalidatePath("/", "layout");
      revalidatePath("/maintenance");
      return NextResponse.json({ ok: true });
    }

    const store = await readLocalStore();
    const idx = store.maintenanceServices.findIndex((s) => s.id === body.id);
    if (idx === -1) {
      return NextResponse.json(
        { ok: false, error: "Service not found." },
        { status: 404 }
      );
    }
    store.maintenanceServices[idx] = {
      ...store.maintenanceServices[idx],
      ...body,
      basePrice:
        body.basePrice !== undefined
          ? Number(body.basePrice)
          : store.maintenanceServices[idx].basePrice,
    };
    await writeLocalStore(store);
    revalidatePath("/", "layout");
    revalidatePath("/maintenance");
    return NextResponse.json({
      ok: true,
      service: store.maintenanceServices[idx],
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to update service." },
      { status: 500 }
    );
  }
}
