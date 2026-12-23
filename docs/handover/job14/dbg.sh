export BOT_MODULES=/home/claude/work/mods BOT_CHROME=/usr/bin/google-chrome; cd /home/claude/tf-job14
export THREE_DIR=/home/claude/cdn/node_modules/three
bash /home/claude/work/heavy.sh node tools/bots/duel.mjs --tries 2 --classes ${1:-warrior,ranger,mage} 2>&1 | grep -v accounts.google | cut -c1-600
