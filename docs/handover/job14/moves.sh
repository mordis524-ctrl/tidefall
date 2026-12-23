. /home/claude/work/job14/go.sh; export THREE_DIR=/home/claude/cdn/node_modules/three; W=/home/claude/work/job14; D=$W/${1:-m}; mkdir -p $D; shift
SET="(window.SET=(bx,bz,hx,hz)=>{const b=tfBossTest.brain.boss;b.g.position.set(bx,0,bz);const p=tfVale.player.position,c=C.camera.position;c.x+=hx-p.x;c.z+=hz-p.z;p.set(hx,0,hz);tfVale.player.rotation.y=Math.atan2(bx-hx,bz-hz);})&&0;tfScene.skip(true);tfBossTest.st.invuln=1e9;tfBossTest.brain.test.setAi(false);document.getElementById('bossTest').style.display='none'"
START="until:tfScene.scenes.kind==='enter';;until:tfScene.scenes.time>.6;;js:$SET;;s:20"
F(){ echo "js:SET($1);;s:4;;js:tfBossTest.brain.test.fire('$2')"; }
T(){ echo "until:!tfBossTest.brain.boss.act||tfBossTest.brain.boss.act.t>=$1;;shot:$2"; }
