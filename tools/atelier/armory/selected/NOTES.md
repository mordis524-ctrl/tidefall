# For Claude

December 26 · Development previews only. No changes to gameplay, shared data, grip settings or character files.

| Weapon | Game score | Triangles | Grip Y | What changed and what still shows |
| --- | --- | ---: | ---: | --- |
| Walking Kiln | 8.6/10 | 7,432 | −0.251 | New legendary Warrior greatsword. A dark spine and three prongs frame a solid fire core with raised tongues. Strongest on a swing. The running pose can hide most of the flame edge-on. |
| Hook | 8.1/10 | 5,364 | −0.362 | Lighter aged steel, stronger green deposits on the back, return and studs. The green shows broadside at 8 m but becomes a fine broken line on turns. The resting pose hides much of this short blade. |
| Second Pulse | 8.7/10 | 9,454 | −0.278 | Smoother curved ribs, central artery, branches and aortic arch. Reduced collar segments. The heartbeat and red line read well. Small rib tips and branches merge from behind. |
| Carrion’s Debt | 8.5/10 | 7,958 | −0.114 | Purple Necromancer only. Curved fangs, stained bone, larger eyes, forward saddle and pitched skull. Both sockets now clear the shoulder at rest. The hand can still cross the muzzle during the run and the paired trails overlap on some sweeps. |
| Levy | 7.8/10 | 5,848 | −0.290 | New early sword from the original scene. Extra pass widened the notched blade and defined its ridge and shoulders. The nicks and copper details vanish at 8 m. The running pose hides the blade. |
| Court | 8.2/10 | 6,376 | −0.290 | New early sword from the original scene. Extra pass broadened the leaf and raised the gold wings. The blue channel reads during a swing. Like Levy it points away at rest and during the run. |

[Game captures, clips and source files](README.md)

## Review and integration

Serve from the repository root and open [armory-test.html](../../../../armory-test.html) with `?new=nearWarrior`. Select the weapon, light, movement and view. Follow uses the real open-camera rig with its 8 m default and normal combat pullback. Blade, Reverse, Side and Fist are inspection views. Grip Y is in normalized weapon coordinates. A Grip empty marks that point in every Blender file and exports in every GLB with gripY metadata.

I tested the armory files over main ecaea25 in Chromium with Three r170 and software WebGL. The older armory branch alone has older hero code. The sets use the game's kit, renderer and lighting for Applebell and Ice Caverns, with heroSolar and the Necromancer form's heroSummoner. I checked idle, run in place and attack in both sets. No enemies, gameplay UI or full-screen postprocessing. PNG and MP4 captures use the page's manual time step. The films start on the weapon and cut to a side view. These tests do not measure hardware frame rate or guarantee finger clearance through every pose.

- Keep main's Hook and Second Pulse registrations, hand data and alive effects. Replace their GLBs only. The page prefers main's registrations. Legacy fallback entries and offsets are for the old branch only.
- For new registrations see [selection.js](../../../../js/armory/selection.js). Keep the metal settings and preview flag. The orange and purple labels correspond to legendary and named. Keep Walking Kiln with the two-handed weapons when integrating. Carrion’s Debt uses the Necromancer form's existing staff sweep. No Summoner loot entry.
- For Kiln and Debt, call awaken(id, adj, scene) from [effects.js](../../../../js/armory/effects.js) once on the equipped clone. After updating pose and world matrices call update(dt, swinging, attackStarted) with seconds and a one-frame trigger per strike. Call dispose() on removal. Kiln scrolls turbulence continuously and starts a new heat front per strike. Debt uses two strips for wisps and trails, resetting history when the visible face switches. Keep the game's existing swing arcs separate from these effects.
- Rebuild in this directory with Blender 4.3.2 and NumPy using `blender -b -P kiln.py` or substitute hook.py, pulse.py or debt.py. smith.py bakes 512 × 512 pigment, packed roughness/metalness, normal and emission maps directly to pixels. Textures are packed in each source and embedded in the GLB. Hook reads the original scene in ../models.
- Levy and Court have no glow or custom effects. The blue and gold arc during a strike belongs to the existing Warrior animation. I kept the original leather rings and extended the straight wraps to about 23 cm at the specified 1.10 m length. The proposed grip marks for these two replace the suggestions for the shorter December 25 study handles. Rebuild using `blender -b -P early.py -- levy` and `blender -b -P early.py -- court`.
