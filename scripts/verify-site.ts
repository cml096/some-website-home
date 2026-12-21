import { extractInlineScripts, hashScript } from "../lib/inline-scripts.ts";

type Check = { path: string; status: number; lang?: string; contains?: string; location?: string };

const CHECKS: Check[] = [
  { path: "/", status: 200, lang: "en" },
  { path: "/es", status: 200, lang: "es" },
  { path: "/no-existe-xyz", status: 404, lang: "en", contains: "Page not found" },
  { path: "/es/no-existe-xyz", status: 404, lang: "es", contains: "Página no encontrada" },
  { path: "/es/otra/ruta/profunda", status: 404, lang: "es", contains: "Página no encontrada" },
  { path: "/ES", status: 404, lang: "en", contains: "Page not found" },
  { path: "/Es/nada", status: 404, lang: "en", contains: "Page not found" },
  { path: "/http-404", status: 404, lang: "en", contains: "Page not found" },
  { path: "/es/http-404", status: 404, lang: "es", contains: "Página no encontrada" },
  { path: "/es/", status: 308, location: "/es" },
];

const base = process.argv[2] ?? "http://localhost:3000";
const extraHeaders: Record<string, string> = process.env.VERIFY_COOKIE ? { cookie: process.env.VERIFY_COOKIE } : {};
let failures = 0;
const fail = (path: string, msg: string) => {
  failures++;
  console.error(`✗ ${path}: ${msg}`);
};

for (const c of CHECKS) {
  const res = await fetch(new URL(c.path, base), { redirect: "manual", headers: extraHeaders });
  if (res.status !== c.status) fail(c.path, `status ${res.status}, expected ${c.status}`);
  if (c.location) {
    const loc = res.headers.get("location") ?? "";
    if (!loc.endsWith(c.location)) fail(c.path, `location ${loc}, expected …${c.location}`);
    console.log(`${failures ? "·" : "✓"} ${c.path} ${res.status} → ${loc}`);
    continue;
  }
  const csp = res.headers.get("content-security-policy") ?? "";
  if (!csp.includes("script-src 'self'")) fail(c.path, "missing strict CSP header");
  if (/unsafe-inline/.test(csp)) fail(c.path, "CSP contains 'unsafe-inline'");
  const html = await res.text();
  const lang = html.match(/<html[^>]*\blang="([^"]+)"/)?.[1];
  if (c.lang && lang !== c.lang) fail(c.path, `lang="${lang}", expected "${c.lang}"`);
  if (c.contains && !html.includes(c.contains)) fail(c.path, `body lacks "${c.contains}"`);
  const canonical = /<link rel="canonical"/.test(html);
  if (c.status === 200 && !canonical) fail(c.path, "missing canonical");
  if (c.status === 404 && canonical) fail(c.path, "404 page carries a canonical");
  if (c.status === 404 && !/<meta name="robots" content="noindex/.test(html)) fail(c.path, "404 page lacks noindex");
  const missing = extractInlineScripts(html).map(hashScript).filter((h) => !csp.includes(`'${h}'`));
  if (missing.length) fail(c.path, `${missing.length} inline script(s) not in CSP: ${missing.join(" ")}`);
  console.log(`${failures ? "·" : "✓"} ${c.path} ${res.status} lang=${lang} inline=${extractInlineScripts(html).length}`);
}

if (failures) {
  console.error(`${failures} check(s) failed`);
  process.exit(1);
}
console.log("OK");
