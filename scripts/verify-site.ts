import { extractInlineScripts, hashScript } from "../lib/inline-scripts.ts";

type Check = { path: string; status: number; lang?: string; contains?: string; location?: string };

const CHECKS: Check[] = [
  { path: "/", status: 200, lang: "en" },
  { path: "/es", status: 200, lang: "es" },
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
    continue;
  }
  const csp = res.headers.get("content-security-policy") ?? "";
  if (!csp.includes("script-src 'self'")) fail(c.path, "missing strict CSP header");
  if (/unsafe-inline/.test(csp)) fail(c.path, "CSP contains 'unsafe-inline'");
  const html = await res.text();
  const lang = html.match(/<html[^>]*\blang="([^"]+)"/)?.[1];
  if (c.lang && lang !== c.lang) fail(c.path, `lang="${lang}", expected "${c.lang}"`);
  if (c.contains && !html.includes(c.contains)) fail(c.path, `body lacks "${c.contains}"`);
  const missing = extractInlineScripts(html).map(hashScript).filter((h) => !csp.includes(`'${h}'`));
  if (missing.length) fail(c.path, `${missing.length} inline script(s) not in CSP: ${missing.join(" ")}`);
  if (!failures) console.log(`✓ ${c.path} ${res.status} lang=${lang} inline=${extractInlineScripts(html).length}`);
}

if (failures) {
  console.error(`${failures} check(s) failed`);
  process.exit(1);
}
console.log("OK");
