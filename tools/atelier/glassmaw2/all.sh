# after a change: bash all.sh [paint] [skel]   (moves and build always)
set -e
case " $* " in *" paint "*) python3 paint.py;; esac
case " $* " in *" skel "*) python3 skel.py | grep -E 'bones|jaw|reached';; esac
python3 moves.py; python3 build.py 2>&1 | grep -E '^triangles|Error|error'; node light.mjs raw.glb glassmaw.glb | grep -v prune; ls -la glassmaw.glb; cp glassmaw.glb /home/claude/tidefall/assets/models/blender/bosses/glassmaw2.glb
