# Fire island pieces: scores and what to do with them

Sculpted by ChatGPT in Blender, zip sent by the owner Dec 30, 2026. Untouched (only two double folders were flattened). 51 pieces and a far copy of the wave. Checked by Claude (Opus 5.6) the same evening: front, back, side, close, beside Nolan (1.85 m), and set up like the boat picture `Reference/Guide.png`. **From the boat it works.** Whole pack: 7.

**Not checked:** the game's own light and materials.
**Decided by the owner (Dec 30):** keep the files here now. Claude cleans the pieces up and builds the island when its turn comes. No date set. He gets a plan and says go before the cleanup starts.

**Facts:** every piece is watertight. All share one picture, `Reference/IslandPaint.png` (4 x 4 squares), which every .glb carries again: load it once in the game. Second material `MoltenGlow` = the hot seams. Meters, Y up in the .glb, feet on 0. No bones, no clips. ChatGPT's own scores in `Asset_Manifest.csv` are too kind.

## Use it, small fixes (16)
| Piece | Score | Fix |
|---|---|---|
| ShipInGlass | 9 | |
| FurnaceHall | 8.5 | the fire is a flat cutout: real fire |
| Bathhouse | 8.5 | real water |
| Stall | 8.5 | |
| FlameBud | 8.5 | opens well: tip each `Petal01-06` outward by about 1.1 rad at its own pivot. `EmptyCopperBowl` is inside |
| Gate | 8 | two halves, `Splash-1` and `Splash1` |
| QuenchPitcher | 8.5 | 0.9 m tall, about twice too big |
| Handcart | 8.5 | |
| PipeRack, Bellows, SandBarrel | 8 | |
| Float, StopperedUrn | 8 | too big (1.0 m, 1.5 m) |
| Rock3, Rock6 | 8 | |
| BrokenEnd | 8 | cream paint under the beams by mistake |

## Claude cleans up (25)
| Piece | Now | Goal | What |
|---|---|---|---|
| GreatWave | 7.5 | 8.5-9 | blotchy patches: paint long streaks that follow the flow, sky shine. The foot looks like a paw: bury or cut it. Ends of the drops are stubby. GreatWave_Far is a 6: make it anew from the near one |
| Curl8, Curl22, ArchA | 7.5 | 8-8.5 | same paint, thinner pointed tips |
| ArchB | 7 | 8 | same |
| Curl14 | 6.5 | 8 | looks like a glove, the riskiest one |
| Crown2, Crown4, Crown6 | 7 | 8 | look like jester hats: thinner rims and tips |
| Tree13 / Tree5 / Tree8 | 7.5 / 6.5 / 6 | 8.5 | keep the trunks, replace the folded paper crowns with painted leaf cards (docs/LOOK_STANDARD.md) |
| HeatFlower / Grass / Bush | 7.5 (new one) / 6 / 6 | 8 | same, leaf cards. **Flower: use `05_CoralGrove/HeatFlower/New/`** (ChatGPT's later version, saved Dec 30, 400 triangles, same size and picture). Its gold center is too plain and the back is bare |
| StepsA, StepsB, StepsC | 7.5 | 8 | hard-edged paint patches. Every step is an object of its own |
| Plate3, Plate4 | 7.5 | 8 | paint patches |
| Bridge | 7.5 | 8 | cream paint under the beams by mistake |
| Rock1 | 7 | 8 | paint |
| AshSpit / TideBasin / BreakerLedge | 7 / 7.5 / 7.5 | 8 | too smooth, like plastic. Basin: real water |

Two tries per piece. Still under 8: tell the owner, ChatGPT may redo that one.

## Don't use (10)
| Piece | Score | Instead |
|---|---|---|
| LavaFall, Plate2 | 5 | jagged orange triangles. Moving lava made in the game |
| RiverStraight, RiverBend | 3.5 | moving lava made in the game |
| CliffA, CliffB, CliffC | 6-6.5 | flat stacked blocks. Build them like docs/SOFT_CLIFFS.md |
| Rock2, Rock4 | 6, 6.5 | Rock1, 3 and 6 turned and resized |
| Vine | 4 | not needed |

## Who lives here (the owner, Dec 31, 2026)
- **Glassmaw, the crocodile with the clear crystals, is a boss of this island, 100%.** Finished body and moves: assets/models/blender/bosses/glassmaw2.glb on main, notes in tools/atelier/glassmaw2/README.md.
- **He is not the end boss.** That one has to fit the storyline more, "like a demon or something". Open.
- Free creatures from the Meshy community may fill the rest (check each license on its page).
- **Magma Toadstalker, an ordinary creature for here or for the fire dungeon (found by the owner, Dec 31, 10:33 pm):** creatures/magma_toadstalker/. Full Meshy model, 832,420 triangles, no bones, mouth closed. Has to become light (6,000 to 10,000) and small. License not confirmed yet, check his page before he goes in the game.
- **The Unfinished doesn't have to be made by the Demon King anymore** (the owner, same message, "just a thought at the time"): he can be something the smith of this world made, a dungeon boss.
- **The bigger, stronger toad (the owner, 10:38 pm: both, this one is the stronger model):** picture creatures/magma_toad_big/picture.png, made in Flow. Toad with pincer claws and a scorpion tail. No model yet. Claude's suggestion: one or two of him in the fire dungeon, the tail is his main weapon.
- **How the island looks from the inside: Reference/Inside.png** (Flow, the owner, 10:39 pm: "I like a lot of things going on here"). Use it together with Reference/Guide.png. Claude 9. The hand shape is fine with him. Claude's suggestions, not decided: the sand beside the lava melts to glass; Glassmaw lies hidden as one of the small waves.
- Glassmaw's fight waits until the island gets built. The owner wants to start on the island before Sunday, Jan 3.
- **The wave looks like a hand, and it never comes to life** (the owner, 11:04 pm). For now it is simply a wave of lava that froze to glass. It could be a demon's hand that froze long ago, or something else, or nobody ever explains it: "It's just awesome looking." Open on purpose, don't explain it in the game without his word. It is not the end boss, that one is open too.

## Missing
- Houses to live in (idea: the village homes kit, recolored) and a dock.
- The prompt ChatGPT got was cut off in job 8 at "Inside is an empty copper". Pieces 42 to 51 are its own ideas (`Reference/Assumptions.txt`).

## For the next ChatGPT job
Stop at 6 passes. Rock3 and Rock6 stopped there and are better than the rocks with 18.
