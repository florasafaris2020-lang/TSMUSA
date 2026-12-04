import { eq } from "drizzle-orm";
import { db } from "@/db";
import { faqs } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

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
    const updates: Record<string, unknown> = {};
    if (typeof b.scope === "string") updates.scope = b.scope === "trip" ? "trip" : "home";
    if (typeof b.tripSlug === "string") updates.tripSlug = b.tripSlug.trim() || null;
    if (typeof b.question === "string") updates.question = b.question;
    if (typeof b.answer === "string") updates.answer = b.answer;
    if (b.sortOrder !== undefined) updates.sortOrder = Number(b.sortOrder) || 0;
    if (typeof b.active === "boolean") updates.active = b.active;
    const [row] = await db.update(faqs).set(updates).where(eq(faqs.id, id)).returning();
    if (!row) return Response.json({ ok: false, error: "FAQ not found." }, { status: 404 });
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/faqs PUT]", err);
    return Response.json({ ok: false, error: "Could not update the FAQ." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const id = await loadId(ctx);
  if (id === null) return Response.json({ ok: false, error: "Invalid id." }, { status: 400 });
  await db.delete(faqs).where(eq(faqs.id, id));
  return Response.json({ ok: true });
}
