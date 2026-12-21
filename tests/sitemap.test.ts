import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("sitemap", () => {
  it("lists both languages with alternates", () => {
    const entries = sitemap();
    expect(entries.map((e) => e.url)).toEqual(["https://some-website.dev/", "https://some-website.dev/es"]);
    for (const e of entries) {
      expect(e.alternates?.languages).toEqual({ en: "https://some-website.dev/", es: "https://some-website.dev/es" });
    }
  });
});

describe("robots", () => {
  it("allows everything and points at the sitemap", () => {
    const r = robots();
    expect(r.rules).toMatchObject({ userAgent: "*", allow: "/" });
    expect(r.sitemap).toBe("https://some-website.dev/sitemap.xml");
  });
});
