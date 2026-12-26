# Armory review · December 25, 2026

This is a development page only. Run a local web server from the repo root and visit /armory-test.html. The review uses the game's core renderer, zone lights, actual kit pieces, hero models and weapon loader. Applebell and Ice Caverns are small test sets. There are no enemies, gameplay UI or full-screen post effects. Run plays the running clip in place. Follow uses the open camera at its default 8 m / 55° and normal combat pullback. The other views are inspection cameras on this page only.

Tested on open-camera f2bf520 in Chromium with software WebGL, Three r170. These captures are sampled from the running scene, with a fixed simulation step for video. They do not measure hardware frame rate. Swing films open on the weapon and cut to an angle that shows its travel. The Warrior's blue and gold combat streak is part of the existing body player. Both big swords use its one-hand big-blade stance, as twoHands is off. We leave it off. No switch, save, loot table or shared game file was changed.

## For Claude, after review

1. The source rows live in js/armory/selection.js. Import selection into js/data/newLooks.js and spread it inside NEW_ARMS before ARMS is calculated. Keep later true for previews only. Use the class restriction in owner when assigning actual loot. The current rarity keys for purple and orange are named and legendary.
2. Import adjustments from that same file into js/data/grips.js and spread them into GRIP_DEFAULTS.items. The offsets add to the body type defaults. Apply them with the supplied thin and handle values. Grip checks sampled posed finger vertices and close views. This does not prove triangle-level clearance for every animation or user-edited grip.
3. After the gripAdj clone exists, call awaken(id, adj, scene) from js/armory/effects.js once per held copy and retain the result. After the pose and world matrices update, call its update(dt, swinging) in seconds, including while idle. Call dispose() on unequip or teardown. Keep the ordinary rarity overlay off these hero props so the metal and custom emissions remain legible.
4. No game entry point imports this page. Do not copy the page's dynamic registration into the game. Review against the latest open-camera body when integrating. This branch preserves the starting armory tree from the supplied Git bundle. The source commits were local, so the first remote commit restores the same tree on cad633d.

Rebuild from this directory in Blender 4.3 with NumPy available. Run blender -b -P pulse.py for Second Pulse. The saved Blender files have their maps packed. Each GLB includes pigment, packed roughness and metalness, tangent normal and emissive textures. All are 512 square. The pixel generator is in smith.py. The texture sheets are shared across each weapon's moving parts.

## Second Pulse · Warrior · purple

7,562 triangles, 1.59 m. The heart has lobes and hooked vessels on both faces. Its double contraction also drives a wave along the raised arteries. Independent steel ribs follow a slower breath. The first camera review led to a rounder outer profile, stronger red branches and a thinner grip with its own finger curl. The nearest sampled finger vertex was about 13 mm from the axis versus about 11 mm of leather. My game score is 8.0/10. The serrations and heartbeat read best in motion. The individual rib tips and artery forks are still angular and hard to distinguish at rest from behind.
