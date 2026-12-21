import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { config, notFoundTarget, proxy } from "../proxy";

describe("notFoundTarget", () => {
  it.each([
    ["/xyz", "/http-404"],
    ["/ES", "/http-404"],
    ["/esx", "/http-404"],
    ["/http-404", "/http-404"],
    ["/es/xyz", "/es/http-404"],
    ["/es/a/b/c", "/es/http-404"],
    ["/es/http-404", "/es/http-404"],
  ])("%s → %s", (path, target) => {
    expect(notFoundTarget(path)).toBe(target);
  });
});

describe("proxy", () => {
  it("rewrites an unknown Spanish path to the Spanish 404 with status 404", () => {
    const res = proxy(new NextRequest("https://some-website.dev/es/nada"));
    expect(res.status).toBe(404);
    expect(res.headers.get("x-middleware-rewrite")).toBe("https://some-website.dev/es/http-404");
  });
});

describe("matcher", () => {
  const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url });

  it.each(["/", "/es", "/_next/static/chunks/a.js", "/_next/image", "/favicon.ico", "/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/icon", "/apple-icon", "/opengraph-image", "/twitter-image", "/es/opengraph-image", "/es/twitter-image", "/fonts/x.woff2"])(
    "skips %s",
    (url) => expect(matches(url)).toBe(false),
  );

  it.each(["/xyz", "/es/xyz", "/es/a/b", "/ES", "/esx", "/http-404", "/es/http-404"])("runs on %s", (url) =>
    expect(matches(url)).toBe(true),
  );
});
