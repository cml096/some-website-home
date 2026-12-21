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
SRC="$WORK/Fraunces-$COMMIT.ttf"
[ -f "$SRC" ] || curl -fsSL "$BASE/Fraunces%5BSOFT,WONK,opsz,wght%5D.ttf" -o "$SRC"
echo "$FRAUNCES_SHA256  $SRC" | shasum -a 256 -c --quiet - || { echo "source font does not match the pinned sha256"; exit 1; }
curl -fsSL "$BASE/OFL.txt" -o "$WORK/OFL.txt"

"$WORK/bin/python" scripts/kit/build_kit.py "$SRC" "$WORK/OFL.txt" "$COMMIT" "$VERSION"
"$WORK/bin/python" scripts/kit/check_kit.py dist "$VERSION" "$COMMIT"
