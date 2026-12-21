import { describe, expect, it } from "vitest";
import { buildCsp, securityHeaders } from "@/lib/headers";

describe("buildCsp", () => {
  it("builds the strict production policy with hashes after 'self'", () => {
    expect(buildCsp({ scriptHashes: ["sha256-A", "sha256-B"], dev: false })).toBe(
      "default-src 'self'; script-src 'self' 'sha256-A' 'sha256-B'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
    );
  });

  it("allows eval and drops upgrade-insecure-requests in dev", () => {
    const csp = buildCsp({ scriptHashes: [], dev: true });
    expect(csp).toContain("script-src 'self' 'unsafe-eval'");
    expect(csp).not.toContain("upgrade-insecure-requests");
  });

  it("lets next dev run its own inline scripts, ignoring stale build hashes", () => {
    // Hashes from the last production build never match dev's inline scripts, and any hash
    // in the list would make browsers ignore 'unsafe-inline'. Dev only; never shipped.
    const csp = buildCsp({ scriptHashes: ["sha256-A"], dev: true });
    expect(csp).toContain("script-src 'self' 'unsafe-eval' 'unsafe-inline';");
    expect(csp).not.toContain("sha256-");
  });

  it("lets the next dev overlay inject its styles in dev only", () => {
    expect(buildCsp({ scriptHashes: [], dev: true })).toContain("style-src 'self' 'unsafe-inline';");
    expect(buildCsp({ scriptHashes: [], dev: false })).toContain("style-src 'self';");
  });

  it("never allows inline scripts in production", () => {
    expect(buildCsp({ scriptHashes: [], dev: false })).not.toContain("unsafe-inline");
  });
});

describe("securityHeaders", () => {
  it("returns CSP plus the three fixed headers", () => {
    expect(securityHeaders("X")).toEqual([
      { key: "Content-Security-Policy", value: "X" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), browsing-topics=(), interest-cohort=()",
      },
    ]);
  });
});
