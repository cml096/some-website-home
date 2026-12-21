import { describe, expect, it } from "vitest";
import { checkCoverage } from "@/lib/inline-scripts";

describe("checkCoverage", () => {
  it("fails when no prerendered HTML was found", () => {
    expect(checkCoverage({ files: 0, shipped: [], allowed: [] })).toEqual({
      ok: false,
      reason: "no prerendered HTML found; the CSP would ship without hashes",
    });
  });

  it("fails listing hashes missing from the header", () => {
    expect(checkCoverage({ files: 2, shipped: ["sha256-A", "sha256-B"], allowed: ["sha256-A"] })).toEqual({
      ok: false,
      reason: "inline scripts not in the CSP header: sha256-B",
    });
  });

  it("passes when every shipped hash is allowed", () => {
    expect(checkCoverage({ files: 2, shipped: ["sha256-A"], allowed: ["sha256-A"] })).toEqual({ ok: true });
  });
});
