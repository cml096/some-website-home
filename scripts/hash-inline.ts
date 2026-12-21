import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { extractInlineScripts, hashScript } from "../lib/inline-scripts.ts";

const APP_DIR = ".next/server/app";

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    return e.isDirectory() ? htmlFiles(p) : e.name.endsWith(".html") ? [p] : [];
  });
}

/** Sorted, unique CSP hash sources for every inline script in the prerendered HTML. */
export function collectHashes(): { hashes: string[]; files: number } {
  const files = htmlFiles(APP_DIR);
  const set = new Set(files.flatMap((f) => extractInlineScripts(readFileSync(f, "utf8")).map(hashScript)));
  return { hashes: [...set].sort(), files: files.length };
}

if (import.meta.main) {
  const { hashes, files } = collectHashes();
  writeFileSync("csp-hashes.json", JSON.stringify(hashes, null, 2) + "\n");
  console.log(`[csp] ${hashes.length} inline script hashes from ${files} HTML files → csp-hashes.json`);
}
