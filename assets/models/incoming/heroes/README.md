# The three new starting heroes (Dec 22, from the owner, made in Meshy)

Not rigged, no moves yet, not in the game. Only the pictures on them were shrunk (color 2048, the rest 1024). The shapes are untouched.

| File | Class | Triangles | Claude's score |
|---|---|---|---|
| mage_starweaver.glb | Mage (male) | 10,482 | 9.5 |
| rogue_nightstride.glb | Rogue (female) | 13,153 | 9 |
| ranger_verdant.glb | Ranger (female) | 8,107 | 9 |

- One mesh, one material, about 1 unit tall, feet at y = -0.5, facing +Z, arms out at about 45 degrees.
- Put each one on the same skeleton as `assets/models/hero_summoner.glb`, so every move the heroes already have works on them. `tools/blender-heroes/` did this once for the Comet Mage.
- Watch: the Mage's robe and the Ranger's skirt over running legs, the Ranger's ponytail on her back, the Rogue's belt pouch.
- Then: dye map (`tools/dyemap.py`), hair map (`tools/hairmap.py`), 1024 WebP, and an off switch in js/data/newLooks.js.
