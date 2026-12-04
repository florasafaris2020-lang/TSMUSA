import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "tsm_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

/**
 * The password is whatever the deployment's ADMIN_PASSWORD secret holds.
 * There is deliberately no built-in fallback: without the secret, admin
 * sign-in is disabled rather than open to a guessed default.
 */
export function adminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value ? value : null;
}

export function hasAdminPassword(): boolean {
  return adminPassword() !== null;
}

/** Signing key for session cookies; ADMIN_SECRET is optional but separate. */
function sessionSecret(): string | null {
  const secret = process.env.ADMIN_SECRET?.trim();
  if (secret) return secret;
  return adminPassword();
}

function sign(value: string): string | null {
  const secret = sessionSecret();
  if (!secret) return null;
  return createHmac("sha256", secret).update(value).digest("hex");
}

/** Constant-time comparison that does not leak the password's length. */
export function passwordMatches(candidate: string, expected: string): boolean {
  const a = createHash("sha256").update(candidate).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function makeSessionToken(): string | null {
  const exp = String(Date.now() + SESSION_TTL_MS);
  const signature = sign(exp);
  if (!signature) return null;
  return `${exp}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now()) return false;
  const expected = sign(exp);
  if (!expected) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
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
