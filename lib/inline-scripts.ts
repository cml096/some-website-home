import { createHash } from "node:crypto";

const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;

/** Bodies of every `<script>` without `src`, exactly as they appear in the HTML. */
export function extractInlineScripts(html: string): string[] {
  return Array.from(html.matchAll(INLINE_SCRIPT), (m) => m[1]);
}

/** CSP hash source (`sha256-<base64>`) for an inline script body. */
export function hashScript(body: string): string {
  return `sha256-${createHash("sha256").update(body, "utf8").digest("base64")}`;
}

export type Coverage = { ok: true } | { ok: false; reason: string };

/** Every inline script hash shipped in pass 2 must be in the header, and there must be HTML to check. */
export function checkCoverage({ files, shipped, allowed }: { files: number; shipped: string[]; allowed: string[] }): Coverage {
  if (files === 0) return { ok: false, reason: "no prerendered HTML found; the CSP would ship without hashes" };
  const missing = shipped.filter((h) => !allowed.includes(h));
  return missing.length ? { ok: false, reason: `inline scripts not in the CSP header: ${missing.join(" ")}` } : { ok: true };
}

type RoutesManifest = { headers: { source: string; headers: { key: string; value: string }[] }[] };

/** Unique sha256 sources Next actually baked into the CSP headers of `.next/routes-manifest.json`. */
export function cspHashesFromRoutesManifest(manifest: RoutesManifest): string[] {
  const values = manifest.headers.flatMap((r) =>
    r.headers.filter((h) => h.key.toLowerCase() === "content-security-policy").map((h) => h.value),
  );
  const hashes = values.flatMap((v) => Array.from(v.matchAll(/'(sha256-[^']+)'/g), (m) => m[1]));
  return [...new Set(hashes)];
}
