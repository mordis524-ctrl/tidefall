# Armor candidates for the Tidefall hero

Five free GLBs are in `assets/models/armor/incoming/`. Folder names group pieces for fitting. Each file contains one mesh on its own node and can move as a rigid object. Triangle counts below are calculated from the GLB accessors. Ratings are provisional style judgments. Live hero fit, clearance during swings, and overhead appearance still need a fitting pass.

## Knight plate — 8/10

Quaternius. **Creative Commons Zero v1.0 Universal (CC0 1.0)**. Commercial use allowed, no attribution required. [Knight helmet source and conversion credit](https://github.com/ilrein/warptracker/blob/main/ASSETS.md) · [Chest source](https://quaternius.com/packs/ultimaterpg.html).

| File in knight-plate | Bytes | Triangles | Fit |
|---|---:|---:|---|
| helmet.glb | 42,916 | 772 | Standalone helmet → mixamorigHead |
| chest.glb | 39,920 | 704 | Standalone metal cuirass → mixamorigSpine2 |

Two independent pieces from different Quaternius packs. The helmet is the easiest first fitting test. The chest import node has scale 100 and a rotated parent-space basis. Fit using the whole scene transform. Shoulder, hand, leg and foot pairs are missing.

## Scout leather — 7/10

Quaternius. **Creative Commons Zero v1.0 Universal (CC0 1.0)**. No attribution required. [Source bundle](https://poly.pizza/bundle/Ultimate-RPG-Items-Bundle-h8mhlZ0dG8) · [License and GLB provenance](https://github.com/Vitexus/ishtaria-client/blob/main/assets/quaternius/ultimate-rpg-items/License.txt).

| File in scout-leather | Bytes | Triangles | Fit |
|---|---:|---:|---|
| chest.glb | 17,452 | 288 | Rigid torso → mixamorigSpine2 |
| glove.glb | 40,796 | 456 | One glove, opposite side requires mirroring |

The plain leather silhouette suits starter gear. Check glove handedness, wrist alignment and clearance against the closed weapon hand before mirroring. These are individually supplied props. Head, shoulder, leg and foot pieces are missing.

## Gilded plate — 8/10

Quaternius. **Creative Commons Zero v1.0 Universal (CC0 1.0)**. No attribution required. [Author's pack](https://quaternius.com/packs/ultimaterpg.html) · [Model preview](https://mint.gg/free-3d-models/golden-knight-armor) · [Download provenance](https://github.com/Vitexus/ishtaria-client/blob/main/assets/quaternius/ultimate-rpg-items/License.txt).

`gilded-plate/chest.glb` is **58,064 bytes, 1,040 triangles**. The horned shoulder silhouette and gold finish should read well at combat distance. The decorative shoulders and tassets move with the cuirass as one mesh. Attach to mixamorigSpine2 and check overhead swings for clipping. No independent shoulder pads or other slots.

## Search notes

Meshy Community was accessible. Shielded Iron Sentinel is advertised as a whole armed figure with over three million faces. The listing did not establish separate armor. Quaternius’s [Modular Character Outfits](https://quaternius.com/packs/modularcharacteroutfitsfantasy.html) uses humanoid skinning and includes only part of the collection for free. [CH0SAN's Modular Warrior](https://ch0san.itch.io/modular-warrior) also uses a shared rig. The author permits commercial game use in the comments, but a clear standalone redistribution license for committing the source meshes was not established.

No texture resizing was necessary. No set covers all six requested slots. Distinct leg guards, boots and independently moving pauldrons are the main gaps.
