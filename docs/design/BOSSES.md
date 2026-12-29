# Boss fights plan (owner-approved direction, Dec 19)

## Rules for every boss
- **Q W E R kit.** Every boss has four abilities in the same layout as heroes (R = its ultimate), built from the same ability data as player abilities. Goal: a boss can later become a playable model just by picking its kit.
- **Telegraphs.** Every boss attack shows a glowing warning on the ground about 1 second before it hits.
- **Three phases.** Normal, then meaner at 66% health, then meaner again at 33%.
- **Free-hits window.** Each boss has one big moment where it's open to attack. A soft gold shine marks it (the same sign on every boss).
- **Signature trick.** Each boss has one mechanic that uses its own arena against it.
- **Own look.** Boss attacks never reuse basic attack effects. Each boss has its own colors and its own spell effects, which are bigger and last longer than player or enemy effects. Each big hit gets a small screen shake and its own sound.
- Effects go through the effect engine / ability editor, so the owner can tweak color, size and intensity himself.

## Ice Giant (Frost Troll), Ice Caverns. Colors: icy blue and white
**Status (Dec 19): fight built** in js/boss/iceGiant.js, numbers in js/data/bossKits.js. Phases at 66% and 33%. Added a Frost Charge (gap closer) so the icicle-chunk trick has something to trigger it. Spell effects are simple stand-ins until ChatGPT's chat-boss-fx looks land.
- **Q, Spike Trail:** He drags the hammer and a line of glittering frost creeps toward the player. Tall see-through ice spikes then punch up one after another with a crunch, and shatter into shards.
- **W, Hammer Slam:** Frost runes glow around the hammer while he winds up. On impact, a jagged blue-white crack bursts outward, the screen shakes and snow puffs up in a ring. A wall of frosty mist rolls out as a ring; dodge through it with Space.
- **E, Icefall (from phase 2):** The arena dims under a soft blue glow. Icicles fall, each one marked by a growing shadow with a white ring. They burst in a frosty splash and leave glowing ice chunks that block movement for a few seconds.
- **R, Avalanche (ultimate):** He roars and leaps up, and the arena goes dark blue. A huge glacier slams into the center, and glowing safe circles show where to stand. Anyone outside them is frozen solid for 2 seconds. He lands dizzy, which is the big free-hits moment.
- **Phase 3, Blizzard:** Snow swirls around the edges, and a pale-glowing icy crust creeps inward, so the safe space shrinks.
- **Free hits:** After a slam, his hammer is stuck in the ice for 3 seconds, crackling with a gold shine.
- **Signature trick:** If he charges into a leftover icicle chunk, he gets stunned.

## Fire boss (model from the owner), Ember Depths. Colors: orange and molten gold
**Status (Dec 19): fight built** as The Forge Tyrant (js/boss/forgeTyrant.js), using a stand-in model (the troll tinted molten with a magma mace) until the owner's Meshy model is in: change `model` on ENEMIES.emberTyrant. Free hits = a heat meter: every move heats him; at full heat he overheats.
- **Q, Magma Lob:** He throws molten blobs that leave burning puddles.
- **W, Flame Sweep:** A wide cone of fire.
- **E, Floor Eruption:** Hex tiles glow in a pattern, then turn to lava, so players hop to the safe tiles.
- **R, Cataclysm (ultimate):** Tiles turn to lava in a spiral until only a few safe tiles are left.
- **Phase 3, Ember Rain:** Meteors fall all over and he moves faster.
- **Free hits:** He overheats, vents steam and cools to dark rock for a few seconds.
- **Signature trick:** Lure him over a steam vent and he cools early.

## Glimmergut, the Hollow Jewel (crystal geode boss), cave zone.
**Status (Dec 22): name and fight approved by the owner, not built.** Model: assets/models/blender/bosses/geode.glb.
 Colors: purple and pink prisms
- **Q, Ricochet Shards:** Crystal shards that bounce off the walls.
- **W, Prism Beam:** A slow spinning laser; players hide behind crystal pillars.
- **E, Mirror Clones (phase 2):** He splits into three copies. Only the real one has the teal eye.
- **R, Prism Storm (ultimate):** Every crystal in the arena fires at once, and players slip through the gaps.
- **Phase 3, Geode Shell:** He slams shut and rolls around the room like a pinball. He can't be hurt until three glowing crystals around the arena are smashed.
- **Signature trick:** When his beam hits the pillar a player hides behind, it bounces back, cracks him open and stuns him (free hits). No aiming needed.

## Drowned Captain (upgrade), Drowned Keep. Colors: sea green and lantern gold
**Status (Dec 19): built** (js/boss/drownedCaptain.js). Added free hits (wrenching his anchor free; saluting after the broadside) and a signature trick (his chain snags on a barnacle column and he slams into it). Columns rise for Tide Surge. The ghost ship hovers at the far end of the courtyard so it's on screen.
**The new Captain (Dec 29, switch `newCaptain`, off)** has attacks of his own instead: docs/NEWCAPTAIN.md, "His own fight".
- **Q, Anchor Throw:** He hurls his anchor on a chain, then yanks himself to where it lands.
- **W, Tide Surge:** Waves sweep in from the sea, and players shelter behind the broken columns.
- **E, Call the Crew:** Drowned sailors climb out of the tide pools.
- **R, Ghost Ship Broadside (ultimate):** A ghost ship rises offshore and fires a full volley across the courtyard.
- **Phase 3, Flood:** The courtyard floods ankle-deep, which slows players while he speeds up.

## Build order
Ice Giant first (his model and arena are already in), then the Drowned Captain upgrade, the fire boss once the owner's model arrives, and the crystal boss with the cave zone. A boss test mode should come with the first one.

## Fair fights, the door, entrances and death scenes (Dec 23, job 6)
- **Numbers:** js/data/bossFair.js is written over js/data/bossKits.js (switch `fairFights`): harder hits, a warning on every hit, strings per phase and the rest after them. js/boss/strings.js runs the strings and the plain hit for every brain. What a boss resists and hates: js/data/bossRules.js.
- **Scenes:** js/data/bossEntrances.js (times, camera of the door, name colors), js/boss/entrance.js (time line, skipping), js/boss/acts/ (one file per boss with `enter` and `die`), js/boss/nameArt.js (lettering). A new boss needs a line in `ACTS` and `NAME_LOOK`, an act file, and his name in tools/boss-names.py.
- **Co-op:** every brain has `share()` / `mirror()`. Check with `node tools/coop/scenes.mjs --zone iceCaverns` (or drownedKeep, emberDepths).
