import { eq } from "drizzle-orm";
import { db } from "@/db";
import { trips } from "@/db/schema";
import type { FaqItem, ItineraryDay } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

async function loadId(ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const num = Number(id);
  return Number.isInteger(num) ? num : null;
}

function cleanStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map(String).map((s) => s.trim()).filter(Boolean);
}

function cleanItinerary(v: unknown): ItineraryDay[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((d) => ({
      day: Number((d as { day?: unknown }).day) || 0,
      title: String((d as { title?: unknown }).title ?? "").trim(),
      description: String((d as { description?: unknown }).description ?? "").trim(),
      image: String((d as { image?: unknown }).image ?? "").trim() || undefined,
    }))
    .filter((d) => d.title || d.description)
    .sort((a, b) => a.day - b.day)
    .map((d, i) => ({ ...d, day: d.day || i + 1 }));
}

function cleanFaqs(v: unknown): FaqItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((f) => ({
      q: String((f as { q?: unknown }).q ?? "").trim(),
      a: String((f as { a?: unknown }).a ?? "").trim(),
    }))
    .filter((f) => f.q && f.a);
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
    if (typeof b.title === "string") updates.title = b.title.trim();
    if (typeof b.country === "string") updates.country = b.country;
    if (typeof b.region === "string" && ["kenya", "tanzania", "combined"].includes(b.region)) updates.region = b.region;
    if (b.days !== undefined) updates.days = Math.max(1, Number(b.days) || 1);
    if (b.nights !== undefined) updates.nights = Math.max(0, Number(b.nights) || 0);
    if (typeof b.summary === "string") updates.summary = b.summary;
    if (typeof b.description === "string") updates.description = b.description;
    if (b.highlights !== undefined) updates.highlights = cleanStringArray(b.highlights);
    if (b.itinerary !== undefined) updates.itinerary = cleanItinerary(b.itinerary);
    if (b.included !== undefined) updates.included = cleanStringArray(b.included);
    if (b.excluded !== undefined) updates.excluded = cleanStringArray(b.excluded);
    if (b.faqs !== undefined) updates.faqs = cleanFaqs(b.faqs);
    if (typeof b.priceNote === "string") updates.priceNote = b.priceNote;
    if (typeof b.image === "string") updates.image = b.image;
    if (typeof b.featured === "boolean") updates.featured = b.featured;
    if (typeof b.active === "boolean") updates.active = b.active;
    if (b.sortOrder !== undefined) updates.sortOrder = Number(b.sortOrder) || 0;

    const [row] = await db.update(trips).set(updates).where(eq(trips.id, id)).returning();
    if (!row) return Response.json({ ok: false, error: "Trip not found." }, { status: 404 });
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/trips PUT]", err);
    return Response.json({ ok: false, error: "Could not update the trip." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const id = await loadId(ctx);
  if (id === null) return Response.json({ ok: false, error: "Invalid id." }, { status: 400 });
  await db.delete(trips).where(eq(trips.id, id));
  return Response.json({ ok: true });
}
