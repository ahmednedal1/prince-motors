import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin/auth";
import { readLocalStore, writeLocalStore } from "@/lib/admin/store";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase!
      .from("reviews")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({
      ok: true,
      reviews: (data || []).map((r) => ({
        id: r.id,
        authorName: r.author_name,
        city: r.city,
        vehiclePurchased: r.vehicle_purchased,
        rating: r.rating,
        quote: r.quote,
        source: r.source,
        published: r.published,
      })),
    });
  }

  const store = await readLocalStore();
  return NextResponse.json({ ok: true, reviews: store.reviews });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const review = {
    id: `rev-${Date.now()}`,
    authorName: String(body.authorName || "").trim(),
    city: String(body.city || "Mississauga, ON").trim(),
    vehiclePurchased: String(body.vehiclePurchased || "Prince Motors Vehicle").trim(),
    rating: Math.min(5, Math.max(1, Number(body.rating || 5))),
    quote: String(body.quote || "").trim(),
    source: String(body.source || "Google Review").trim(),
    published: Boolean(body.published ?? true),
  };

  if (!review.authorName || !review.quote) {
    return NextResponse.json(
      { ok: false, error: "Author name and quote are required." },
      { status: 400 }
    );
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase!
      .from("reviews")
      .insert({
        author_name: review.authorName,
        city: review.city,
        vehicle_purchased: review.vehiclePurchased,
        rating: review.rating,
        quote: review.quote,
        source: review.source,
        published: review.published,
      })
      .select("*")
      .single();
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
    }
    revalidatePath("/");
    return NextResponse.json({
      ok: true,
      review: {
        id: data.id,
        authorName: data.author_name,
        city: data.city,
        vehiclePurchased: data.vehicle_purchased,
        rating: data.rating,
        quote: data.quote,
        source: data.source,
        published: data.published,
      },
    });
  }

  const store = await readLocalStore();
  store.reviews = [review, ...store.reviews];
  await writeLocalStore(store);
  revalidatePath("/");
  return NextResponse.json({ ok: true, review });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ ok: false, error: "Review ID required." }, { status: 400 });
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const updates: Record<string, unknown> = {};
    if (body.authorName !== undefined) updates.author_name = body.authorName;
    if (body.city !== undefined) updates.city = body.city;
    if (body.vehiclePurchased !== undefined) updates.vehicle_purchased = body.vehiclePurchased;
    if (body.rating !== undefined) updates.rating = Number(body.rating);
    if (body.quote !== undefined) updates.quote = body.quote;
    if (body.source !== undefined) updates.source = body.source;
    if (body.published !== undefined) updates.published = Boolean(body.published);

    const { error } = await supabase!
      .from("reviews")
      .update(updates)
      .eq("id", body.id);
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
    }
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  }

  const store = await readLocalStore();
  const idx = store.reviews.findIndex((r) => r.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, error: "Review not found." }, { status: 404 });
  }
  store.reviews[idx] = { ...store.reviews[idx], ...body };
  await writeLocalStore(store);
  revalidatePath("/");
  return NextResponse.json({ ok: true, review: store.reviews[idx] });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "Review ID required." }, { status: 400 });
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase!.from("reviews").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
    }
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  }

  const store = await readLocalStore();
  store.reviews = store.reviews.filter((r) => r.id !== id);
  await writeLocalStore(store);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
