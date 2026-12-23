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
