#!/bin/bash
# go.sh '<json>' : waits for its turn, one browser visit (6 minutes at most), prints the log. What the json may hold: page.mjs
D="$(cd "$(dirname "$0")" && pwd)"; T=/home/claude/work/turn.sh; [ -x $T ] || T="$D/../turn.sh"
"$T" node "$D/page.mjs" "$1" >/tmp/page.log 2>&1; cat /tmp/play.log; tail -3 /tmp/page.log
