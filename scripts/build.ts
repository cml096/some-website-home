import { execSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { collectHashes } from "./hash-inline.ts";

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
  const r = spawnSync("next", ["build"], { stdio: "inherit", env: process.env, shell: true });
  if (r.status !== 0) process.exit(r.status ?? 1);
  const secs = (performance.now() - start) / 1000;
  console.log(`[build] ${label} took ${secs.toFixed(1)}s`);
  return secs;
}

const { id, source } = buildId();
process.env.BRASA_BUILD_ID = id;
console.log(`[build] build id ${id} (from ${source}), shared by both passes`);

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
