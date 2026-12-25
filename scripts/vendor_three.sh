#!/bin/sh
# Optional: download Three.js r128 locally so the game also works offline.
# Needs network access. After running, change the <script src="https://cdnjs..."> tag in
# index.html to: <script src="vendor/three.min.js"></script>
set -e
cd "$(dirname "$0")/.."
mkdir -p vendor
curl -L -o vendor/three.min.js https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js
echo "Saved vendor/three.min.js"
