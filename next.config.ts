import { existsSync, readFileSync } from "node:fs";
import type { NextConfig } from "next";
import { buildCsp, securityHeaders } from "./lib/headers";

const dev = process.env.NODE_ENV === "development";

/** Hashes of Next's inline scripts, written by `scripts/hash-inline.ts` after build pass 1. */
function readScriptHashes(): string[] {
  const file = new URL("./csp-hashes.json", import.meta.url);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as string[]) : [];
}

const nextConfig: NextConfig = {
  // Same id in both build passes, so inline scripts (which embed it) hash the same.
  generateBuildId: async () => process.env.BRASA_BUILD_ID ?? null,
  experimental: {
    sri: { algorithm: "sha256" },
    globalNotFound: true,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(buildCsp({ scriptHashes: readScriptHashes(), dev })),
      },
    ];
  },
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
