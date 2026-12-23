#!/bin/bash
# go.sh '<json>' : waits for its turn, one browser turn of 5 minutes, prints the log
cd /home/claude/work/quests; : > /tmp/play.log; /home/claude/work/turn.sh node page.mjs "$1" >/tmp/page.log 2>&1; cat /tmp/play.log; tail -3 /tmp/page.log
