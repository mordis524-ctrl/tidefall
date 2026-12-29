# all.sh "ru" [paint]
cd /home/claude/work
if [ "$2" = paint ]; then for n in $(echo $1|fold -w1); do python3 paint.py $n >/dev/null; done; fi
python3 bake_moves.py $1 | awk '{if($8>0.03) print}'
for n in $(echo $1|fold -w1); do python3 build.py $n 2>&1 | grep -E "MB|Error" ; done; for f in razzmatazz unwrapped; do node light.mjs out/$f.glb ../tidefall/assets/models/blender/bosses/$f.glb; done
