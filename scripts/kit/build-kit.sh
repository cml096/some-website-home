#!/usr/bin/env bash
# Builds and checks the Brasa download kit: dist/brasa/ and dist/brasa.zip.
# Usage: scripts/kit/build-kit.sh [version]   (default 1.0.0; a leading "v" is dropped)
set -euo pipefail
cd "$(dirname "$0")/../.."
source scripts/fraunces-source.sh

VERSION="${1:-1.0.0}"
VERSION="${VERSION#v}"
WORK=.venv-fonts

[ -x "$WORK/bin/python" ] || python3 -m venv "$WORK"
"$WORK/bin/pip" install --quiet $FONTTOOLS
[ -f "$WORK/Fraunces.ttf" ] || curl -fsSL "$BASE/Fraunces%5BSOFT,WONK,opsz,wght%5D.ttf" -o "$WORK/Fraunces.ttf"
curl -fsSL "$BASE/OFL.txt" -o "$WORK/OFL.txt"

"$WORK/bin/python" scripts/kit/build_kit.py "$WORK/Fraunces.ttf" "$WORK/OFL.txt" "$COMMIT" "$VERSION"
"$WORK/bin/python" scripts/kit/check_kit.py dist
