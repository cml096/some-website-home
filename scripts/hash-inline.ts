import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { extractInlineScripts, hashScript } from "../lib/inline-scripts.ts";

/**
 * Prerendered HTML lives under `.next/server`: in `app/` for a plain build, and in
 * `route-cache/<kind>/<sha>/$/...` when a deployment adapter is set (Vercel).
 */
const SERVER_DIR = ".next/server";

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === "node_modules" ? [] : htmlFiles(p);
    return e.name.endsWith(".html") ? [p] : [];
  });
}

/** Sorted, unique CSP hash sources for every inline script in the prerendered HTML. */
export function collectHashes(root: string = SERVER_DIR): { hashes: string[]; files: number; byDir: Record<string, number> } {
  const files = existsSync(root) ? htmlFiles(root) : [];
  const byDir: Record<string, number> = {};
  for (const f of files) {
    const top = f.slice(root.length + 1).split("/")[0];
    byDir[top] = (byDir[top] ?? 0) + 1;
  }
  const set = new Set(files.flatMap((f) => extractInlineScripts(readFileSync(f, "utf8")).map(hashScript)));
  return { hashes: [...set].sort(), files: files.length, byDir };
}

export function writeHashes(): ReturnType<typeof collectHashes> {
  const result = collectHashes();
  writeFileSync("csp-hashes.json", JSON.stringify(result.hashes, null, 2) + "\n");
  console.log(
    `[csp] ${result.hashes.length} inline script hashes from ${result.files} HTML files in .next/server ${JSON.stringify(result.byDir)} → csp-hashes.json`,
  );
  return result;
}

if (import.meta.main) writeHashes();
