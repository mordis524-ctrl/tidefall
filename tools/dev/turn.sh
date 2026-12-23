#!/bin/bash
# Two browsers at a time for everybody, first come first served:  /home/claude/work/turn.sh node play.mjs ...   waits (up to 20 minutes), then runs for at most 6 minutes
D=/tmp/browser-line; mkdir -p $D; T=$D/$(date +%s%N)-$$; echo $$ > $T; trap 'rm -f $T' EXIT
for i in $(seq 1 1200); do
  for f in $D/*; do p=$(cat $f 2>/dev/null); [ -n "$p" ] && ! kill -0 $p 2>/dev/null && rm -f $f; done
  if ls $D | sort | head -2 | grep -q "$(basename $T)"; then
    for s in 1 2; do exec 9>/tmp/browser-$s.lock; if flock -n 9; then rm -f $T; timeout 360 "$@"; exit $?; fi; done; fi
  sleep 1; done; echo "no turn in 20 minutes, try again"; exit 75
