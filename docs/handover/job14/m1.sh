. /home/claude/work/job14/moves.sh m
P="64,-59,65,-53.5"
c="$START;;$(F $P Q);;$(T .7 q1);;$(T 1.18 q2);;$(T 1.32 q3);;$(T 1.55 q4);;s:40;;$(F $P W);;$(T .7 w1);;$(T 1.2 w2);;$(T 1.30 w3);;$(T 1.5 w4);;s:40;;$(F $P melee);;$(T .6 c1);;$(T .98 c2)"
c="$c;;s:40;;$(F 64,-60,65,-52 E);;$(T .8 l1);;$(T 1.3 l2);;$(T 1.66 l3);;$(T 2.3 l4);;s:30;;js:tfBossTest.brain.test.setPhase(3);;s:60;;$(F 64,-61,65,-51 trick);;s:20;;shot:t1;;$(T 1.3 t2);;$(T 2.3 t3);;$(T 2.86 t4);;until:tfBossTest.brain.boss.act?.kind==='caught';;s:2;;shot:t5;;until:tfBossTest.brain.boss.stun>0;;s:2;;shot:t6;;s:30;;shot:t7"
bash /home/claude/work/heavy.sh node $W/drive.mjs $D "?bossTest=vesperlock&lvl=35" "$c" 1280 720
bash $W/sheet.sh $D 4 480 q1 q2 q3 q4 w1 w2 w3 w4 c1 c2 l1 l2 l3 l4 t1 t2 t3 t4 t5 t6 t7
