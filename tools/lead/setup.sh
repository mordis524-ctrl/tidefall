#!/bin/bash
# Run once at the start of a new chat: puts the lead's test tools where the briefs expect them and installs what they need.
#   bash tools/lead/setup.sh
set -e; here=$(cd "$(dirname "$0")" && pwd)
mkdir -p /home/claude/work/job4-heroes /home/claude/cdn
cp "$here"/* /home/claude/work/; cp "$here/hero-close.mjs" /home/claude/work/job4-heroes/close.mjs; cp "$here/title.mjs" /tmp/title.mjs
cd /home/claude/cdn && npm init -y >/dev/null && npm i --silent three@0.170.0 playwright-core
mkdir -p /home/claude/work/mods/node_modules; ln -sfn /opt/node22/lib/node_modules/playwright /home/claude/work/mods/node_modules/playwright
ln -sfn /home/claude/cdn/node_modules/three /home/claude/work/mods/node_modules/three   # the co-op checks and bots read three from here
ls /opt/node22/lib/node_modules/playwright /usr/bin/google-chrome >/dev/null && echo "browser ok"
echo "ready: export THREE_DIR=/home/claude/cdn/node_modules/three BOT_MODULES=/home/claude/work/mods BOT_CHROME=/usr/bin/google-chrome"
