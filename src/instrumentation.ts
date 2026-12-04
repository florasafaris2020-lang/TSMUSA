export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // Never touch the database during `next build`.
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  try {
    const { ensureDatabase } = await import("@/lib/ensure-db");
    await ensureDatabase();
  } catch (err) {
    console.error("[instrumentation] ensureDatabase failed:", err);
  }
}
