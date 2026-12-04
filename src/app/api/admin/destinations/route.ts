import { asc } from "drizzle-orm";
import { db } from "@/db";
import { destinations } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET() {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const rows = await db
    .select()
    .from(destinations)
    .orderBy(asc(destinations.sortOrder), asc(destinations.name));
  return Response.json({ ok: true, items: rows });
}

export async function POST(req: Request) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  try {
    const b = await req.json();
    const name = String(b.name ?? "").trim();
    if (!name) return Response.json({ ok: false, error: "Name is required." }, { status: 400 });
    const slug = slugify(String(b.slug ?? "")) || slugify(name) || `destination-${Date.now()}`;
    const [row] = await db
      .insert(destinations)
      .values({
        slug,
        name,
        country: String(b.country ?? "Kenya"),
        tagline: String(b.tagline ?? ""),
        description: String(b.description ?? ""),
        highlights: Array.isArray(b.highlights) ? b.highlights.map(String) : [],
        image: String(b.image ?? ""),
        featured: Boolean(b.featured),
        active: b.active !== false,
        sortOrder: Number(b.sortOrder ?? 0) || 0,
      })
      .returning();
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/destinations POST]", err);
    return Response.json({ ok: false, error: "Could not create the destination (slug may already exist)." }, { status: 500 });
  }
}
