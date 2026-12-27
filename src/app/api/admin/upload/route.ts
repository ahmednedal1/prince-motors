import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getAdminSession } from "@/lib/admin/auth";
import {
  getSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
]);
const MAX_BYTES = 15 * 1024 * 1024; // 15 MB

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No file uploaded." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { ok: false, error: "Unsupported file format. Use JPG, PNG, WEBP, or MP4." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: "File exceeds 15 MB limit." },
        { status: 400 }
      );
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filename = `${Date.now()}-${safeName}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    if (isSupabaseServerConfigured()) {
      const supabase = await getSupabaseServerClient();
      const storagePath = `showroom/${filename}`;
      const { error } = await supabase!.storage
        .from("vehicle-photos")
        .upload(storagePath, bytes, {
          contentType: file.type,
          upsert: false,
        });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 422 });
      }
      const { data: pub } = supabase!.storage
        .from("vehicle-photos")
        .getPublicUrl(storagePath);
      return NextResponse.json({ ok: true, url: pub.publicUrl });
    }

    if (process.env.VERCEL) {
      if (file.type.startsWith("image/") && file.size <= 2 * 1024 * 1024) {
        const dataUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
        return NextResponse.json({ ok: true, url: dataUrl });
      }
      return NextResponse.json(
        {
          ok: false,
          error:
            "Connect Supabase Storage environment variables in Vercel Project Settings to upload videos or images larger than 2 MB.",
        },
        { status: 400 }
      );
    }

    // Local Studio upload -> public/uploads/
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, filename), bytes);
    return NextResponse.json({ ok: true, url: `/uploads/${filename}` });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
