# The Long Arm: rebuild or change him
Plan: `docs/design/long-arm.md`. Look at him: `long-arm-test.html?look`. Fight him: `long-arm-test.html` (`&god`, `&hp=40`, `&phase=2`).

    pip install bpy scikit-image xatlas opencv-python-headless scipy mapbox_earcut
    export WK=/tmp/longarm/ && mkdir -p $WK && cd tools/atelier/longarm
    export PYTHONPATH=$PWD:$PWD/../../../assets/models/blender/bosses/source
    python3 forge.py mesh '*'              sculpt everything (15 s); a name or f* redoes only that part
    python3 forge.py outline out.png front,game 640 [gray]     judge the outline first, before any paint
    python3 forge.py bake 2048             color, bumps and corner shadow, metal/roughness/heat (1 min)
    python3 ship.py 1                      bones, clips and pictures into assets/models/blender/longarm/ (leave the 1 out after a change in clips.py only)
    python3 cloth.py                       the cloak's cloth and the night floor

| File | What |
|---|---|
| `long_arm.py` | shapes, joints, paint. `clips.py` how he moves |
| `js/boss/longArm/rope.js` | chain and cloak, pure math (`node tools/longarm/check.mjs`) |
| `js/boss/longArm/body.js` | model, iron shader, chain, fist, heart, cloak. Knows nothing about fighting |
| `js/boss/longArm/fight.js`, `arena.js`, `ground.js` | moves; sparks, waves, pillars; furrow, rib shadows, night |
| `js/data/longArm.js`, `js/data/bossBarLongArm.js`, `js/audio/longArmSounds.js` | numbers, boss bar, sounds |

Good to know: heat is painted in the blue of `metal.webp`; which part of him glows how much is decided by where it sits (`uSlit`, `uStump`, `uHeart` in body.js), for links by link. The chain has 14 links and reaches 7 m; thrown farther, the links come apart and white-hot cords show between them.
