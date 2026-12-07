import type { NextConfig } from "next";
import { redirects } from "./src/lib/redirects";
import { securityHeaders } from "./src/lib/security-headers";

const nextConfig: NextConfig = {
  // Lets a phone on the same Wi-Fi run the dev server's scripts.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  poweredByHeader: false,
  // Ours are in lib/redirects.ts.
  skipTrailingSlashRedirect: true,
  // Read when a picture for a shared link is drawn.
  outputFileTracingIncludes: {
    "/**/opengraph-image*": ["./src/assets/og/*.png"],
  },
  redirects: async () => redirects,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
