#!/bin/bash
# The rock of the pass, both halves: bash build.sh <folder that holds node_modules/@gltf-transform/cli> . Needs: pip install bpy
set -e; cd "$(dirname "$0")"; W=${PASS_OUT:-/tmp/pass}; mkdir -p "$W"; node dump.mjs "$W" | head -1
for h in vale dandle; do python3 rocks.py "$W" $h 3072 2>&1 | grep -E "^low|baked|glb |Error|error"; G="$1/node_modules/.bin/gltf-transform"; "$G" resize "$W/$h.glb" "$W/$h.a.glb" --pattern "*norm*" --width 1536 --height 1536 >/dev/null 2>&1; "$G" webp "$W/$h.a.glb" "$W/$h.b.glb" --quality 78 >/dev/null 2>&1; "$G" meshopt "$W/$h.b.glb" ../../../../assets/models/blender/bloomland/pass_$h.glb --level high 2>&1 | tail -1; cp "$W/${h}_flowers.json" ../../../../assets/models/blender/bloomland/pass_$h.json; done
