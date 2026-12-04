import { eq } from "drizzle-orm";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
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
    if (typeof b.isRead === "boolean") updates.isRead = b.isRead;
    const [row] = await db.update(enquiries).set(updates).where(eq(enquiries.id, id)).returning();
    if (!row) return Response.json({ ok: false, error: "Enquiry not found." }, { status: 404 });
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/enquiries PATCH]", err);
    return Response.json({ ok: false, error: "Could not update the enquiry." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const id = await loadId(ctx);
  if (id === null) return Response.json({ ok: false, error: "Invalid id." }, { status: 400 });
  await db.delete(enquiries).where(eq(enquiries.id, id));
  return Response.json({ ok: true });
}
