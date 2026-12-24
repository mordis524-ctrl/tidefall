#!/bin/bash
# After every merge, before every push: no conflict marks left, and every changed script can be read.   bash tools/dev/safe.sh [compare with]
cd "$(git rev-parse --show-toplevel)"; bad=0
if git grep -lE '^(<<<<<<< |>>>>>>> )' -- '*.js' '*.mjs' '*.css' '*.html' '*.md' '*.json'; then echo "CONFLICT MARKS"; bad=1; fi
for f in $(git diff --name-only --diff-filter=d "${1:-origin/main}" -- 'js/*.js'); do node --check --input-type=module < "$f" >/dev/null 2>&1 || { echo "CANNOT BE READ $f"; bad=1; }; done
[ $bad = 0 ] && echo "safe to push"; exit $bad
