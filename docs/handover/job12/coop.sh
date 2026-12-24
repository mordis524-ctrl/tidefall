#!/bin/bash
# coop.sh rules|looks|scenes [options]
export BOT_MODULES=/home/claude/work/mods BOT_CHROME=/usr/bin/google-chrome; cd /home/claude/tf-unfin; t=$1; shift
bash /home/claude/work/heavy.sh node tools/coop/$t.mjs "$@" 2>&1 | grep --line-buffered -v "proxy\|accounts\|If a host\|Allowed\|README" | cut -c1-900
