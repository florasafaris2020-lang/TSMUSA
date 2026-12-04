import { desc } from "drizzle-orm";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const rows = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  return Response.json({ ok: true, items: rows });
}
