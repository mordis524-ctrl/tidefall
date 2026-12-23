. /home/claude/work/job14/moves.sh m2
c="$START;;$(F 64,-59,65,-53.5 Q);;$(T 1.32 q3);;s:60;;$(F 64,-59,65,-53.5 W);;$(T .8 w1);;s:60;;js:tfBossTest.brain.test.setPhase(3);;s:80;;$(F 64,-61,65,-51 R);;$(T 2.3 r1);;$(T 3.1 r2);;s:4;;shot:r3;;s:80;;js:SET(64,-58,64.6,-53.4);;s:40;;shot:idle;;js:(()=>{const c=C.camera,b=tfBossTest.brain.boss.g.position;window.NEAR=()=>{c.position.set(b.x+2.2,2.6,b.z+7.6);c.lookAt(b.x,2.5,b.z);};const r=C.renderer.render;})()"
bash /home/claude/work/heavy.sh node $W/drive.mjs $D "?bossTest=vesperlock&lvl=35" "$c" 1280 720
bash $W/sheet.sh $D 3 640 q3 w1 r1 r2 r3 idle
