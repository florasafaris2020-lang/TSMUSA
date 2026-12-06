import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminPassword, makeSessionToken, passwordMatches, sessionCookieOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const expected = adminPassword();
  if (!expected) {
    return Response.json(
      {
        ok: false,
        error: "Admin sign-in is not configured yet. Add an ADMIN_PASSWORD secret to this site, then try again.",
      },
      { status: 503 },
    );
  }

  const body = await req.json().catch(() => ({}));
  const password = String(body.password ?? "");
  if (!passwordMatches(password, expected)) {
    return Response.json({ ok: false, error: "Incorrect password." }, { status: 401 });
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, makeSessionToken(expected), sessionCookieOptions());
  return Response.json({ ok: true });
}
