import { eq } from "drizzle-orm";
import { db } from "@/db";
import { destinations } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

async function loadId(ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const num = Number(id);
  return Number.isInteger(num) ? num : null;
}

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const id = await loadId(ctx);
  if (id === null) return Response.json({ ok: false, error: "Invalid id." }, { status: 400 });
  try {
    const b = await req.json();
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof b.slug === "string" && b.slug.trim()) updates.slug = slugify(b.slug);
    if (typeof b.name === "string") updates.name = b.name.trim();
    if (typeof b.country === "string") updates.country = b.country;
    if (typeof b.tagline === "string") updates.tagline = b.tagline;
    if (typeof b.description === "string") updates.description = b.description;
    if (Array.isArray(b.highlights)) updates.highlights = b.highlights.map(String);
    if (typeof b.image === "string") updates.image = b.image;
    if (typeof b.featured === "boolean") updates.featured = b.featured;
    if (typeof b.active === "boolean") updates.active = b.active;
    if (b.sortOrder !== undefined) updates.sortOrder = Number(b.sortOrder) || 0;

    const [row] = await db.update(destinations).set(updates).where(eq(destinations.id, id)).returning();
    if (!row) return Response.json({ ok: false, error: "Destination not found." }, { status: 404 });
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/destinations PUT]", err);
    return Response.json({ ok: false, error: "Could not update the destination." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const id = await loadId(ctx);
  if (id === null) return Response.json({ ok: false, error: "Invalid id." }, { status: 400 });
  await db.delete(destinations).where(eq(destinations.id, id));
  return Response.json({ ok: true });
}
