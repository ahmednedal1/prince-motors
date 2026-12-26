import { NextResponse } from "next/server";
import {
  clearLocalAdminSessionCookie,
  createLocalAdminSessionCookie,
  getAdminSession,
  getLocalOwnerCredentials,
} from "@/lib/admin/auth";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json(session);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json(
          { ok: false, error: "Supabase client unavailable." },
          { status: 500 }
        );
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return NextResponse.json(
          { ok: false, error: error?.message || "Invalid credentials." },
          { status: 401 }
        );
      }

      const isAdmin =
        data.user.app_metadata?.role === "admin" ||
        (process.env.ADMIN_OWNER_EMAIL &&
          data.user.email?.toLowerCase() ===
            process.env.ADMIN_OWNER_EMAIL.toLowerCase());

      if (!isAdmin) {
        await supabase.auth.signOut();
        return NextResponse.json(
          {
            ok: false,
            error:
              "This account does not have owner admin privileges (app_metadata.role = 'admin').",
          },
          { status: 403 }
        );
      }

      return NextResponse.json({
        ok: true,
        email: data.user.email,
        mode: "supabase",
      });
    }

    // Local Owner Studio authentication (before Supabase env vars are set)
    const creds = getLocalOwnerCredentials();
    if (
      email !== creds.email.toLowerCase() ||
      password !== creds.password
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid owner email or password." },
        { status: 401 }
      );
    }

    await createLocalAdminSessionCookie(email);
    return NextResponse.json({ ok: true, email, mode: "local" });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Sign-in failed.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    await supabase?.auth.signOut();
  }
  await clearLocalAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
