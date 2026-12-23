# coop.sh <repo> : waits for memory, then runs rules and looks. Results in /tmp/coop_rules.txt and /tmp/coop_looks.txt
export BOT_MODULES=/home/claude/work/mods BOT_CHROME=/usr/bin/google-chrome; cd $1; rm -f /tmp/coop_*.txt
for t in rules looks; do for n in 1 2 3 4 5 6; do
 for i in $(seq 60); do [ $(free -m | awk 'NR==2{print $7}') -gt 2700 ] && break; sleep 10; done
 timeout 900 node tools/coop/$t.mjs > /tmp/coop_$t.txt 2>&1; grep -q "all good\|WRONG\|problems" /tmp/coop_$t.txt && break; done; done; echo done > /tmp/coop_done.txt
