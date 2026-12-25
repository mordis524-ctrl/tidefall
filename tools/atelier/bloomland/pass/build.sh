#!/bin/bash
# The rock of the pass, both halves: bash build.sh <folder that holds node_modules/@gltf-transform/cli> [vale|dandle] . Needs: pip install bpy scipy. Half a minute.
set -eo pipefail; cd "$(dirname "$0")"; W=${PASS_OUT:-/tmp/pass}; O=../../../../assets/models/blender/bloomland; mkdir -p "$W"; node dump.mjs "$W" >/dev/null
[ -f "$O/pass_stone.webp" ] || python3 stone_paint.py "$O/pass_stone.webp"
for h in ${2:-vale dandle}; do python3 crag.py "$W" $h 2>&1 | grep -vi warning | grep -E "s$|Error|error"; "$1/node_modules/.bin/gltf-transform" meshopt "$W/$h.raw.glb" "$O/pass_$h.glb" --level medium 2>&1 | tail -1; cp "$W/$h.json.out" "$O/pass_$h.json"; done; ls -la "$O"/pass_*
