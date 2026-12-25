#!/bin/sh
# Refresh the locally vendored Three.js r128 bundle used by index.html.
# Needs network access. The game already ships with vendor/three.min.js.
set -e
cd "$(dirname "$0")/.."
mkdir -p vendor
curl -fsSL -o vendor/three.min.js https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js
echo "Saved vendor/three.min.js"
