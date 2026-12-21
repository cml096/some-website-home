# Brasa

A specimen page for a fictional typeface, built as a small front-end showcase for
[some-website.dev](https://some-website.dev). English at `/`, Spanish at `/es`, both prerendered.

The glyphs are [Fraunces](https://github.com/undercasetype/Fraunces) by Undercase Type
(Phaedra Charles and Flavia Zimbardi), under the SIL Open Font License 1.1
(`app/fonts/OFL.txt`). "Brasa" is a made-up name.

## Run it

Needs Node 24 (`.nvmrc`).

```sh
npm i
npm run dev            # http://localhost:3000
npm test               # vitest: dictionaries, CSP helpers, metadata, contrast
npm run build          # production build, two passes (see below)
npm start & npm run verify -- http://localhost:3000
```

`npm run verify` fetches `/`, `/es` and the 404s and checks status, `<html lang>`, and that
every inline `<script>` is allowed by the CSP header.

## Why the build runs twice

The CSP has no `'unsafe-inline'` and no nonce (nonces would force dynamic rendering).
Next.js still emits inline scripts, so `scripts/build.ts`:

1. builds once and hashes every inline script in the prerendered HTML into `csp-hashes.json`;
2. builds again with the same build id, so `next.config.ts` puts those hashes in the header;
3. fails if any shipped inline script is missing from the header or from the routes manifest.

The second pass costs about 2 s locally and 4.4 s on Vercel (15 s total build there).
The build log prints `[build] second pass added …` and warns if the whole build passes 3 minutes.

Unknown URLs are rewritten by `proxy.ts` to prerendered `/http-404` or `/es/http-404` with
status 404: a per-request `notFound()` embeds the URL in inline data, which can't be hashed ahead
of time.

## Font

`scripts/subset-font.sh` rebuilds `app/fonts/brasa.woff2` (all four axes, Latin + Spanish,
~117 KB) and `assets/brasa-og-900.ttf` (static instance for the generated OG images) from a
pinned google/fonts commit.

## Font download

`scripts/kit/build-kit.sh [version]` builds `dist/brasa.zip` for designers: the Fraunces subset
renamed to Brasa as a variable TTF, five static TTFs (100/300/400/600/900 at opsz 72), the web
woff2 + CSS, `OFL.txt` and a `FONTLOG.txt`. `scripts/kit/check_kit.py` checks names, axes,
Spanish glyphs and the zip; CI runs both on every PR. The zip is reproducible (fixed font and zip
timestamps).

To publish a release, push a tag: `git tag v1.0.0 && git push origin v1.0.0`. The
`Release font kit` workflow builds the kit and attaches `brasa.zip`; the site links to
`releases/latest/download/brasa.zip`, so new releases need no site change.

## Deploy

Vercel project `some-website-home`, Build Command `npm run build`, Node 24.x.
`some-website.dev` is the production domain; `www.some-website.dev` redirects to it with a 308.
No analytics, no cookies. The theme choice is kept in localStorage and applied by a tiny inline script before first paint (hashed like the rest).

Use `vercel deploy --target=preview` for previews: without `--target`, the first deploy of a new
project goes to production.
