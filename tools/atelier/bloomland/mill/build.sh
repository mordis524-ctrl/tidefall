#!/bin/bash
# The whole windmill: bash build.sh <folder that holds node_modules/@gltf-transform/cli> . Needs: pip install bpy
set -e; cd "$(dirname "$0")"; export MILL_OUT=${MILL_OUT:-/tmp/mill}; ROOT=../../../..; mkdir -p "$MILL_OUT"
python3 mill.py | grep -v Info; python3 bake.py 3072 2>&1 | grep -E "baked|glb|Error" ; cp "$MILL_OUT/mill.json" $ROOT/assets/models/blender/bloomland/mill.json
"$1/node_modules/.bin/gltf-transform" webp "$MILL_OUT/mill_full.glb" "$MILL_OUT/mill_small.glb" --quality 80 >/dev/null 2>&1; "$1/node_modules/.bin/gltf-transform" meshopt "$MILL_OUT/mill_small.glb" $ROOT/assets/models/blender/bloomland/mill.glb --level high | tail -1; ls -la $ROOT/assets/models/blender/bloomland/mill.*
