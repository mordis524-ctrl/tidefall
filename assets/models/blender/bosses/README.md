# Blender bosses

Seven bosses and four boss weapons, sculpted, painted, rigged and animated from scratch in Blender (Python only, no Meshy).
**In the game since Dec 22 2026 (js/data/newLooks.js), all but the geode boss.** `all_bosses.jpg` shows each one beside the boss it would replace, at the real camera angle.

| File | Boss | Height in the game | Size | Clips | Claude's rating |
|---|---|---|---|---|---|
| `brasscap.glb` | Brasscap the Burrower | 4.8 m | 709 KB | idle, walk, attack, groundbreak, burrow, aftershock, roar, stunned | 9 |
| `mistralune.glb` | Mistralune | 7.4 m | 741 KB | idle, walk, attack, starfall, moon_halo, falling_stars, roar, stunned | 9 |
| `orren.glb` | Orren, Keeper of Dusk | 5.0 m | 866 KB | idle, walk, attack, minute_hands, caged_chorus, broken_hour, roar, stunned | 9 |
| `frost_troll.glb` | The Frost Troll | 4.8 m | 809 KB | idle, walk, attack, spike_trail, hammer_slam, icefall, avalanche, charge, roar, stunned | 9.5 |
| `drowned_captain.glb` | The Drowned Captain | 5.0 m | 734 KB | idle, walk, attack, anchor_throw, anchor_yank, anchor_wrench, tide_surge, call_the_crew, broadside, salute, roar, stunned | 9.5 |
| `drowned_captain_near.glb` | The same, finer (ChatGPT, Dec 26), in the game since Dec 26, switch `captainFine`, with `drowned_captain_anchor_near.glb` and `drowned_captain_lantern_near.glb` | 5.0 m | 1.1 MB | the same 12 | 9 |
| `forge_tyrant.glb` | The Forge Tyrant | 5.0 m | 835 KB | idle, walk, attack, magma_lob, flame_sweep, floor_eruption, cataclysm, overheat, roar, stunned | 9 |
| `geode.glb` | Crystal geode boss (no name yet) | 4.8 m | 729 KB | idle, walk, attack, ricochet_shards, prism_beam, mirror_clones, prism_storm, geode_shell, shell_idle, shell_open, roar, stunned | 8.5 |

| Weapon | Held by | Size | Rating |
|---|---|---|---|
| `frost_troll_hammer.glb` | Frost Troll | 172 KB | 9 |
| `drowned_captain_anchor.glb` | Drowned Captain, right hand | 205 KB | 9 |
| `drowned_captain_lantern.glb` | Drowned Captain, left hand | 129 KB | 9 |
| `forge_tyrant_hammer.glb` | Forge Tyrant | 133 KB | 9 |

## Look at them
Serve the repo and open `assets/models/blender/bosses/blender-creature-test.html?f=brasscap.glb:4.8&old=basaltBrute:4.81&hero=1&clip=groundbreak`.
All options are listed at the top of that page.

## Clips
- The `.json` beside each boss lists every clip: length, whether it loops, the second the hit lands, and a note. Hit times match the warning times in `js/data/valeGiants.js`, `js/data/larkglassWatch.js` and `js/data/bossKits.js`. The geode boss has no numbers in the game yet, so its times are a first guess.
- `roar` is the entrance, `stunned` loops, `attack` is the plain melee hit.

## For whoever wires them in
- `js/models.js`: add an entry with `url`, `height` (table above) and `alias: { walking: 'walk', running: 'walk', run: 'idle' }`. Without the `run` alias, `spawnModel` starts on whichever clip comes first.
- World bosses and Orren get a colour tint from `localStats` in `js/bellwake/foes.js`. Switch the tint off for these models or their paint is lost.
- These bodies move themselves up and down: `burrow`, `avalanche`, `prism_storm`, `mirror_clones`, `shell_*`. Brasscap's brain also moves him with `e.lift`; use one or the other. `avalanche` only hops, so keep the game's lift there.
- `broken_hour`, `prism_beam` and `mirror_clones` turn the whole body themselves.
- `anchor_throw` flies the anchor forward for the preview. The game hides the held anchor and throws its own, with the chain.
- Weapons sit on their own bone (`weapon`, `lantern`), not on the hand. The `.json` gives bone, length, grip height, shaft direction and striking side in the resting pose; the test page shows how to mount them. Weapon GLBs are 1 unit tall, centred, standing up.
- Turn on the outline with `outlineSkinned`, like every other model. One 1024 WebP texture each.

## Change or rebuild one
`source/` holds one Python file per piece plus the shared kit (`bk.py` shapes, bones, paint and movement; `build.py` sculpts and paints; `scene.py` rigs, renders and exports; `sdf.py` is from the Tidefall Blender kit).

    pip install bpy scikit-image xatlas opencv-python-headless scipy mapbox_earcut
    cd source && export WK=/tmp/work/ && mkdir -p $WK
    python3 build.py brasscap 1024
    python3 scene.py brasscap export ../brasscap.glb 84
    python3 scene.py brasscap view hero,front,back 700 14 groundbreak:35
