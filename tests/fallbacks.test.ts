import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Header } from "@/components/Header";
import { en } from "@/content/en";
import { es } from "@/content/es";

const css = readFileSync("app/styles/specimen.css", "utf8");

describe("header", () => {
  it("links 'How it's made' to the panel on the home page of the same language, so it works from 404s", () => {
    expect(renderToStaticMarkup(Header({ dict: en.nav, locale: "en" }))).toContain('href="/#made"');
    expect(renderToStaticMarkup(Header({ dict: es.nav, locale: "es" }))).toContain('href="/es#made"');
  });
});

describe("css fallbacks", () => {
  it("gives every axis var() in font-variation-settings a default, for browsers without @property", () => {
    const uses = [...css.matchAll(/var\(--(wght|opsz|soft|wonk)(\)|,)/g)];
    expect(uses.length).toBeGreaterThan(0);
    expect(uses.filter((m) => m[2] === ")").map((m) => m[1])).toEqual([]);
  });

  it("shows the first glyph unless :has() can switch them", () => {
    expect(css).toMatch(/\.g1 \{ display: inline; \}/);
    expect(css).toMatch(/@supports selector\(:has\(\*\)\) \{[^@]*\.loupe-wrap:has\(#g1:checked\) \.g1/);
  });
});

describe("weight presets", () => {
  it("write the preset weight onto the sample, so they work even without :has()", async () => {
    const { applyPreset } = await import("@/lib/tester");
    const props = new Map<string, string>([["--wght", "250"]]);
    const target = { style: { setProperty: (k: string, v: string) => void props.set(k, v) } };
    expect(applyPreset({ name: "w", checked: true, value: "900" }, target)).toBe(900);
    expect(props.get("--wght")).toBe("900");
  });

  it("ignore other inputs and unchecked radios", async () => {
    const { applyPreset } = await import("@/lib/tester");
    const target = { style: { setProperty: () => { throw new Error("should not write"); } } };
    expect(applyPreset({ name: "g", checked: true, value: "1" }, target)).toBeNull();
    expect(applyPreset({ name: "w", checked: false, value: "300" }, target)).toBeNull();
    expect(applyPreset({ name: "w", checked: true, value: "300" }, null)).toBe(300);
  });
});

describe("wonky letters", () => {
  it("write --wonk onto the sample, so the checkbox works without :has()", async () => {
    const { applyWonk } = await import("@/lib/tester");
    const props = new Map<string, string>();
    const target = { style: { setProperty: (k: string, v: string) => void props.set(k, v) } };
    expect(applyWonk({ id: "wonk", checked: true }, target)).toBe(true);
    expect(props.get("--wonk")).toBe("1");
    applyWonk({ id: "wonk", checked: false }, target);
    expect(props.get("--wonk")).toBe("0");
    expect(applyWonk({ id: "other", checked: true }, target)).toBe(false);
  });
});
