import { NextResponse, type NextRequest } from "next/server";

/**
 * Unknown URLs are rewritten to a prerendered 404 page per language, with status 404.
 * Rendering `notFound()` per request would embed the URL in Next's inline flight data,
 * so those scripts could not be hashed into the CSP ahead of time.
 */
export function notFoundTarget(pathname: string): "/http-404" | "/es/http-404" {
  return pathname.startsWith("/es/") ? "/es/http-404" : "/http-404";
}

export function proxy(request: NextRequest): NextResponse {
  return NextResponse.rewrite(new URL(notFoundTarget(request.nextUrl.pathname), request.url), { status: 404 });
}

// Runs only for paths that are not real pages or assets: "/" and "/es" never hit the proxy.
// Must be a literal string so Next can read it at build time.
export const config = {
  matcher: [
    "/((?!_next/|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|manifest\\.webmanifest$|fonts/|es$|(?:(?:es/)?(?:opengraph|twitter)-image|(?:apple-)?icon)(?:[-.][\\w.-]+)?$).+)",
  ],
};
