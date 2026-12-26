import { cookies } from "next/headers";
import crypto from "crypto";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

const ADMIN_COOKIE_NAME = "pm_owner_session";

function getLocalSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "prince-motors-local-studio-secret-2026"
  );
}

export function getLocalOwnerCredentials() {
  return {
    email: process.env.ADMIN_OWNER_EMAIL || "ahmednedal25@gmail.com",
    password: process.env.ADMIN_OWNER_PASSWORD || "PrinceAdmin2026!",
  };
}

function signToken(email: string): string {
  const hmac = crypto
    .createHmac("sha256", getLocalSigningSecret())
    .update(email.toLowerCase())
    .digest("hex");
  return `${Buffer.from(email.toLowerCase()).toString("base64url")}.${hmac}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token || !token.includes(".")) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const email = Buffer.from(b64, "base64url").toString("utf8");
  const expected = signToken(email).split(".")[1];
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  return email;
}

export interface AdminSession {
  authenticated: boolean;
  email: string | null;
  mode: "supabase" | "local";
}

export async function getAdminSession(): Promise<AdminSession> {
  if (isSupabaseServerConfigured()) {
    const supabase = await getSupabaseServerClient();
    if (!supabase) {
      return { authenticated: false, email: null, mode: "supabase" };
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const isAdmin = Boolean(
      user &&
        (user.app_metadata?.role === "admin" ||
          (process.env.ADMIN_OWNER_EMAIL &&
            user.email?.toLowerCase() ===
              process.env.ADMIN_OWNER_EMAIL.toLowerCase()))
    );
    return {
      authenticated: isAdmin,
      email: isAdmin ? user?.email ?? null : null,
      mode: "supabase",
    };
  }

  // Local Owner Studio Mode (before Supabase env vars are connected)
  const cookieStore = await cookies();
  const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verifiedEmail = verifyToken(raw);
  return {
    authenticated: Boolean(verifiedEmail),
    email: verifiedEmail,
    mode: "local",
  };
}

export async function createLocalAdminSessionCookie(email: string) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, signToken(email), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearLocalAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}
