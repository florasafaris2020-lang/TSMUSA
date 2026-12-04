import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The hosted preview serves the dev server under its own hostname. Without
  // these entries Next blocks /_next/hmr, the HMR client never boots and the
  // page never hydrates (menu and enquiry form stay dead).
  allowedDevOrigins: ["*.freebuff.site", "*.agent37.app", "localhost", "127.0.0.1"],
  // `pg` requires `pg-cloudflare` on Workers, but Next's file tracing only
  // follows the default export condition and copies that package's shim, not
  // `dist/index.js`. Without this the Workers bundle fails with
  // `Could not resolve "pg-cloudflare"`.
  outputFileTracingIncludes: {
    "/*": ["./node_modules/pg-cloudflare/**"],
  },
  // Runtime uploads land in public/uploads after build, which `next start`
  // does not serve directly — route them through a file-serving API instead.
  async rewrites() {
    return [{ source: "/uploads/:path*", destination: "/api/uploads/:path*" }];
  },
};

export default nextConfig;
