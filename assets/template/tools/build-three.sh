#!/bin/sh
# Builds js/vendor/three.js: only the parts of three.js that js/scene.js
# uses, minified, served from this site instead of the full library from a CDN.
#
# Run it after js/scene.js starts using a new THREE.something:
#   sh tools/build-three.sh
# Needs Node. Installs nothing into this folder (uses a temporary one).

set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
NAMES="$(grep -o 'THREE\.[A-Za-z0-9_]*' "$ROOT/js/scene.js" | sort -u | sed 's/THREE\.//' | paste -sd, -)"

cd "$TMP"
npm init -y >/dev/null
npm install --silent --no-audit --no-fund --cache "$TMP/cache" esbuild@0.24.0 three@0.170.0
echo "export { $NAMES } from 'three';" > entry.js
mkdir -p "$ROOT/js/vendor"
./node_modules/.bin/esbuild entry.js \
  --bundle --format=esm --minify --target=es2020 --legal-comments=none \
  --banner:js="/* three.js r170 (MIT License, mrdoob/three.js): only what js/scene.js uses. Built by tools/build-three.sh */" \
  --outfile="$ROOT/js/vendor/three.js"
echo "Wrote js/vendor/three.js ($NAMES)"
