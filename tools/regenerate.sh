#!/usr/bin/env bash
# Rebuild every generated file from its source, in dependency order, then run the static checks.
#   tools/regenerate.sh           essays, detail loader, world bake, asset stamps
#   tools/regenerate.sh --all     also the essay art, the font subsets and the share-card images
# Each step only rewrites files whose inputs changed, so a clean tree stays clean.
# Not covered: assets/*-detail.js come from tools/model-*.py, which need Blender (see README.md).
set -euo pipefail
cd "$(dirname "$0")/.."
all=false; [[ "${1:-}" == "--all" ]] && all=true
step(){ printf '\n== %s\n' "$*"; }
if $all; then step 'essay art';     python3 tools/essay-art.py; fi
step 'essay pages';                 python3 tools/build-essays.py
if $all; then step 'font subsets';  python3 tools/portfolio-font-subset.py
              step 'share cards';   node tools/share-cards.js; fi
step 'island detail loader';        node tools/make-detail-loader.cjs
step 'world bake';                  node tools/bake-world.cjs
step 'asset stamps';                python3 tools/stamp-assets.py
step 'static checks';               node tools/run-checks.cjs --static
