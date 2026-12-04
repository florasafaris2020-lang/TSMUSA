import { sql } from "drizzle-orm";
import { db } from "@/db";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  try {
    const [trips, destinations, media, enquiries, settings, faqs, unread] = await Promise.all([
      db.execute(sql`select count(*)::int as c from trips where active`),
      db.execute(sql`select count(*)::int as c from destinations where active`),
      db.execute(sql`select count(*)::int as c from media`),
      db.execute(sql`select count(*)::int as c from enquiries`),
      db.execute(sql`select count(*)::int as c from settings`),
      db.execute(sql`select count(*)::int as c from faqs`),
      db.execute(sql`select count(*)::int as c from enquiries where not is_read`),
    ]);
    return Response.json({
      ok: true,
      counts: {
        trips: trips.rows[0]?.c ?? 0,
        destinations: destinations.rows[0]?.c ?? 0,
        media: media.rows[0]?.c ?? 0,
        enquiries: enquiries.rows[0]?.c ?? 0,
        settings: settings.rows[0]?.c ?? 0,
        faqs: faqs.rows[0]?.c ?? 0,
        unreadEnquiries: unread.rows[0]?.c ?? 0,
      },
    });
  } catch (err) {
    console.error("[admin/overview]", err);
    return Response.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
