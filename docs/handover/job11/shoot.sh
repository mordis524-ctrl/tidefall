#!/bin/bash
# shoot.sh steps.txt [options]
export THREE_DIR=/home/claude/cdn/node_modules/three BOSS_OUT=${BOSS_OUT:-/home/claude/work/hush}; cd /home/claude/tf-hush; s=$1; shift
bash /home/claude/work/heavy.sh node tools/atelier/boss/shoot.mjs /home/claude/work/hush/$s --boss hush --lvl 10 "$@" 2>&1 | grep --line-buffered -v "proxy\|accounts\.\|If a host\|Allowed dom\|README"
