#!/usr/bin/env bash
# Rebuilds app/fonts/brasa.woff2: Fraunces (OFL 1.1) with all four axes,
# subset to the characters English and Spanish need. Reproducible: pinned commit.
set -euo pipefail
cd "$(dirname "$0")/.."

COMMIT=4024282d9b0cffcdb8e3024560862746178d741f   # google/fonts, ofl/fraunces, 2026-02-27
BASE="https://raw.githubusercontent.com/google/fonts/${COMMIT}/ofl/fraunces"
WORK=.venv-fonts

python3 -m venv "$WORK"
"$WORK/bin/pip" install --quiet fonttools brotli
curl -fsSL "$BASE/Fraunces%5BSOFT,WONK,opsz,wght%5D.ttf" -o "$WORK/Fraunces.ttf"
curl -fsSL "$BASE/OFL.txt" -o app/fonts/OFL.txt

# Basic Latin, Latin-1 (ñ, tildes, ü, ¿, ¡, ß), general punctuation, euro.
"$WORK/bin/pyftsubset" "$WORK/Fraunces.ttf" \
  --unicodes="U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-203A,U+20AC" \
  --layout-features='*' --flavor=woff2 \
  --output-file=app/fonts/brasa.woff2

ls -l app/fonts/brasa.woff2

# Static instance for generated images (next/og reads TTF, not variable woff2):
# wght 900, opsz 144, SOFT 0, WONK 0, Basic Latin + Latin-1 only.
"$WORK/bin/fonttools" varLib.instancer "$WORK/Fraunces.ttf" wght=900 opsz=144 SOFT=0 WONK=0 \
  --output "$WORK/Fraunces-900.ttf"
"$WORK/bin/pyftsubset" "$WORK/Fraunces-900.ttf" \
  --unicodes="U+0020-007E,U+00A0-00FF,U+2014" --output-file=assets/brasa-og-900.ttf
ls -l assets/brasa-og-900.ttf
