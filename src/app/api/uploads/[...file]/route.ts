import { promises as fs } from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

/**
 * Serves files uploaded at runtime through the admin panel
 * (stored under public/uploads/). Reached via the /uploads/* rewrite.
 */
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ file: string[] }> },
) {
  const { file } = await ctx.params;
  const joined = file.join("/");
  if (joined.includes("..") || joined.startsWith("/")) {
    return new Response("Not found", { status: 404 });
  }
  const filePath = path.join(process.cwd(), "public", "uploads", joined);
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
