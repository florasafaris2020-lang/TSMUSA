import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(
  req: Request,
  ctx: { params: Promise<{ key: string }> },
) {
  const unauth = await requireAdmin();
  if (unauth) return unauth;
  const { key } = await ctx.params;
  try {
    const body = await req.json();
    const label = typeof body.label === "string" ? body.label : undefined;
    const bodyText = typeof body.body === "string" ? body.body : undefined;
    const image = typeof body.image === "string" ? body.image : null;
    let json: unknown = null;
    if (body.json !== undefined) {
      if (body.json === null || body.json === "") {
        json = null;
      } else if (typeof body.json === "string") {
        try {
          json = JSON.parse(body.json);
        } catch {
          return Response.json({ ok: false, error: "The JSON field is not valid JSON." }, { status: 400 });
        }
      } else {
        json = body.json;
      }
    }

    const [row] = await db
      .update(settings)
      .set({
        ...(label !== undefined ? { label } : {}),
        ...(bodyText !== undefined ? { body: bodyText } : {}),
        ...(image !== undefined ? { image } : {}),
        ...(json !== null || body.json !== undefined ? { json: json as never } : {}),
        updatedAt: sql`now()`,
      })
      .where(eq(settings.key, key))
      .returning();

    if (!row) return Response.json({ ok: false, error: "Setting not found." }, { status: 404 });
    return Response.json({ ok: true, item: row });
  } catch (err) {
    console.error("[admin/settings PUT]", err);
    return Response.json({ ok: false, error: "Could not save the setting." }, { status: 500 });
  }
}
