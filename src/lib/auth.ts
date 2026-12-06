import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "tsm_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

/**
 * The password is whatever ADMIN_PASSWORD holds. There is no built-in
 * fallback: without the secret, admin sign-in is disabled rather than open
 * to a guessed default.
 */
export function adminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value ? value : null;
}

/** Constant-time comparison that does not leak the password's length. */
export function passwordMatches(candidate: string, expected: string): boolean {
  const a = createHash("sha256").update(candidate).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

// Session cookies are signed with the admin password itself, so changing the
// password also invalidates every existing session.
function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("hex");
}

export function makeSessionToken(key: string): string {
  const exp = String(Date.now() + SESSION_TTL_MS);
  return `${exp}.${sign(exp, key)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  const key = adminPassword();
  if (!key || !token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now()) return false;
  const expected = Buffer.from(sign(exp, key));
  const actual = Buffer.from(sig);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  };
}

export const ADMIN_COOKIE = COOKIE_NAME;

/** True when the current request carries a valid admin session cookie. */
export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(COOKIE_NAME)?.value);
}

/** For API routes: returns null when authorized, otherwise a 401 Response. */
export async function requireAdmin(): Promise<Response | null> {
  if (await isAdmin()) return null;
  return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
}
