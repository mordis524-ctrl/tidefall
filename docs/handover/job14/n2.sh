. /home/claude/work/job14/moves.sh n2; P="64,-59,65,-53.5"
c="$START;;$(F $P melee);;$(T .99 c1);;$(T 1.14 c2);;s:40;;$(F 64,-60,65,-52 E);;$(T 2.0 l3);;until:!tfBossTest.brain.boss.act;;js:SET(64,-56,66,-50);;s:60;;js:tfScene.show('die')"
for x in .08:d00 .22:d01 .5:d02 .8:d03 1.18:d04 1.7:d05 2.3:d06 2.9:d07 3.6:d08 4.4:d09 5.0:d10 6.1:d11 6.5:d12; do c="$c;;until:tfScene.scenes.time>${x%:*};;shot:${x#*:}"; done
bash /home/claude/work/heavy.sh timeout 590 node $W/drive.mjs $D "?bossTest=vesperlock&lvl=35" "$c" 1280 720
cd $D; for p in "c1 380 150" "c2 380 150" "l3 380 170"; do set -- $p; ffmpeg -v error -y -i $1.jpg -vf "crop=560:315:$2:$3,scale=1280:720" z_$1.jpg; done
bash $W/sheet.sh $D 4 560 z_c1 z_c2 z_l3 d00 d01 d02 d03 d04 d05 d06 d07 d08 d09 d10 d11 d12
