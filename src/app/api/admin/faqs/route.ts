import { asc } from "drizzle-orm";
import { db } from "@/db";
import { faqs } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const rows = await db.select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id));
  return Response.json({ ok: true, items: rows });
}

export async function POST(req: Request) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  try {
    const b = await req.json();
    const question = String(b.question ?? "").trim();
    const answer = String(b.answer ?? "").trim();
    if (!question || !answer) {
      return Response.json({ ok: false, error: "Question and answer are required." }, { status: 400 });
    }
    const [row] = await db
      .insert(faqs)
      .values({
        scope: String(b.scope ?? "home") === "trip" ? "trip" : "home",
        tripSlug: String(b.tripSlug ?? "").trim() || null,
        question,
        answer,
        sortOrder: Number(b.sortOrder ?? 0) || 0,
        active: b.active !== false,
      })
      .returning();
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/faqs POST]", err);
    return Response.json({ ok: false, error: "Could not create the FAQ." }, { status: 500 });
  }
}
