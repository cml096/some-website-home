import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";

const css = readFileSync("app/styles/tokens.css", "utf8");

/** Custom properties declared in the CSS block that follows `marker`. */
function block(marker: string): Record<string, string> {
  const start = css.indexOf(marker);
  if (start < 0) throw new Error(`block ${marker} not found`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}

const light = block(":root {");
const darkMedia = block(':root:not([data-theme="light"])');
const darkChosen = block(':root[data-theme="dark"]');

/** [light, dark] values of a token; tokens without a dark override keep their light value. */
function token(name: string): [string, string] {
  if (!light[name]) throw new Error(`token --${name} not found`);
  return [light[name], darkChosen[name] ?? light[name]];
}

describe("theme blocks", () => {
  it("define the same dark values for the system preference and the toggle", () => {
    expect(Object.keys(darkChosen).length).toBeGreaterThan(5);
    expect(darkMedia).toEqual(darkChosen);
  });

  it("avoid light-dark(), which the CSS build lowers to a media query the toggle cannot override", () => {
    expect(css).not.toMatch(/light-dark\(/);
  });
});

describe("contrastRatio", () => {
  it("is 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
  });
});

describe("token contrast (WCAG AA)", () => {
  const both = (fg: string, bg: string) => [0, 1].map((i) => contrastRatio(token(fg)[i], token(bg)[i]));

  it.each([
    ["soot", "ash"],
    ["cinder", "ash"],
    ["ember-ink", "ash"],
    ["soot", "ash-2"],
    ["cinder", "ash-2"],
  ])("%s on %s ≥ 4.5 in light and dark", (fg, bg) => {
    for (const r of both(fg, bg)) expect(r).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["on-hearth", "hearth"],
    ["on-hearth-2", "hearth"],
    ["ember-soft", "hearth"],
    ["core", "hearth"],
  ])("%s on %s ≥ 4.5", (fg, bg) => {
    expect(contrastRatio(token(fg)[0], token(bg)[0])).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["coal", "hearth"],
    ["ember", "hearth"],
  ])("%s on %s ≥ 3 (large display text)", (fg, bg) => {
    expect(contrastRatio(token(fg)[0], token(bg)[0])).toBeGreaterThanOrEqual(3);
  });
});
