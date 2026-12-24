#!/bin/bash
# bot.sh out seeds tries : three classes, summary only
cd /home/claude/work/unfin; timeout 1500 bash bots.sh --classes ${4:-warrior,ranger,mage} --skills good --tries $3 --seeds $2 --out $PWD/$1.json 2>&1 | grep "^emberDepths |\|ERR\|Error"; python3 by.py $1.json
