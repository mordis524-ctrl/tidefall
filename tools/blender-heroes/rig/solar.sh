#!/bin/bash
# The Warrior for the camera behind the hero, from the raw model to the finished files:  tools/blender-heroes/rig/solar.sh <folder with warrior_solar.glb>
# (branch originals, heroes/warrior_solar.glb and heroes/solar_moves.glb; needs bpy, numpy, scipy, opencv, Pillow)
set -e; R=$(cd "$(dirname "$0")" && pwd); cd "$R/../../.."
python3 $R/build.py "$1" solar assets/models/hero_solar.glb
python3 $R/twohands.py heroSolar
python3 $R/dualwield.py heroSolar
python3 $R/stances.py heroSolar
python3 $R/runs.py heroSolar
python3 $R/solar_moves.py "$1"          # real human moves (needs solar_moves.glb in the same folder); after runs.py, it replaces that run
python3 $R/solar_two.py "$1"            # the same swings with both hands on the handle
python3 $R/solar_anime.py "$1"          # his third hit, anime style (switch animeSwing)
python3 $R/wrists.py solar          # then, with the game running: solar_true.py (both hands) and solar_one.py (one hand), see the top of each
python3 $R/maps.py solar
