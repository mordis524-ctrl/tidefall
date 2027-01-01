# The new Nolan (Jan 1, 2027): how he is made again

Source: `../nolan_meshy_locked.glb` (untouched Meshy model, task 01a2d252-81db-7723-b948-9d9e02197406). No Meshy credits used after it.
Copy this folder somewhere outside the repo, then inside it:

    mkdir -p src
    python3 load.py <path to nolan_meshy_locked.glb>
    python3 fingers.py && python3 slim.py && python3 collar.py && python3 bake.py
    # then, in the game's folder (main):
    python3 tools/blender-heroes/rig/nolan2.py <this folder>

Needs bpy, pymeshlab, trimesh, embreex, xatlas, numpy, scipy, Pillow, matplotlib.
`low1.npz`, `masks.npz`, `n_color.png` are the finished results (about 30,600 triangles), so only nolan2.py is needed to rig him again.
Tried from scratch on Jan 1: same mesh and same paint as in the game.
