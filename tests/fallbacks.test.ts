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
