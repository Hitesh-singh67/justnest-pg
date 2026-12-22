import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || !hasRole(user, ["OWNER", "ADMIN"])) {
      return NextResponse.json(
        { error: "Sign in as a Property Owner to upload property photos." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type.toLowerCase()];
    if (!ext) {
      return NextResponse.json(
        { error: "Only JPG, PNG, or WebP images are supported." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image size must be 4 MB or less." },
        { status: 400 }
      );
    }

    // Option 1: Cloudinary unsigned preset (recommended for serverless hosts like Vercel)
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET?.trim();
    if (cloudName && uploadPreset) {
      try {
        const cloudForm = new FormData();
        cloudForm.append("file", file);
        cloudForm.append("upload_preset", uploadPreset);
        cloudForm.append("folder", "justnow-pgs");
        const cloudRes = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          { method: "POST", body: cloudForm }
        );
        if (cloudRes.ok) {
          const data = (await cloudRes.json()) as { secure_url: string };
          return NextResponse.json({ ok: true, url: data.secure_url, storage: "cloudinary" });
        }
        console.warn("[JustNest Upload] Cloudinary returned HTTP", cloudRes.status);
      } catch (cloudErr) {
        console.warn("[JustNest Upload] Cloudinary unreachable, using fallback storage:", cloudErr);
      }
    }

    // Option 2: Save to public/uploads (works on Node/Docker/VPS hosting)
    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = `pg-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, filename), buffer);
      return NextResponse.json({ ok: true, url: `/uploads/${filename}`, storage: "local" });
    } catch {
      // Option 3: Fallback to base64 data URI if filesystem is read-only (serverless without Cloudinary)
      if (file.size <= 2_000_000) {
        const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;
        return NextResponse.json({ ok: true, url: dataUri, storage: "inline" });
      }
      return NextResponse.json(
        { error: "Image exceeds 2 MB inline limit. Configure Cloudinary or upload a smaller image." },
        { status: 500 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
