#!/bin/bash
# Orren's body with all his clips -> assets/models/blender/bosses/orren_dusk.glb. Needs: pip install bpy scikit-image xatlas opencv-python-headless scipy mapbox_earcut
#   bash tools/atelier/orren/build.sh            build and export
#   bash tools/atelier/orren/build.sh look wake:96 long_hand:39     pictures of single frames -> $WK/orren_dusk_sheet.jpg
set -e; here=$(cd "$(dirname "$0")" && pwd); B=$here/../../../assets/models/blender/bosses; export WK=${WK:-/tmp/orren/}; mkdir -p "$WK"; export PYTHONPATH=$here:$B/source
[ -f "$WK/orren_dusk.pkl" ] || python3 "$B/source/build.py" orren_dusk 1024
if [ "$1" = look ]; then shift; python3 "$B/source/scene.py" orren_dusk view "${VIEW:-hero}" "${SIZE:-420}" 6 "$@"; else python3 "$B/source/scene.py" orren_dusk export "$B/orren_dusk.glb" 84; fi
