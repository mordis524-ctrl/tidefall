# waits until a helper writes a ready line, at most ~9.5 minutes
f() { cat /home/claude/work/job*-{stage*,ready}.txt 2>/dev/null | md5sum; }; S=$(f); for i in $(seq 28); do sleep 20; [ "$(f)" != "$S" ] && break; done
date +%H:%M; for j in 9:stage4 11:ready 12:ready 14:ready 13:ready 19:ready 10:ready; do F=/home/claude/work/job${j/:/-}.txt; [ -f $F ] && echo "job ${j%%:*}: $(tail -1 $F)"; done; ls /home/claude/work/job*-stage4* 2>/dev/null
for d in /home/claude/tf-job*; do echo "$(basename $d) $(git -C $d log --format='%h %ar %s' -1 | cut -c1-130)"; done
