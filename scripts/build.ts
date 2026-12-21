import { execSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { collectHashes } from "./hash-inline.ts";

function buildId(): string {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA;
  try {
    return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return randomUUID(); // no git (e.g. CLI upload): any id works, it only has to match across passes
  }
}

function nextBuild(label: string): number {
  const start = performance.now();
  const r = spawnSync("next", ["build"], { stdio: "inherit", env: process.env, shell: true });
  if (r.status !== 0) process.exit(r.status ?? 1);
  const secs = (performance.now() - start) / 1000;
  console.log(`[build] ${label} took ${secs.toFixed(1)}s`);
  return secs;
}

process.env.BRASA_BUILD_ID = buildId();
console.log(`[build] build id ${process.env.BRASA_BUILD_ID}`);

rmSync("csp-hashes.json", { force: true });
nextBuild("pass 1 (collect inline scripts)");
const { hashes } = collectHashes();
writeFileSync("csp-hashes.json", JSON.stringify(hashes, null, 2) + "\n");
console.log(`[csp] ${hashes.length} inline script hashes → csp-hashes.json`);

const second = nextBuild("pass 2 (ship with hashed CSP)");
console.log(`[build] second pass added ${second.toFixed(1)}s`);

const shipped = collectHashes().hashes;
const expected = JSON.parse(readFileSync("csp-hashes.json", "utf8")) as string[];
const missing = shipped.filter((h) => !expected.includes(h));
if (missing.length) {
  console.error(`[csp] pass 2 produced inline scripts not in the CSP header:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
console.log("[csp] pass 2 inline scripts all covered by the CSP header");
