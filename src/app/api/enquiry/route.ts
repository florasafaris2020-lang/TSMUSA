import { db, hasDatabase } from "@/db";
import { enquiries } from "@/db/schema";
import { ensureDatabase } from "@/lib/ensure-db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const travelDates = String(body.travelDates ?? "").trim();
    const interest = String(body.interest ?? "").trim();
    const message = String(body.message ?? "").trim();
    const tripSlug = String(body.tripSlug ?? "").trim();

    let travellers: number | null = null;
    if (body.travellers !== undefined && body.travellers !== null && body.travellers !== "") {
      const n = Math.round(Number(body.travellers));
      travellers = Number.isFinite(n) ? Math.min(20, Math.max(1, n)) : null;
    }

    if (!name || !email || !message) {
      return Response.json({ ok: false, error: "Name, email and message are required." }, { status: 400 });
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return Response.json({ ok: false, error: "Please provide a valid email address." }, { status: 400 });
    }

    // Create the tables on a fresh database before the first write.
    if (hasDatabase()) await ensureDatabase();

    await db
      .insert(enquiries)
      .values({ name, email, phone, travelDates, interest, message, tripSlug, travellers });
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[enquiry] failed:", err);
    return Response.json({ ok: false, error: "Could not save your enquiry. Please try again." }, { status: 500 });
  }
}
