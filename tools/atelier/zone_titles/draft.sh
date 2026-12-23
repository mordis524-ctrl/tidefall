#!/bin/bash
# draft.sh place [samples] [only]: a quick small draft in $OUT (default /home/claude/work/job7), the game files stay untouched. W=1920 for a big one
cd "$(dirname "$0")/../../.." ; O=${OUT:-/home/claude/work/job7}; mkdir -p $O/d_out
python3 tools/atelier/zone_titles/make.py $1 $O/draft --w ${W:-960} --samples ${2:-8} --only ${3:-full,depth} --out $O/d_out
