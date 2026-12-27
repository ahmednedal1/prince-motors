import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import {
  readLocalStore,
  updateLocalLeadStatus,
  writeLocalStore,
} from "@/lib/admin/store";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { AdminLead, LeadCategory, LeadStatus } from "@/types/site";

const CATEGORY_TO_TABLE: Record<LeadCategory, string> = {
  vehicle_inquiry: "vehicle_inquiries",
  financing_application: "financing_applications",
  sell_car: "sell_car_requests",
  test_drive: "test_drive_bookings",
  service_booking: "service_bookings",
  contact: "contact_messages",
};

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const [inq, fin, sell, td, srv, msg] = await Promise.all([
      supabase!.from("vehicle_inquiries").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("financing_applications").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("sell_car_requests").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("test_drive_bookings").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("service_bookings").select("*").order("created_at", { ascending: false }).limit(50),
      supabase!.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(50),
    ]);

    const leads: AdminLead[] = [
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
        summary: `${r.desired_vehicle || r.vehicle_type} • ${r.monthly_budget} • ${r.credit_score_band}`,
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
        summary: `Sell/Trade: ${r.year} ${r.make} ${r.model} (${r.mileage} km)`,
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
        summary: `Test Drive: ${r.vehicle_title} on ${r.preferred_date} (${r.preferred_time})`,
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
        summary: `Service: ${Array.isArray(r.selected_services) ? r.selected_services.join(", ") : "Maintenance"} — ${r.vehicle_year || ""} ${r.vehicle_make} ${r.vehicle_model}`.trim(),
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
        summary: r.subject || "General Contact",
        details: r,
        status: (r.status || "new") as LeadStatus,
        internalNotes: r.internal_notes || "",
        createdAt: r.created_at,
      })),
    ].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ ok: true, leads });
  }

  const store = await readLocalStore();
  return NextResponse.json({ ok: true, leads: store.leads });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const id = String(body.id || "");
  const category = body.category as LeadCategory;
  const status = (body.status || "contacted") as LeadStatus;
  const internalNotes =
    body.internalNotes !== undefined ? String(body.internalNotes) : undefined;

  if (!id || !category) {
    return NextResponse.json(
      { ok: false, error: "Lead ID and category are required." },
      { status: 400 }
    );
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const table = CATEGORY_TO_TABLE[category];
    const updates: Record<string, unknown> = { status };
    if (internalNotes !== undefined) updates.internal_notes = internalNotes;
    const { error } = await supabase!.from(table).update(updates).eq("id", id);
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
    }
    return NextResponse.json({ ok: true });
  }

  const updated = await updateLocalLeadStatus(id, status, internalNotes);
  if (!updated) {
    return NextResponse.json({ ok: false, error: "Lead not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, lead: updated });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const category = searchParams.get("category") as LeadCategory | null;
  if (!id) {
    return NextResponse.json({ ok: false, error: "Lead ID required." }, { status: 400 });
  }

  if (isSupabaseServerConfigured() && category && CATEGORY_TO_TABLE[category]) {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase!
      .from(CATEGORY_TO_TABLE[category])
      .delete()
      .eq("id", id);
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
    }
    return NextResponse.json({ ok: true });
  }

  const store = await readLocalStore();
  store.leads = store.leads.filter((l) => l.id !== id);
  await writeLocalStore(store);
  return NextResponse.json({ ok: true });
}
