import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  adminPassword,
  makeSessionToken,
  passwordMatches,
  sessionCookieOptions,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const expected = adminPassword();
    if (!expected) {
      return Response.json(
        {
          ok: false,
          error:
            "Admin sign-in is not configured yet. Add an ADMIN_PASSWORD secret to this site, then try again.",
        },
        { status: 503 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const password = String(body.password ?? "");
    if (!password || !passwordMatches(password, expected)) {
      return Response.json({ ok: false, error: "Incorrect password." }, { status: 401 });
    }

    const token = makeSessionToken();
    if (!token) {
      return Response.json(
        { ok: false, error: "Admin sign-in is not configured yet. Add an ADMIN_PASSWORD secret to this site." },
        { status: 503 },
      );
    }

    const store = await cookies();
    store.set(ADMIN_COOKIE, token, sessionCookieOptions());
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
}
