#!/bin/bash
# go.sh '<json>' : waits for its turn (as long as it takes), one browser visit (6 minutes at most), prints the log. What the json may hold: page.mjs
D="$(cd "$(dirname "$0")" && pwd)"; T=/home/claude/work/turn.sh; [ -x $T ] || T="$D/../turn.sh"; : >/tmp/play.log; date +"start %T"
while :; do "$T" node "$D/page.mjs" "$1" >/tmp/page.log 2>&1; [ $? = 75 ] || break; done; cat /tmp/play.log; tail -3 /tmp/page.log; date +"end %T"
