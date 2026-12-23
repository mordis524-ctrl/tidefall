. /home/claude/work/job14/go.sh; export THREE_DIR=/home/claude/cdn/node_modules/three; W=/home/claude/work/job14; mkdir -p $W/e
c="js:document.getElementById('bossTest').style.display='none';;until:tfScene.scenes.kind==='enter'"; for x in 0.6:e1 1.2:e2 1.9:e3 2.35:e4 2.7:e5 3.1:e6 3.75:e7 4.8:e8; do c="$c;;until:tfScene.scenes.time>${x%:*};;shot:${x#*:}"; done
c="$c;;until:!tfScene.scenes.active;;s:45;;shot:e9"
bash /home/claude/work/heavy.sh node $W/drive.mjs $W/e "?bossTest=vesperlock&lvl=35" "$c" 1280 720; bash $W/sheet.sh $W/e 3 640 e1 e2 e3 e4 e5 e6 e7 e8 e9
