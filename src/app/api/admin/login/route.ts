import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminPassword, makeSessionToken, sessionCookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const password = String(body.password ?? "");
    if (password !== adminPassword()) {
      return Response.json({ ok: false, error: "Incorrect password." }, { status: 401 });
    }
    const store = await cookies();
    store.set(ADMIN_COOKIE, makeSessionToken(), sessionCookieOptions());
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
}
