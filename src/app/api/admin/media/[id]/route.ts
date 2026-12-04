import { promises as fs } from "fs";
import path from "path";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function loadId(ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const num = Number(id);
  return Number.isInteger(num) ? num : null;
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const id = await loadId(ctx);
  if (id === null) return Response.json({ ok: false, error: "Invalid id." }, { status: 400 });
  try {
    const b = await req.json();
    const updates: Record<string, unknown> = {};
    if (typeof b.alt === "string") updates.alt = b.alt;
    if (typeof b.caption === "string") updates.caption = b.caption;
    if (typeof b.path === "string" && b.path.trim()) updates.path = b.path.trim();
    const [row] = await db.update(media).set(updates).where(eq(media.id, id)).returning();
    if (!row) return Response.json({ ok: false, error: "Media not found." }, { status: 404 });
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/media PATCH]", err);
    return Response.json({ ok: false, error: "Could not update the media item." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const id = await loadId(ctx);
  if (id === null) return Response.json({ ok: false, error: "Invalid id." }, { status: 400 });
  const [row] = await db.select().from(media).where(eq(media.id, id));
  if (row) {
    // Only delete files we manage inside /uploads (never the seeded /images).
    if (row.path.startsWith("/uploads/")) {
      const filePath = path.join(process.cwd(), "public", row.path);
      await fs.unlink(filePath).catch(() => {});
    }
    await db.delete(media).where(eq(media.id, id));
  }
  return Response.json({ ok: true });
}
