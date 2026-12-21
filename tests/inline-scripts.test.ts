import { describe, expect, it } from "vitest";
import { extractInlineScripts, hashScript } from "@/lib/inline-scripts";

describe("extractInlineScripts", () => {
  it("returns bodies of inline scripts only, untrimmed", () => {
    const html =
      '<script>a()</script><script src="/x.js"></script><script async>b</script><script id="s"> c </script>';
    expect(extractInlineScripts(html)).toEqual(["a()", "b", " c "]);
  });

  it("ignores scripts whose src attribute comes after other attributes", () => {
    expect(extractInlineScripts('<script async src="/y.js"></script>')).toEqual([]);
  });
});

describe("hashScript", () => {
  it("returns a CSP sha256 source for the exact body", () => {
    expect(hashScript("alert(1)")).toBe("sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI=");
  });
});
