"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Login failed");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-brand-green-dark px-4 py-12">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <div className="flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="TSM Tours & Travel logo" className="h-16 w-auto" />
        </div>
        <h1 className="mt-6 text-center text-xl font-extrabold text-brand-green-dark">Admin Sign In</h1>
        <p className="mt-1 text-center text-sm text-slate-500">
          Edit website text, pictures, destinations and safari trips.
        </p>

        {configured ? (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                autoComplete="current-password"
                placeholder="Enter the admin password"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm font-semibold text-red-600">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
              {busy ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <div className="mt-6 rounded-2xl border border-brand-orange/40 bg-brand-orange/5 p-5">
            <p className="text-sm font-bold text-brand-green-dark">No admin password set yet</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              This site has no <span className="font-semibold">ADMIN_PASSWORD</span> secret, so sign-in is
              disabled. Add it in the site&apos;s hosting settings (Sites → Secrets), then reload this page.
            </p>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-400">
          Trouble signing in? Contact the site owner rather than guessing the password.
        </p>
      </div>
    </main>
  );
}
