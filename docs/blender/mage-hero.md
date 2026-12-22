# Comet Mage · Blender hero test

**Recommendation — keep this as a comparison build.** The face and the silhouette from behind are the strongest parts. I would review the robe in motion before adopting this method for the other heroes. The live Mage and the game files are unchanged.

## Open the comparison

On `chat/blender-mage`, serve the repository root with `python3 -m http.server 8000` and open [the test page](http://localhost:8000/blender-hero-test.html). It uses the same Three.js CDN as the game. The first load also fetches the game's model library.

- **Lineup** shows the Blender Mage, current Mage, Puffer Gunner and Plunder Crab at their game heights. The other three use their own matching clips where available and fall back to idle. The spell buttons drive the new Mage.
- **Game** then **Back** shows the gameplay angle and default PC camera distance. **Body** and **Face** move in closer. Use the angle buttons or drag to turn.
- Select a clip, pause and drag the slider. Try Running near 30% and Charged_Spell_Cast near 48%. Toggle **Staff** to inspect the hand. **Dye test** changes cloth to crimson, braid to snow, brass to teal and hair to turquoise.

The page uses the game model loader, wardrobe shader, skinned outline, Drowned Keep sun and fill settings, postprocessing and game-distance rim light. The ground is a simple test floor. Spell effects and the live combat controller are absent.

## Visual assessment

| Area | My rating | What to look for |
| --- | ---: | --- |
| Face | 8.6/10 | The projected portrait preserves the confident brows, gaze and closed smile. The nose and jaw have modeled depth. The ear and jaw facets still show in profile. |
| Body | 8.0/10 | Tall proportions, wide cuffs, wrapped jacket and readable star panels. The shoulder caps are rounder and the back hem is considerably higher than in the turnaround. |
| Movement | 7.5/10 | The hands, elbows and shoulders follow the casts. The raised rear vent clears the calves in the sampled poses. The upper trouser mesh still intersects the robe. |
| Game distance | 8.4/10 | The gold crown and blue shoulders are easy to pick out from behind. The comet reads best at middle distance. The constellation lines get lost at normal zoom. |

## Needs owner review

1. **Robe.** The first full-length cut intersected the calves in the run and crouch. The second cut raises the center back and retains the long side panels. This changes the reference silhouette. The opening between the thighs can show the background unusually high up, and the upper trousers can meet the cloth near the waist. The cloth follows the skeleton without a simulation. I stopped at the two-pass limit.
2. **Hair and face.** The navy locks have a harder, more symmetrical silhouette than the drawing and less gold from straight ahead. The gold dominates the back view. The face is a sculpt with the owner's front artwork baked into its UVs. Facial expression is fixed. The second face pass met my 8.5 threshold.
3. **Staff.** The Crystal Staff uses the game's right-hand equip and fist functions. It follows the source wrist, so it points down in idle and swings across the front in some poses. Check clearance before enabling combat. The page does not add arm corrections to the source clips.

## Build and checks

| Item | Result |
| --- | ---: |
| In-game standing height | 1.900 m |
| Rest mesh bounds before game scaling | 0 to 1.89943 m |
| Triangles | 8,972 |
| mage.glb | 568,256 bytes |
| Embedded 1024 × 1024 WebP | 206,358 bytes |
| mage.dye.png / mage.dye.json | 10,897 / 419 bytes |
| mage.hair.png / mage.hair.json | 2,298 / 17 bytes |
| Total runtime files | 581,887 bytes |

- Two materials share one skinned mesh. The painted material uses the atlas. Sunfire uses an untextured emissive color on the tips.
- Compared all 54 joints, node hierarchy, rest transforms and inverse bind matrices against `assets/models/hero_summoner.glb`. The bind matrices matched byte for byte. The test borrows all seven original clips directly at runtime. No clips are baked into the new GLB. The display group compensates horizontal hip travel to keep the comparison framed.
- Checked front, back and both sides of Running, Walking, Idle_4, Charged_Spell_Cast and mage_soell_cast in Chromium. The page also exposes mage_soell_cast_1 and mage_soell_cast_2. Compared Three.js skinned trouser and robe triangles in Blender at 32 times per required clip. No lower trouser intersections remained through the 590 mm rest-height ring. Intersections remained above that ring in all five clips. This sampling does not certify every frame or boot position.
- Ran `tools/dyemap.py`. Color clustering alone grouped some leather with trim and gold hair with metal. The finishing script replaces those guesses with explicit UV zones, preserving the constellation pattern and gold tips. The head, ears, neck and hands use a protected atlas rectangle. Checked both masks for zero coverage there and compared a paused 118 × 135 face crop with and without the four dyes. Zero pixels differed. The test page loaded without console errors using a local mirror of the pinned Three.js modules.
- Both approved pictures are saved as PNGs beside this note. The [front](mage-reference.png) supplies the face pigment. The [turnaround](mage-turnaround.png) guided the side profile, hair, comet and slit.

## Rebuild

Use Blender 4.3 with NumPy and Pillow available in its Python environment, and Python 3 with NumPy and Pillow for the dye tool. Run these commands from the repository root.

```sh
blender -b -t 4 --python-exit-code 1 -P tools/blender-heroes/mage.py
python3 tools/blender-heroes/finish.py
```

The first command builds the geometry, normals, weights, atlas and GLB in Blender. The exporter preserves the Summoner nodes and rest matrices directly to avoid changing bone axes during an armature round trip. The second command runs the game dye tool, applies the authored zone boundaries and removes the intermediate region map.
