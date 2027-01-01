# Originals

The owner's full quality models, exactly as they came out of Meshy. For cutscenes, close-ups and new game versions.

- This branch stands alone. **Never merge it into main** and never load these files in the game: they are far too big.
- Get one file without the rest: `git fetch --depth 1 origin originals && git checkout FETCH_HEAD -- bosses/tollkeeper_body.glb`, then don't commit it on main.
- New model from the owner: add it here first, unchanged, then make the lighter game copy on its own branch.

| File | Who | Triangles |
|---|---|---|
| bosses/tollkeeper_body.glb | The Tollkeeper, Drowned Keep final boss | 1,856,430 |
| bosses/tollkeeper_club.glb | his weapon, the clapper of his own bell | 513,032 |
| bosses/hush_body.glb | The Hush, Ice Caverns final boss | 871,886 |
| bosses/hush_glaive.glb | her glaive | 168,450 |
| bosses/unfinished_body.glb | The Unfinished, Ember Depths final boss | 1,114,140 |
| bosses/unfinished_greatsword.glb | his greatsword | 266,666 |
| bosses/shepherd_painted.glb, shepherd_rigged.glb | The Shepherd of No Sheep, world boss of the Redmoon Coast (made by Claude in Meshy, Dec 23, 45 credits) | about 60,000 |
| bosses/seraph_community.glb | Winged boss for a test, no name and no place yet. From the Meshy community page "Violet Seraph of the Shattered Citadels", CC0 (the owner checked her page, Dec 23) | 2,269,722 |
| bosses/drill_boss.glb | The boss of the crystal cavern under the Dandledown, no name yet ("Amethyst Juggernaut" in Meshy, made by the owner Dec 26). Not rigged. The drill arm is his right arm | 34,661 |
| bosses/rainbow-unicorn/razzmatazz_body.glb | Rainbow portal boss, first form (working name Razzmatazz, made by the owner in Meshy, Dec 29). Not rigged. Read bosses/rainbow-unicorn/JOB.md first | 1,506,228 |
| bosses/rainbow-unicorn/unwrapped_body.glb | The same boss, demon form (working name The Unwrapped, made by the owner in Meshy, Dec 29). Not rigged | 2,040,950 |
| bosses/orison/orison_meshy.glb, picture.png | Orison, the giant who flies over Halfstorm, with one real wing and one built of wood and cloth (made by the owner in Meshy from his Flow picture, Jan 1, 2027; "Adventurous Flying Dog With Parachute" in Meshy). Not rigged. Read bosses/orison/JOB.md first | 51,058 |
| bosses/mirth/picture_1.png | Mirth, only a picture so far (Google Flow, the owner, Jan 1, 2027). Read bosses/mirth/JOB.md | |
| bosses/glassmaw/meshy/glassmaw_body.glb | Glassmaw, the volcanic crocodile, the body to use (made by the owner in Meshy from his picture, Dec 31). Not rigged. Read bosses/glassmaw/JOB.md first | 992,108 |
| bosses/glassmaw/ | Glassmaw, the volcanic crocodile (ChatGPT in Blender, zip sent by the owner Dec 29). v2 = as it came, v3.blend = Claude's thicker version. Rigged, nine moves. Read bosses/glassmaw/JOB.md first | 39,756 |
| bosses/drowse/OldDrowse_v3.glb | Old Drowse (working name), the sleeper of the Dandledown (ChatGPT in Blender, Dec 27, from the owner's picture beside it). Rigged, 50 bones, five clips. Read bosses/drowse/JOB.md first | 44,972 |
| heroes/warrior_solar.glb | Warrior for the camera behind the hero ("Solar Vanguard" in Meshy, made by the owner Dec 25) | 31,228 |
| heroes/solar_moves.glb | The same Warrior with the moves the owner put on him in Meshy (Dec 25): run, sword swings, jump, war cry | 31,228 |
| people/minnow/minnow_meshy.glb | Minnow, the new one (made by the owner in Meshy from his Flow picture, Jan 1, 2027). Not rigged. Read people/minnow/JOB.md first | 47,051 |
| people/wendell/wendell_meshy.glb | Old Wendell, the fisherman ("Rugged Pathfinder in a Worn Hat" in Meshy, made by the owner, Jan 1, 2027). Not rigged. Hat, head and beard are one piece, vest, sweater, trousers, belt and boots are pieces of their own. The game copy with bones: tools/atelier/packs/wendell.py on main | 46,914 |
| heroes/nolan/nolan_meshy_locked.glb | Nolan, LOCKED IN Jan 1, 2027 (the owner's Meshy model "Young Adventurer in Blue Vest"). Not rigged, fingers pressed together. Read heroes/nolan/JOB.md | 809,074 |
| heroes/nolan/nolan_meshy_1.glb | Nolan, the main hero (made by the owner in Meshy, Dec 28). Not rigged. The hair gets redone, read heroes/nolan/JOB.md first | 31,836 |
| heroes/mage_starweaver.glb | Mage, starting hero | 10,482 |
| heroes/rogue_nightstride.glb | Rogue, starting hero | 13,153 |
| heroes/ranger_verdant.glb | Ranger, starting hero | 8,107 |
| houses/boatbuilder.blend, boatbuilder.glb | The boatbuilder's house (ChatGPT in Blender, Dec 26) | 10,386 |
| chests/TravelerChest.glb, SunkenChest.glb, GrandChest.glb, TreasureChests.blend | The three treasure chests (ChatGPT in Blender, zip sent by the owner Dec 31). Parts: Box (root), Lid (turns on X), Latch, Glow. WalnutBrass.png = the one picture all three share. ChestNotes.txt = its own notes, Closed.png and Open.png = its pictures. Here as they came: the Grand has bits poking through its inner corners, the game copies are fixed | 5,994 / 5,980 / 8,972 |
| raiders/Hauler.glb, Cook.glb, Harpooner.glb, TableBoy.glb | The Drowned Captain's crew, who attack Halfstorm's village (ChatGPT in Blender, Dec 27). Rigged, with their own clips. The harpoon, cleaver, fork, chair and sack are objects of their own | 11,877 / 8,064 / 9,698 / 8,224 |
| raiders/TableBoy_v2, Cook_v2, Harpooner_v2 (.glb, .blend, _Front.jpg, _Back.jpg), Crew_v2_notes.txt | Their second bodies, sculpted by ChatGPT to match Hauler_v2 (zip sent by the owner Dec 30). Not rigged, arms spread. Fork, cleaver, sack, harpoon and rope coil are objects of their own beside them | 16,562 / 23,922 / 23,940 |
| raiders/picture.png | The picture they were made from (Google Flow) | |
| beach/BeachShop.glb, Nets.glb, Rocks.glb, Barricade.glb, Wreck.glb | Pieces for Halfstorm's beach and the attack there (sent by the owner Dec 27). Barricade whole and broken, Wreck = Wendell's little boat | 7,910 / 4,772 / 1,308 / 2,172 / 4,066 |
| startisland/Lighthouse.glb | The hero's broken lighthouse home (sent by the owner Dec 27). Its one material is set to see-through (BLEND): make everything but the glass solid. Lamp and windows whole and broken | 24,288 |
| startisland/northland/ | Everything for Nolan's home island (sculpted by ChatGPT in Blender, zip sent by the owner Dec 29): 24 .glb, 4 .blend with all pieces, 12 pictures, NorthLand.png = the one color picture (4 x 4 squares) that every .glb carries again. Raft half, done and broken; food store and fish rack whole and broken; the sign's letters are parts of their own. SetN.txt = its own notes. **Giant and Giant_Far are for story scenes only, never in play** (the outside stairs run into the ledges). OldWall and OldStep are ChatGPT's second try (Dec 29, afternoon), with the four stone colors of the same card inside; the first try is in the history | 97,000 together, Giant 43,600 of them |
| startisland/room/LighthouseHome.glb, .blend, Lighthouse-*.png | Nolan's room inside the broken lighthouse (sculpted by ChatGPT in Blender, zip sent by the owner Dec 29), 114 pieces, five pictures of how it should look. The game's copy: tools/atelier/packs/lighthouseRoom.mjs on main | 67,280 |
| souls/nell/nell_body.glb | Nell, the first soul (made by the owner in Meshy, Dec 27). No rig, arms held out and down | 29,725 |
| souls/nell/look_with_wave.png, clean_picture.png | Nell's finished look with the wave cape and the oar, and the picture Meshy got | |
| ui/moonwater/Moonwater.blend and 19 pictures | Button signs, coin, empty socket, soul ring, lost soul and two drops for the menus (ChatGPT in Blender, sent by the owner Dec 28). The note inside the file says which frame is which picture | 7,702 |
| moves/UAL1_Standard.zip, UAL2_Standard.zip | 84 ready-made moves for people: walking, carrying, sitting, talking, farming, sword, zombie walk and more (Quaternius, free, CC0, sent by the owner Dec 28). Every move by name: moves/LIST.md | |
| hoist/BigWheel.glb, RopeBasket.glb, StallFish.glb, StallFood.glb, StallSea.glb, FlowersA.glb, FlowersB.glb, FlowersC.glb | Pieces for Hoist, the village (sculpted by ChatGPT, sent by the owner Dec 28). BigWheel has two parts, Base and Turn, so the wheel can turn. No clips | 6,894 / 1,498 / 4,304 / 4,970 / 4,532 / 1,154 / 1,190 / 1,110 |
| hoist/buildings/: Tavern, GeneralStore, Forge, FishRack, BoatRamp (.glb, .blend, two pictures each) | The owner's own buildings for Hoist, the village (sculpted by ChatGPT, zip sent by the owner Dec 28, first sent Dec 26). Doors, roofs, anvil, winch and fish are parts of their own. No clips | 12,486 / 7,174 / 9,816 / 2,288 / 2,384 |
| cutscenes/village-attack/ | The cutscene of the attack on the village (two Google Flow clips by the owner, cut by Claude, Dec 28) and a list of fixes for the fight that waits for his go. Read JOB.md there first | |
| bosses/orren/orren_body.glb | Orren, the castle's guardian at Halfstorm, his new look (made in the owner's Meshy account Dec 27, task 01a2b8fa-f688-7274-ab32-4a7103a1bea1). Not rigged, chest only painted, no swords. Read bosses/orren/JOB.md first | 27,834 |
| bosses/captain/captain_body.glb, picture.png, clean_picture.png | The new Drowned Captain (body made by the owner in Meshy, Dec 29). Not rigged, not in the game. picture.png = the finished look with cape, anchor and lit candles. Read bosses/captain/JOB.md first | 29,906 |
| ui/soulflames/ | Soul flames for the fight screen, Look A, picked by the owner (ChatGPT in Blender, Dec 29): 23 pictures and the .blend. Read ui/soulflames/JOB.md first | |
| swords/ten/ | Ten swords (sculpted by ChatGPT in Blender, zip sent by the owner Dec 29): MoonAntler, StolenMorning, UnpaidToll, HoneyStinger, LionsTooth, TheCarvingKnife, BlackPetal, Drillhead, StruckTwice, TessFirst. Each .glb, .blend and a picture; PROGRESS.txt = its own notes. The lighter game copies are made by tools/atelier/arms/ten.mjs on main | 8,680 to 9,872 each |
| people/townsman/Townsman.glb | The shared townsman, one body for many background townspeople (ChatGPT in Blender from the owner's Flow picture, sent Dec 29). 17 pieces: clothes, 3 kinds of hair, 2 beards, mustache, 3 hats, apron, scarf. Not rigged. The game copy with bones is made by tools/atelier/packs/townsman.py on main | 18,616 with everything on |
| creatures/magma_toadstalker/magma_toadstalker.glb | Magma Toadstalker, an ordinary creature for the fire island (found by the owner on Meshy, sent Dec 31). Not rigged. License not confirmed yet. Notes: fireisland/JOB.md | 832,420 |
| fireisland/ | 51 pieces for the fire island (sculpted by ChatGPT in Blender, zip sent by the owner Dec 30): the great glass wave, curls and arches, rocks, trees, ship in glass, glassmakers' town, flame bud, props. .glb and .blend of each. **Read fireisland/JOB.md first:** scores, what to clean, what not to use | 390 to 28,728 each |
| bosses/rockcrab/ | The big rock crab, first boss, for the cove on Nolan's island (sculpted by ChatGPT in Blender, zip sent by the owner Dec 30): .glb, .blend, four pictures, its notes. 43 pieces, no bones. **Read bosses/rockcrab/JOB.md first:** the blue spot on his back goes away | 24,420 |
| ui/marbles/ | The marble library: 150 round ability pictures in 15 families, each also without its glass (`_symbol`), one overview per family, the .blend and the scripts that make them (ChatGPT in Blender, zip sent by the owner Dec 30). **Read ui/marbles/JOB.md first:** Claude's better versions of eight of them are in ui/marbles/fixed/ | |
| buttonisland/villagers/ | The villagers of Button Island, a kit to mix (sculpted by ChatGPT in Blender, zip sent by the owner Jan 1, 2027): 4 buttons, 3 pairs of arms, 3 of legs, 4 of boots, 4 capes, 3 pairs of eyes, 4 mouths, .glb each, one .blend, Twelve.png = twelve examples, Readme.txt = its notes. Not rigged. The game's copy: docs/BUTTONFOLK.md on main | 13,414 to 14,890 each |
| buttonisland/houses/ | The houses of Button Island, a kit to mix (sculpted by ChatGPT in Blender, zip sent by the owner Jan 1, 2027): 3 floors (spool, pocket, sweater with its sleeve), 3 roofs (hat, pocket flap, pincushion), 3 fronts (open, laced, button window), .glb each, one .blend, two pictures, its notes. A floor is 3 m tall and 5 m across where pieces meet. The game's copy: docs/BUTTONHOUSES.md on main | 5,690 to 5,964 a floor, 4,820 to 4,932 a roof, about 1,400 a front |
