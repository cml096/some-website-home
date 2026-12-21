import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { extractInlineScripts, hashScript } from "../lib/inline-scripts.ts";

/** Where prerendered HTML can live: Next's own output, and Vercel's Build Output API dirs. */
const ROOTS = [".next/server/app", ".vercel/output", "/vercel/output"];

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === "node_modules" ? [] : htmlFiles(p);
    return e.name.endsWith(".html") ? [p] : [];
  });
}

/** Sorted, unique CSP hash sources for every inline script in the prerendered HTML. */
export function collectHashes(): { hashes: string[]; files: number; byRoot: Record<string, number> } {
  const byRoot: Record<string, number> = {};
  const files = ROOTS.filter((r) => existsSync(r)).flatMap((r) => {
    const found = htmlFiles(r);
    byRoot[r] = found.length;
    return found;
  });
  const set = new Set(files.flatMap((f) => extractInlineScripts(readFileSync(f, "utf8")).map(hashScript)));
  return { hashes: [...set].sort(), files: files.length, byRoot };
}

export function writeHashes(): ReturnType<typeof collectHashes> {
  const result = collectHashes();
  writeFileSync("csp-hashes.json", JSON.stringify(result.hashes, null, 2) + "\n");
  console.log(
    `[csp] ${result.hashes.length} inline script hashes from ${result.files} HTML files ${JSON.stringify(result.byRoot)} → csp-hashes.json`,
  );
  return result;
}

if (import.meta.main) writeHashes();
