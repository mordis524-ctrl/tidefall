#!/bin/bash
# The rock of the pass, both halves: bash build.sh <folder that holds node_modules/@gltf-transform/cli> . Needs: pip install bpy
set -e; cd "$(dirname "$0")"; W=${PASS_OUT:-/tmp/pass}; mkdir -p "$W"; node dump.mjs "$W" | head -1
for h in vale dandle; do python3 rocks.py "$W" $h 3072 2>&1 | grep -E "^low|baked|glb |Error|error"; "$1/node_modules/.bin/gltf-transform" meshopt "$W/$h.glb" ../../../../assets/models/blender/bloomland/pass_$h.glb --level medium 2>&1 | tail -1; cp "$W/${h}_flowers.json" ../../../../assets/models/blender/bloomland/pass_$h.json; done
