#!/bin/bash
export BOT_MODULES=/home/claude/work/mods BOT_CHROME=/usr/bin/google-chrome; cd /home/claude/tf-unfin
bash /home/claude/work/heavy.sh node tools/bots/run.mjs --zones emberDepths --boss unfinished --part boss --log --weapon rare "$@" 2>&1 | grep --line-buffered -v "proxy\|accounts\|If a host\|Allowed\|README"
