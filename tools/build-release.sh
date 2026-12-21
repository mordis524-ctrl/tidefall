#!/usr/bin/env bash
# RELEASE: copy only what the game needs to run into dist/ (gitignored), so a site can serve the game alone,
# without AGENTS.md, HANDOFF.md, docs/, tools/ or the test pages.
#   bash tools/build-release.sh          (from anywhere; it works from the repo root)
# Then serve dist/ (e.g. `cd dist && python3 -m http.server 8792`) and open http://localhost:8792/?play to check it.
# What goes in: index.html, css/, js/, assets/ (minus assets/models/incoming/, the props waiting to be used, and
# preview pictures the dye/hair tools leave behind). Three.js still loads from cdn.jsdelivr.net (import map in index.html).
# Nothing here deploys or changes any website setting.
set -euo pipefail
cd "$(dirname "$0")/.."

OUT=dist
rm -rf "$OUT"
mkdir -p "$OUT"

cp index.html "$OUT/"
cp -R css js assets "$OUT/"

# not needed at runtime
rm -rf "$OUT/assets/models/incoming"
find "$OUT" \( -name '__pycache__' -o -name '.DS_Store' \) -prune -exec rm -rf {} +
find "$OUT" \( -name '*.dye-preview.png' -o -name '*.hair-preview.png' -o -name '*.py' -o -name '*.blend' -o -name '*.blend1' \) -delete

# safety check: the game must not reach outside what we copied (docs/, tools/, test pages)
if grep -rnE "(\.\./|['\"\`(])(docs|tools)/" "$OUT/css" "$OUT/index.html" >/dev/null 2>&1; then
  echo "WARNING: something in dist/ still points at docs/ or tools/:" >&2
  grep -rnE "(\.\./|['\"\`(])(docs|tools)/" "$OUT/css" "$OUT/index.html" >&2 || true
fi

files=$(find "$OUT" -type f | wc -l | tr -d ' ')
size=$(du -sh "$OUT" | cut -f1)
echo "dist/ ready: $files files, $size"
