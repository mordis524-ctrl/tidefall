# Redmoon giants: rebuild or change one
Files: `stonekit.py` (blocks, painted stone, tiled roofs, flowers), `longlegs_arch.py`, `old_vinegar.py`, `shepherd.py` + `shepherd_crook.py`, and a `*_clips.py` for each. They sit on the boss kit in `assets/models/blender/bosses/source`.

    pip install bpy scikit-image xatlas opencv-python-headless scipy mapbox_earcut
    export WK=/tmp/work/ && mkdir -p $WK && export PYTHONPATH=$PWD/tools/atelier/redmoon:$PWD/assets/models/blender/bosses/source
    cd assets/models/blender/bosses/source
    python3 build.py longlegs_arch 1536      (old_vinegar 1024, shepherd 1536, shepherd_crook 512)
    python3 scene.py longlegs_arch export ../../redmoon/longlegs_arch.glb 80

- Bones called `sock_*` hold no geometry. The game hangs water, jets, smoke and light on them.
- After a new export, `height` in js/data/land/redmoonGiants.js must be the model's full height in metres.
- Look at it: `assets/models/blender/bosses/blender-creature-test.html?f=../redmoon/shepherd.glb:9.57&hero=1&clip=sweep`. Fight it: `redmoon-giants-test.html?boss=arch` (`vinegar`, `shepherd`).

# The Hitch (main quest 7) has no Blender file
He is rope built in code, so that he can tie himself into another knot at any time: shapes, rope and physics in `js/fx/hitchRope.js` (`KNOTS`), body and props in `js/fx/hitchLooks.js`, the late shadow in `js/fx/lateShadow.js`, rules in `js/boss/hitch.js`, numbers in `js/data/land/hitch.js`. Fight him: `redmoon-giants-test.html?boss=hitch` (`&phase=2`, `&phase=3`, `&mode=story`, `&mode=hard`, `&god`). Never give him anything that looks like a head, hands or shoulders.
