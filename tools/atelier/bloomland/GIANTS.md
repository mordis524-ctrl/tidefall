# Giants of the Dandledown: rebuild or change one
Files: `clockmane.py`, `pickmenot.py` (body, bones, paint), a `*_clips.py` for each, `far.py` (the still copy for far away). They sit on the boss kit in `assets/models/blender/bosses/source` and on `../redmoon/stonekit.py`.

    pip install bpy scikit-image xatlas opencv-python-headless scipy mapbox_earcut
    export WK=/tmp/work/ && mkdir -p $WK && export PYTHONPATH=$PWD/tools/atelier/bloomland:$PWD/tools/atelier/redmoon:$PWD/assets/models/blender/bosses/source
    cd assets/models/blender/bosses/source
    python3 build.py clockmane 1024                                          (pickmenot 1024)
    python3 scene.py clockmane export ../../bloomland/clockmane.glb 82
    python3 ../../../../../tools/atelier/bloomland/far.py clockmane ../../bloomland/clockmane_far.glb      always last: it writes `rest` into the json

- `height` in js/data/land/bloomGiants.js = json `rest` x `unit`. That is the height of the RESTING model, not of the sleeping one.
- Clockmane: bones `petal1..12` (gold) and `tuft1..12` (seeds) are never keyed. The game shows and hides the mane by their size.
- The Pick-Me-Not has a solver of its own at the end of `pickmenot.py`: petals are fingers with a target on the ground or in the flower, stalk and root are one line through five points.
- Clip times (`hit`) are read from the json by the fights. After changing `drum` look at the 11 frames between two fingers in js/boss/pickMeNot.js.
- Look at it: `assets/models/blender/bosses/blender-creature-test.html?f=../bloomland/clockmane.glb:6.28&hero=1&clip=pounce`. Fight it: `bloomland-giants-test.html?boss=clockmane` (`pickmenot`).
