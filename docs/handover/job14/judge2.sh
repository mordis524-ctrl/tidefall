. /home/claude/work/job14/go.sh; export THREE_DIR=/home/claude/cdn/node_modules/three; W=/home/claude/work/job14; D=/home/claude/work/judge14
c="js:$PUT;;js:PUT(58,-46);;s:60;;js:0;;s:60;;js:1;;s:40;;shot:01_door_from_afar;;js:PUT(61,-55.5);;s:60;;shot:02_door_near;;js:PUT(62.3,-54.2);;s:30;;js:PUT(63.25,-57.5);;s:30;;js:PUT(63.9,-60.1);;s:20;;js:PUT(62.2,-58.6);;s:60;;shot:03_door_all_lit;;js:PUT(64,-61.9);;s:28;;shot:30_entrance_hands_on_the_door;;until:tfScene.scenes.kind==='enter'"
for x in 1.0:31_eye_opens 1.9:32_eye_finds_you 2.4:33_the_door_gives_way 2.75:34_off_the_hinges 3.2:35_he_stands_up 3.8:36_roar 4.9:37_name; do c="$c;;until:tfScene.scenes.time>${x%:*};;shot:entrance_${x#*:}"; done
bash /home/claude/work/heavy.sh timeout 590 node $W/drive.mjs $D "?play&zone=bellwake&lvl=35&new=vesperlock" "$c" 1600 900
cd $D; for f in entrance_*; do mv $f ${f#entrance_}; done
