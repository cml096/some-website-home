export type Header = { key: string; value: string };

export function buildCsp({ scriptHashes, dev }: { scriptHashes: string[]; dev: boolean }): string {
  // Dev: next dev's inline scripts change per request and never match build hashes, so allow
  // them (and eval for HMR). Production: only 'self' plus the hashes from build pass 1.
  const scriptSrc = dev ? ["'self'", "'unsafe-eval'", "'unsafe-inline'"] : ["'self'", ...scriptHashes.map((h) => `'${h}'`)];
  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(" ")}`,
    dev ? "style-src 'self' 'unsafe-inline'" : "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ];
  return directives.join("; ");
}

export function securityHeaders(csp: string): Header[] {
  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), browsing-topics=(), interest-cohort=()",
    },
  ];
}
