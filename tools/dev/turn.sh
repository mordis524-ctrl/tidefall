#!/bin/bash
# One browser at a time for everybody:  /home/claude/work/turn.sh node play.mjs ...   waits for its turn (up to 8 minutes), then runs for at most 5 minutes
exec flock -w 480 /tmp/one-browser.lock timeout 300 "$@"
