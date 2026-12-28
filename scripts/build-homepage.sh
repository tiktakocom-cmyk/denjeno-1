#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../homepage-build"
node scripts/prerender.mjs
npm run build
node scripts/check-home.mjs
cp dist/index.html ../index.html
