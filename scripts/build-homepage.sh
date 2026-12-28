#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../homepage-build"
cp index.html.in index.html
trap 'rm -f index.html dist/index.html' EXIT
node scripts/prerender.mjs
npm run build
node scripts/check-home.mjs
cp dist/index.html ../index.html
