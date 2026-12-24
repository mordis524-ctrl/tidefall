#!/bin/bash
# shoot.sh steps.txt [options]
export THREE_DIR=/home/claude/cdn/node_modules/three BOSS_OUT=${BOSS_OUT:-/home/claude/work/unfin}; cd /home/claude/tf-unfin; s=$1; shift
bash /home/claude/work/heavy.sh node tools/atelier/boss/shoot.mjs /home/claude/work/unfin/$s --boss unfinished --lvl 16 "$@" 2>&1 | grep --line-buffered -v "proxy\|accounts\.\|If a host\|Allowed dom\|README"
