# Comet Mage · Blender hero test

> **Dec 22, Claude's rebuild (this is what `mage.glb` holds now).** Re-sculpted and repainted with the method of `tools/blender-kit` (crab, chest): `python3 tools/blender-heroes/sculpt/build.py` (pip install bpy scikit-image xatlas scipy opencv-python-headless pillow; about 75 s). It writes the model with its moves, the dye map and the hair map.
> - Kept from ChatGPT's build: the Summoner skeleton match, the split skirt panels and their fitted weights (`skirt.py`), this test page, the drawn face taken from the reference.
> - New: hair as one swept mass with flat flame locks, face and neck without seams, shoulder caps that grow out of the robe, sleeves, sash, boots and soles as clean rings, all paint. Body, boots and hands are a size chunkier for the game camera.
> - 13,936 triangles, one 1024 picture, one material, 1.4 MB with six moves. Dyeing the robe keeps the galaxy.
> - Try him in the game: add `&cls=mage&new=mage` to a link. Switch: `mage` in js/data/newLooks.js (off until the owner says yes).
> - Do NOT run `tools/blender-heroes/mage.py` or `finish.py`: they write ChatGPT's first version over this one.
> - Still visible: the front opening makes a pointed arch while he stands still (it comes from the weights that keep his legs inside the robe when he runs), and flat bands of shade on the cheek very close up.
>
> Everything below describes ChatGPT's first version.

**Ready for art review.** The longer hem now follows the full run without the calf and boot contacts measured in the first build. The best test is Running from the side, followed by Game and Back. The live Mage has not changed.

## Open the comparison

On `chat/blender-mage`, serve the repository root with `python3 -m http.server 8000` and open [the test page](http://localhost:8000/blender-hero-test.html). It uses the same Three.js CDN as the game. The first load also fetches the game's model library.

- **Lineup** shows the Blender Mage, current Mage, Puffer Gunner and Plunder Crab at their game heights. The other three use their own matching clips where available and fall back to idle. The spell buttons drive the new Mage.
- **Game** then **Back** shows the gameplay angle and default PC camera distance. **Body** and **Face** move in closer. Use the angle buttons or drag to turn.
- Select a clip, pause and drag the slider. Try Running near 40% and 90% and Charged_Spell_Cast near 48%. Toggle **Staff** to inspect the hand. **Dye test** changes cloth to crimson, braid to snow, brass to teal and hair to turquoise.

The page uses the game model loader, wardrobe shader, skinned outline, Drowned Keep sun and fill settings, postprocessing and game-distance rim light. The ground is a simple test floor. Spell effects and the live combat controller are absent.

## Visual assessment

These are my visual judgments against the supplied front and turnaround. The earlier scores are from [the first test build](https://github.com/mordis524-ctrl/tidefall/commit/a87c8b83f13da161794b630834e828fe97f441a4).

| Area | First build | Revised | What to look for |
| --- | ---: | ---: | --- |
| Face | 8.6 | 8.8 | Cleaner eyes, lip line and skin shading. The angular jaw and ears are still visible in profile. |
| Body | 8.0 | 8.7 | The night sky reaches the rear hem. Gold shoulder edges sweep upward and the sash crosses the waist cleanly. The shoulder caps are broader than the drawing. |
| Movement | 7.5 | 8.6 | The split panels move independently in the stride. The rear fabric gathers sharply with the heel raised and the cuff compresses in the deepest bend. |
| Game distance | 8.4 | 8.6 | The gold tips, comet and bright hem are the clearest cues. Individual constellation lines are easiest to see in Body view. |

## Two additional passes

1. **Restore the long hem.** The central rear edge moved from 831 mm above the sole to 528 mm in the rest pose. The lining closes the high opening between the legs. Removing hidden upper trouser surfaces kept them from pushing through the fabric. On the initial 64-sample run check, the outer robe still met the trousers at 18 times and the boots at 17 times. The other six clips cleared.
2. **Fit the heel lift.** I used the original joint transforms at the tightest bends to fit the rear cloth to the calf and boot. The two sides share mirrored skin weights. The boot shaft and trouser cuff compress together. The numeric weights are stored in `skirt.py` and require no extra runtime code. The final build keeps the longer hem.

## Needs owner review

- Pause Running near 40% and 90%. The folds are driven by the leg joints. The fabric has no independent swing. Look at the back and the bend in the boot shaft to judge whether that tradeoff works.
- The portrait supplies the facial pigment, with a modeled nose and jaw and a fixed smile. The navy locks show more gold from the front than before. Their tips are still more angular than the painting.
- The Crystal Staff follows the original wrist with the game's fist and equip functions. It points downward in idle and can cross the front of the body. Weapon clearance in live combat remains untested.

## Build and checks

| Item | Result |
| --- | ---: |
| In-game standing height | 1.900 m |
| Rest mesh bounds before game scaling | 0 to 1.89945 m |
| Triangles | 8,844 |
| mage.glb | 567,980 bytes |
| Embedded 1024 × 1024 WebP | 206,432 bytes |
| mage.dye.png / mage.dye.json | 10,915 / 419 bytes |
| mage.hair.png / mage.hair.json | 2,288 / 17 bytes |
| Total runtime files | 581,619 bytes |

- The painted material uses the atlas. Sunfire is an untextured emissive material on the hair tips.
- All 54 joints, node transforms and hierarchy match `assets/models/hero_summoner.glb`. The inverse bind matrices matched byte for byte. The test page plays all seven source clips directly, without copying or changing their tracks. The display group compensates for horizontal hip travel.
- I checked front, back and both profiles in Chromium for Running, Walking, Idle_4, Charged_Spell_Cast, mage_soell_cast, mage_soell_cast_1 and mage_soell_cast_2. The page used local copies of the pinned Three.js modules for testing.
- For each clip I sampled 256 evenly spaced times with Three.js and applied its skinning matrices to the exported vertices. Blender checked the 512 outer robe triangles against 432 trouser and 884 boot triangles. There were **zero outer robe intersections with either set in 1,792 samples**. The check excludes the inner lining and cloth against itself. Sampling cannot rule out contacts between samples or under additional game pose adjustments.
- I ran `tools/dyemap.py` and applied the authored fabric zones. Both the hair and clothing masks had zero coverage over the protected face, ears, neck and hands. A paused 105 × 103 face crop matched pixel for pixel with all four dyes toggled.
- The [front](mage-reference.png) and [turnaround](mage-turnaround.png) are saved beside this note.

## Rebuild

Use Blender 4.3 with NumPy and Pillow available in its Python environment, and Python 3 with NumPy and Pillow for the dye tool. Run these commands from the repository root.

```sh
blender -b -t 4 --python-exit-code 1 -P tools/blender-heroes/mage.py
python3 tools/blender-heroes/finish.py
```

The first command builds the geometry, normals, weights, atlas and GLB in Blender. The exporter preserves the Summoner nodes and rest matrices directly to avoid changing bone axes during an armature round trip. The second command runs the game dye tool, applies the authored zone boundaries and removes the intermediate region map.
