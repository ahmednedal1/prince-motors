import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin/auth";
import {
  DEFAULT_SITE_SETTINGS,
  readLocalStore,
  writeLocalStore,
} from "@/lib/admin/store";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { SiteSettings } from "@/types/site";

function settingsToDbRow(s: SiteSettings) {
  return {
    id: "default",
    dealership_name: s.dealershipName,
    legal_name: s.legalName,
    tagline: s.tagline,
    phone: s.phone,
    email: s.email,
    address_line1: s.addressLine1,
    city: s.city,
    province: s.province,
    postal_code: s.postalCode,
    maps_directions_url: s.mapsDirectionsUrl,
    maps_embed_url: s.mapsEmbedUrl,
    instagram_url: s.instagramUrl,
    facebook_url: s.facebookUrl,
    hours: s.hours,
    hero_eyebrow: s.heroEyebrow,
    hero_headline: s.heroHeadline,
    hero_headline_accent: s.heroHeadlineAccent,
    hero_subheadline: s.heroSubheadline,
    intro_video_url: s.introVideoUrl,
    cinema_title: s.cinemaTitle,
    cinema_subtitle: s.cinemaSubtitle,
    cinema_scenes: s.cinemaScenes,
    fseries_headline: s.fseriesHeadline,
    fseries_subheadline: s.fseriesSubheadline,
    about_headline: s.aboutHeadline,
    about_body_1: s.aboutBody1,
    about_body_2: s.aboutBody2,
    ontario_hst_rate: Number(s.ontarioHstRate),
    default_apr: Number(s.defaultApr),
    default_term_months: Number(s.defaultTermMonths),
  };
}

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    const { data } = await supabase!
      .from("site_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();
    if (data) {
      return NextResponse.json({
        ok: true,
        settings: {
          ...DEFAULT_SITE_SETTINGS,
          dealershipName: data.dealership_name || DEFAULT_SITE_SETTINGS.dealershipName,
          legalName: data.legal_name || DEFAULT_SITE_SETTINGS.legalName,
          tagline: data.tagline || DEFAULT_SITE_SETTINGS.tagline,
          phone: data.phone || DEFAULT_SITE_SETTINGS.phone,
          email: data.email || DEFAULT_SITE_SETTINGS.email,
          addressLine1: data.address_line1 || DEFAULT_SITE_SETTINGS.addressLine1,
          city: data.city || DEFAULT_SITE_SETTINGS.city,
          province: data.province || DEFAULT_SITE_SETTINGS.province,
          postalCode: data.postal_code || DEFAULT_SITE_SETTINGS.postalCode,
          mapsDirectionsUrl: data.maps_directions_url || DEFAULT_SITE_SETTINGS.mapsDirectionsUrl,
          mapsEmbedUrl: data.maps_embed_url || DEFAULT_SITE_SETTINGS.mapsEmbedUrl,
          instagramUrl: data.instagram_url || DEFAULT_SITE_SETTINGS.instagramUrl,
          facebookUrl: data.facebook_url || DEFAULT_SITE_SETTINGS.facebookUrl,
          hours:
            Array.isArray(data.hours) && data.hours.length === 7
              ? data.hours
              : DEFAULT_SITE_SETTINGS.hours,
          heroEyebrow: data.hero_eyebrow || DEFAULT_SITE_SETTINGS.heroEyebrow,
          heroHeadline: data.hero_headline || DEFAULT_SITE_SETTINGS.heroHeadline,
          heroHeadlineAccent:
            data.hero_headline_accent || DEFAULT_SITE_SETTINGS.heroHeadlineAccent,
          heroSubheadline:
            data.hero_subheadline || DEFAULT_SITE_SETTINGS.heroSubheadline,
          introVideoUrl: data.intro_video_url || "",
          cinemaTitle: data.cinema_title || DEFAULT_SITE_SETTINGS.cinemaTitle,
          cinemaSubtitle:
            data.cinema_subtitle || DEFAULT_SITE_SETTINGS.cinemaSubtitle,
          cinemaScenes:
            Array.isArray(data.cinema_scenes) && data.cinema_scenes.length > 0
              ? data.cinema_scenes
              : DEFAULT_SITE_SETTINGS.cinemaScenes,
          fseriesHeadline:
            data.fseries_headline || DEFAULT_SITE_SETTINGS.fseriesHeadline,
          fseriesSubheadline:
            data.fseries_subheadline || DEFAULT_SITE_SETTINGS.fseriesSubheadline,
          aboutHeadline: data.about_headline || DEFAULT_SITE_SETTINGS.aboutHeadline,
          aboutBody1: data.about_body_1 || DEFAULT_SITE_SETTINGS.aboutBody1,
          aboutBody2: data.about_body_2 || DEFAULT_SITE_SETTINGS.aboutBody2,
          ontarioHstRate: Number(
            data.ontario_hst_rate ?? DEFAULT_SITE_SETTINGS.ontarioHstRate
          ),
          defaultApr: Number(data.default_apr ?? DEFAULT_SITE_SETTINGS.defaultApr),
          defaultTermMonths: Number(
            data.default_term_months ?? DEFAULT_SITE_SETTINGS.defaultTermMonths
          ),
        } satisfies SiteSettings,
      });
    }
  }

  const store = await readLocalStore();
  return NextResponse.json({ ok: true, settings: store.settings });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const incoming = (await request.json()) as Partial<SiteSettings>;
    const store = await readLocalStore();
    const merged: SiteSettings = {
      ...DEFAULT_SITE_SETTINGS,
      ...store.settings,
      ...incoming,
      ontarioHstRate: Number(
        incoming.ontarioHstRate ?? store.settings.ontarioHstRate
      ),
      defaultApr: Number(incoming.defaultApr ?? store.settings.defaultApr),
      defaultTermMonths: Number(
        incoming.defaultTermMonths ?? store.settings.defaultTermMonths
      ),
    };

    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      const { error } = await supabase!
        .from("site_settings")
        .upsert(settingsToDbRow(merged), { onConflict: "id" });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
      }
    } else {
      store.settings = merged;
      await writeLocalStore(store);
    }

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, settings: merged });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to save settings." },
      { status: 500 }
    );
  }
}
