import { describe, expect, it } from "vitest";
import { THEME_KEY, THEME_SCRIPT, readStoredTheme } from "@/lib/theme";

/** Runs the inline pre-paint script against a fake document and storage. */
function run(stored: string | null, throws = false) {
  const root = { dataset: {} as Record<string, string> };
  const localStorage = {
    getItem: (k: string) => {
      if (throws) throw new Error("blocked");
      return k === THEME_KEY ? stored : null;
    },
  };
  new Function("document", "localStorage", THEME_SCRIPT)({ documentElement: root }, localStorage);
  return root.dataset.theme;
}

describe("pre-paint theme script", () => {
  it("applies a stored light or dark choice", () => {
    expect(run("dark")).toBe("dark");
    expect(run("light")).toBe("light");
  });

  it("ignores missing, unexpected or unreadable values", () => {
    expect(run(null)).toBeUndefined();
    expect(run("<script>")).toBeUndefined();
    expect(run("dark", true)).toBeUndefined();
  });
});

describe("readStoredTheme", () => {
  it("accepts only light or dark", () => {
    expect(readStoredTheme({ getItem: () => "dark" })).toBe("dark");
    expect(readStoredTheme({ getItem: () => "blue" })).toBeNull();
    expect(readStoredTheme({ getItem: () => { throw new Error("x"); } })).toBeNull();
  });
});
