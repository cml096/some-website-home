import { execSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync, rmSync } from "node:fs";
import { checkCoverage, cspHashesFromRoutesManifest } from "../lib/inline-scripts.ts";
import { collectHashes, writeHashes } from "./hash-inline.ts";

/** Generated once per run; both passes inherit it through the environment. */
function buildId(): { id: string; source: string } {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return { id: process.env.VERCEL_GIT_COMMIT_SHA, source: "VERCEL_GIT_COMMIT_SHA" };
  try {
    const sha = execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return { id: sha, source: "git HEAD" };
  } catch {
    // No git (e.g. a CLI upload): any id works, it only has to match across passes.
    return { id: randomUUID(), source: "random UUID (no git available)" };
  }
}

function nextBuild(label: string): number {
  const start = performance.now();
  const r = spawnSync("npx", ["next", "build"], { stdio: "inherit", env: process.env });
  if (r.status !== 0) process.exit(r.status ?? 1);
  const secs = (performance.now() - start) / 1000;
  console.log(`[build] ${label} took ${secs.toFixed(1)}s`);
  return secs;
}

const buildStart = performance.now();
const { id, source } = buildId();
process.env.BRASA_BUILD_ID = id;
console.log(`[build] build id ${id} (from ${source}), shared by both passes`);

rmSync("csp-hashes.json", { force: true });
nextBuild("pass 1 (collect inline scripts)");
const first = writeHashes();
if (first.files === 0) {
  console.error("[csp] no prerendered HTML found after pass 1; refusing to ship a CSP without hashes");
  const { execSync: sh } = await import("node:child_process");
  console.error(sh("ls -R .next/server 2>&1 | head -80", { shell: "/bin/sh" }).toString());
  process.exit(1);
}

const second = nextBuild("pass 2 (ship with hashed CSP)");
console.log(`[build] second pass added ${second.toFixed(1)}s`);
const total = (performance.now() - buildStart) / 1000;
console.log(`[build] total ${total.toFixed(1)}s`);
if (total > 180) console.warn(`[build] WARNING: build took ${total.toFixed(0)}s (> 3 min); the second pass may be worth revisiting`);

const shipped = collectHashes();
const allowed = JSON.parse(readFileSync("csp-hashes.json", "utf8")) as string[];
const coverage = checkCoverage({ files: shipped.files, shipped: shipped.hashes, allowed });
if (!coverage.ok) {
  console.error(`[csp] ${coverage.reason}`);
  process.exit(1);
}
const baked = cspHashesFromRoutesManifest(JSON.parse(readFileSync(".next/routes-manifest.json", "utf8")));
if (baked.length !== allowed.length || allowed.some((h) => !baked.includes(h))) {
  console.error(`[csp] routes-manifest CSP has ${baked.length} hashes, csp-hashes.json has ${allowed.length}; headers() did not pick them up`);
  process.exit(1);
}
console.log(`[csp] routes-manifest CSP carries the same ${baked.length} hashes as csp-hashes.json`);
console.log(`[csp] pass 2: ${shipped.hashes.length} inline script hashes from ${shipped.files} HTML files, all in the CSP header`);
