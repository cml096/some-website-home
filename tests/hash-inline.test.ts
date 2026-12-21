import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hashScript } from "@/lib/inline-scripts";
import { collectHashes } from "../scripts/hash-inline.ts";

describe("collectHashes", () => {
  it("finds prerendered HTML in the adapter route-cache layout as well as app/", () => {
    const root = mkdtempSync(join(tmpdir(), "brasa-"));
    mkdirSync(join(root, "route-cache/APP_PAGE/abc/$"), { recursive: true });
    mkdirSync(join(root, "app"), { recursive: true });
    writeFileSync(join(root, "route-cache/APP_PAGE/abc/$/index.html"), "<script>one()</script>");
    writeFileSync(join(root, "app/es.html"), "<script>two()</script>");
    const result = collectHashes(root);
    expect(result.files).toBe(2);
    expect(result.hashes).toEqual([hashScript("one()"), hashScript("two()")].sort());
  });
});
