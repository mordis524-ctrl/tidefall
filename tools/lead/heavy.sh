#!/bin/bash
# heavy.sh <command...> : runs anything heavy (Chrome, Blender, bots, co-op) in one of TWO slots shared by all workers,
# and waits until 1.8 GB is free. The machine has 2 cores and 8 GB. Never hold a slot while thinking: one command, then out.
mkdir -p /tmp/heavy; while :; do for s in 1 2; do exec 9>/tmp/heavy/$s; if flock -n 9; then
  for i in $(seq 60); do [ "$(free -m | awk 'NR==2{print $7}')" -gt 1800 ] && break; sleep 3; done
  "$@" 9>&-; r=$?; exit $r; fi; exec 9>&-; done; sleep 2; done
