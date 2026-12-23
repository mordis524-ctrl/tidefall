#!/bin/bash
# shoot.sh steps.txt [options]
export THREE_DIR=/home/claude/cdn/node_modules/three BOSS_OUT=${BOSS_OUT:-/home/claude/work/job10}; cd /home/claude/tf-job10; s=$1; shift
bash /home/claude/work/heavy.sh node tools/atelier/boss/shoot.mjs /home/claude/work/job10/$s "$@" 2>&1 | grep --line-buffered -v "proxy\|accounts\.\|If a host\|Allowed dom\|README"
