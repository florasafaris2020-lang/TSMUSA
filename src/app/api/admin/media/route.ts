import { promises as fs } from "fs";
import path from "path";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const MAX_SIZE = 12 * 1024 * 1024; // 12 MB

export async function GET() {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const rows = await db.select().from(media).orderBy(desc(media.createdAt));
  return Response.json({ ok: true, items: rows });
}

export async function POST(req: Request) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return Response.json({ ok: false, error: "No image file was uploaded." }, { status: 400 });
    }
    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return Response.json({ ok: false, error: "Only JPG, PNG, WEBP, GIF or AVIF images are allowed." }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return Response.json({ ok: false, error: "Image is too large (max 12 MB)." }, { status: 413 });
    }
    const alt = String(form.get("alt") ?? "").trim() || file.name.replace(/\.[^.]+$/, "");

    const safeName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, "-")
      .replace(/\.[^.]+$/, "");
    const filename = `${Date.now()}-${safeName}${ext}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(dir, filename), buffer);

    const publicPath = `/uploads/${filename}`;
    const [row] = await db
      .insert(media)
      .values({ filename, path: publicPath, alt })
      .returning();
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/media POST]", err);
    return Response.json({ ok: false, error: "Upload failed." }, { status: 500 });
  }
}
