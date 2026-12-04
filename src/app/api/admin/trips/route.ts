import { asc } from "drizzle-orm";
import { db } from "@/db";
import { trips } from "@/db/schema";
import type { FaqItem, ItineraryDay } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET() {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const rows = await db.select().from(trips).orderBy(asc(trips.sortOrder), asc(trips.title));
  return Response.json({ ok: true, items: rows });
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

export async function POST(req: Request) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  try {
    const b = await req.json();
    const title = String(b.title ?? "").trim();
    if (!title) return Response.json({ ok: false, error: "Title is required." }, { status: 400 });
    const slug = slugify(String(b.slug ?? "")) || slugify(title) || `trip-${Date.now()}`;
    const [row] = await db
      .insert(trips)
      .values({
        slug,
        title,
        country: String(b.country ?? "Kenya"),
        region: ["kenya", "tanzania", "combined"].includes(String(b.region)) ? String(b.region) : "kenya",
        days: Math.max(1, Number(b.days ?? 7) || 7),
        nights: Math.max(0, Number(b.nights ?? 6) || 0),
        summary: String(b.summary ?? ""),
        description: String(b.description ?? ""),
        highlights: cleanStringArray(b.highlights),
        itinerary: cleanItinerary(b.itinerary),
        included: cleanStringArray(b.included),
        excluded: cleanStringArray(b.excluded),
        faqs: cleanFaqs(b.faqs),
        priceNote: String(b.priceNote ?? ""),
        image: String(b.image ?? ""),
        featured: Boolean(b.featured),
        active: b.active !== false,
        sortOrder: Number(b.sortOrder ?? 0) || 0,
      })
      .returning();
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/trips POST]", err);
    return Response.json({ ok: false, error: "Could not create the trip (slug may already exist)." }, { status: 500 });
  }
}
