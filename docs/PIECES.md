# Pieces we already have
Written by `node tools/pieces.mjs` out of the model files. **Don't edit it by hand:** new words go into tools/piecesShelves.mjs, then run it again. The rule behind it: docs/ONE_WORLD.md, "Build it once, use it everywhere".

**Search it, don't read it whole:** `grep -n -i "barrel\|crate" docs/PIECES.md`. Before you make something new, look for it here.

- **own** in the Note = a signature piece. It stays in its land, other lands get something of their own.
- **ask** = the owner is asked before it goes into another land (docs/ONE_WORLD.md, "No AI habits", 11 and 12).
- Everything else may be used in any land, in that land's colors.
- Sizes are as the file has them. Some loaders scale a piece, so look at the loader before you trust a number to the centimeter.
- Not in here: people, enemies, pets, weapons, and pieces drawn only in code (the builder's menu, js/kitInfo.js).

## Waiting, not in the game yet
| Piece | Wide x deep x tall (m) | Triangles | Note |
|---|---|---:|---|
| (nothing right now) | | | |

## Village houses and dock things
The everyday village. **ground1 to shed = the village homes kit**, most homes of the game are put together from it: js/packs/homes.js, js/data/villageHomes.js. Cottages and props from free packs (CC0), the boatbuilder from ChatGPT. Every color can be changed.

Folder: `assets/models/packs/village/`. Use: `V.make(name)` in js/packs/village.js, colors js/data/packVillage.js, more in docs/PACKS.md.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| boatbuilder | 12.5 x 10.0 x 11.0 | 10,386 | own, Bellwake's village | boatbuilder.glb |
| buttonhouses | 1.0 x 1.0 x 0.7 | 51,719 |  | buttonhouses.glb |
| cottage_long | 6.4 x 7.7 x 6.7 | 7,394 | body 4 m wide | cottage_long.glb |
| cottage_small | 5.6 x 5.7 x 6.7 | 4,298 | body 4 m wide | cottage_small.glb |
| cottage_tall | 5.7 x 7.0 x 9.7 | 7,922 | body 4 m wide | cottage_tall.glb |
| table_round | 1.4 x 1.4 x 0.8 | 1,248 |  | furniture.glb |
| table_long | 3.0 x 1.1 x 0.8 | 1,472 |  | furniture.glb |
| chair | 0.6 x 0.5 x 1.1 | 448 |  | furniture.glb |
| armchair | 0.7 x 0.5 x 1.1 | 592 |  | furniture.glb |
| stool | 0.5 x 0.5 x 0.5 | 356 |  | furniture.glb |
| bar_stool | 0.5 x 0.5 x 0.8 | 376 |  | furniture.glb |
| bar | 2.0 x 0.8 x 1.1 | 1,096 |  | furniture.glb |
| bar_corner | 0.8 x 0.8 x 1.1 | 432 |  | furniture.glb |
| bar_shelf | 2.0 x 0.5 x 2.2 | 2,224 |  | furniture.glb |
| keg_stand | 1.9 x 1.2 x 1.1 | 2,304 |  | furniture.glb |
| chandelier | 1.6 x 1.6 x 1.1 | 1,828 |  | furniture.glb |
| fireplace | 2.4 x 1.0 x 2.1 | 2,396 |  | furniture.glb |
| shop_counter | 2.0 x 0.9 x 1.5 | 1,368 |  | furniture.glb |
| shelf | 2.0 x 0.5 x 2.2 | 376 |  | furniture.glb |
| shelf_full | 2.0 x 0.5 x 2.2 | 2,416 |  | furniture.glb |
| display_table | 1.9 x 1.0 x 1.0 | 1,188 |  | furniture.glb |
| bed | 1.2 x 2.1 x 1.1 | 1,360 |  | furniture.glb |
| wardrobe | 1.5 x 0.8 x 2.2 | 1,476 |  | furniture.glb |
| chest | 1.2 x 0.8 x 0.7 | 1,344 |  | furniture.glb |
| cupboard | 1.4 x 0.7 x 1.0 | 1,376 |  | furniture.glb |
| rug | 2.0 x 3.0 x 0.0 | 720 |  | furniture.glb |
| mug_full | 0.2 x 0.1 x 0.1 | 232 |  | furniture.glb |
| loaf | 0.4 x 0.2 x 0.1 | 112 |  | furniture.glb |
| candle | 0.3 x 0.3 x 0.2 | 428 |  | furniture.glb |
| mug_empty | 0.2 x 0.1 x 0.1 | 124 |  | furniture.glb |
| mug_tipped | 0.2 x 0.2 x 0.1 | 124 |  | furniture.glb |
| cheese | 0.3 x 0.3 x 0.1 | 76 |  | furniture.glb |
| fish_plate | 0.4 x 0.4 x 0.1 | 240 |  | furniture.glb |
| stew | 0.3 x 0.3 x 0.1 | 92 |  | furniture.glb |
| Base | 2.1 x 2.1 x 0.3 | 1,136 | own, Hoist's big wheel: stands still | hoist.glb |
| Turn | 5.2 x 5.2 x 1.5 | 5,758 | own, Hoist's big wheel: goes around | hoist.glb |
| StallFish | 2.6 x 1.7 x 2.9 | 4,304 | market stall, js/land/hoist/pieces.js | hoist.glb |
| StallFood | 2.6 x 1.7 x 2.8 | 4,970 | market stall with bread and fruit, js/land/hoist/pieces.js | hoist.glb |
| StallSea | 2.6 x 1.7 x 3.0 | 4,532 | market stall with shells and buoys, js/land/hoist/pieces.js | hoist.glb |
| RopeBasket | 1.2 x 1.2 x 1.7 | 1,498 | js/land/hoist/pieces.js | hoist.glb |
| FlowersA | 0.8 x 0.6 x 0.8 | 1,154 | flower tub, js/land/hoist/pieces.js | hoist.glb |
| FlowersB | 0.8 x 0.6 x 0.8 | 1,190 | flower tub, js/land/hoist/pieces.js | hoist.glb |
| FlowersC | 0.8 x 0.6 x 0.8 | 1,110 | flower box, js/land/hoist/pieces.js | hoist.glb |
| balcony | 3.4 x 1.4 x 2.4 | 1,300 | homes kit | homes.glb |
| door | 1.2 x 0.2 x 2.5 | 228 | homes kit | homes.glb |
| ground1 | 6.7 x 5.7 x 3.0 | 2,660 | homes kit: plaster | homes.glb |
| ground2 | 6.8 x 5.8 x 3.0 | 2,470 | homes kit: stone | homes.glb |
| ground3 | 6.7 x 5.7 x 3.0 | 2,140 | homes kit: planks | homes.glb |
| porch | 2.8 x 1.5 x 3.0 | 612 | homes kit | homes.glb |
| roof1 | 7.3 x 6.6 x 4.9 | 3,170 | homes kit | homes.glb |
| roof2 | 7.3 x 6.6 x 5.1 | 2,539 | homes kit | homes.glb |
| roof3 | 7.9 x 6.7 x 2.6 | 1,934 | homes kit | homes.glb |
| shed | 2.3 x 4.5 x 3.0 | 2,178 | homes kit | homes.glb |
| upper | 6.6 x 5.7 x 2.7 | 972 | homes kit: upper floor | homes.glb |
| kiln | 7.4 x 6.1 x 9.3 | 9,976 | own, Bellwake's village. Smokehouse, door and fish move | kiln.glb |
| barrel | 0.7 x 0.7 x 0.9 | 824 |  | props.glb |
| barrel_rack | 1.4 x 0.7 x 1.3 | 2,676 |  | props.glb |
| bucket | 0.4 x 0.4 x 0.3 | 976 |  | props.glb |
| crate | 0.8 x 0.9 x 0.9 | 1,576 |  | props.glb |
| crate_open | 0.7 x 0.4 x 0.2 | 1,928 |  | props.glb |
| crate_fish | 1.0 x 0.5 x 0.3 | 2,684 |  | props.glb |
| rope_coil | 0.6 x 0.6 x 0.1 | 1,748 |  | props.glb |
| rope_pile | 0.8 x 0.8 x 0.1 | 1,460 |  | props.glb |
| sack | 0.7 x 0.5 x 0.8 | 858 |  | props.glb |
| stall | 1.8 x 0.9 x 2.6 | 1,496 |  | props.glb |
| bench | 2.8 x 0.5 x 0.5 | 404 |  | props.glb |
| workbench | 2.0 x 1.0 x 0.9 | 1,368 |  | props.glb |
| handcart | 2.0 x 4.0 x 1.5 | 1,672 |  | props.glb |
| chain | 1.1 x 0.9 x 0.1 | 3,744 |  | props.glb |
| wall_plain | 2.0 x 0.4 x 3.1 | 86 |  | walls.glb |
| wall_window | 2.5 x 0.9 x 3.1 | 376 |  | walls.glb |
| wall_door | 2.0 x 0.5 x 3.1 | 462 |  | walls.glb |
| wall_stone | 2.0 x 0.4 x 3.1 | 56 |  | walls.glb |
| wall_stone_window | 2.0 x 0.4 x 3.1 | 576 |  | walls.glb |
| corner_post | 0.3 x 0.3 x 3.0 | 36 |  | walls.glb |
| porch_roof | 2.3 x 1.6 x 1.2 | 224 |  | walls.glb |
| fence_a | 2.0 x 0.1 x 0.8 | 32 |  | walls.glb |
| fence_b | 2.0 x 0.1 x 0.8 | 28 |  | walls.glb |
| stairs | 2.0 x 2.1 x 1.2 | 62 |  | walls.glb |

## The hero's own boat
One hull, and pieces on it in two looks (1 and 2). All belong together: docs/BOAT.md.

Folder: `assets/models/packs/boat/`. Use: js/packs/playerBoat.js.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| cabin1 | 4.4 x 4.1 x 4.9 | 2,624 |  | player_boat.glb |
| cabin2 | 4.5 x 4.7 x 5.4 | 2,708 |  | player_boat.glb |
| door1 | 1.3 x 0.2 x 2.5 | 364 |  | player_boat.glb |
| door2 | 1.3 x 0.2 x 2.5 | 364 |  | player_boat.glb |
| figure1 | 0.8 x 0.9 x 1.3 | 792 |  | player_boat.glb |
| figure2 | 4.4 x 4.0 x 2.9 | 3,020 |  | player_boat.glb |
| flag | 1.9 x 1.5 x 1.6 | 156 |  | player_boat.glb |
| gate1 | 0.2 x 1.4 x 0.9 | 80 |  | player_boat.glb |
| gate2 | 0.2 x 1.4 x 0.9 | 104 |  | player_boat.glb |
| hullBack | 6.2 x 7.1 x 2.6 | 1,171 |  | player_boat.glb |
| hullFront | 6.0 x 5.1 x 3.1 | 2,269 |  | player_boat.glb |
| hullMiddle | 6.2 x 6.0 x 2.6 | 422 |  | player_boat.glb |
| ironBack1 | 6.2 x 5.0 x 2.4 | 280 |  | player_boat.glb |
| ironBack2 | 6.0 x 7.0 x 0.6 | 426 |  | player_boat.glb |
| ironFront1 | 6.2 x 3.1 x 3.0 | 764 |  | player_boat.glb |
| ironFront2 | 6.2 x 6.4 x 2.2 | 902 |  | player_boat.glb |
| ironMiddle1 | 6.2 x 6.0 x 2.4 | 304 |  | player_boat.glb |
| ironMiddle2 | 6.0 x 6.0 x 0.6 | 300 |  | player_boat.glb |
| mast | 8.8 x 1.1 x 13.0 | 1,132 |  | player_boat.glb |
| plank | 3.0 x 1.2 x 0.2 | 136 |  | player_boat.glb |
| railBack1 | 5.8 x 7.0 x 0.9 | 708 |  | player_boat.glb |
| railBack2 | 5.8 x 7.0 x 0.9 | 1,008 |  | player_boat.glb |
| railFront1 | 5.8 x 4.7 x 1.2 | 608 |  | player_boat.glb |
| railFront2 | 5.8 x 4.7 x 1.2 | 832 |  | player_boat.glb |
| railMiddle1 | 5.8 x 6.0 x 0.9 | 440 |  | player_boat.glb |
| railMiddle2 | 5.8 x 6.0 x 0.9 | 608 |  | player_boat.glb |
| rolled1 | 7.7 x 0.9 x 1.0 | 910 |  | player_boat.glb |
| rolled2 | 8.0 x 0.9 x 1.0 | 870 |  | player_boat.glb |
| rudder | 0.4 x 1.4 x 2.3 | 124 |  | player_boat.glb |
| sail1 | 7.6 x 1.8 x 7.0 | 1,984 |  | player_boat.glb |
| sail2 | 9.0 x 1.9 x 7.1 | 1,756 |  | player_boat.glb |
| wheel1 | 1.5 x 0.2 x 1.5 | 484 |  | player_boat.glb |
| wheel2 | 1.9 x 0.2 x 1.9 | 772 |  | player_boat.glb |
| wheelFoot1 | 0.8 x 0.5 x 1.3 | 132 |  | player_boat.glb |
| wheelFoot2 | 0.8 x 0.5 x 1.3 | 132 |  | player_boat.glb |

## Shore and docks
Docks, nets and beach things from the start island.

Folder: `assets/models/blender/shore/`. Use: js/kit/shoreKit.js, list js/data/shoreModels.js.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| dock_corner | 3.0 x 3.0 x 1.8 | 3,532 |  | dock_corner.glb |
| dock_end | 3.0 x 3.3 x 1.8 | 4,286 |  | dock_end.glb |
| dock_lantern | 1.5 x 0.7 x 2.6 | 2,420 | ask | dock_lantern.glb |
| dock_straight | 3.0 x 3.0 x 1.8 | 3,528 |  | dock_straight.glb |
| driftwood_arch | 7.0 x 2.1 x 4.0 | 5,072 |  | driftwood_arch.glb |
| giant_shell | 2.7 x 2.2 x 2.3 | 4,016 |  | giant_shell.glb |
| net_rack | 3.4 x 1.7 x 2.3 | 3,842 |  | net_rack.glb |
| tide_crate | 1.8 x 1.8 x 1.2 | 3,822 |  | tide_crate.glb |
| upturned_boat | 2.6 x 3.6 x 0.9 | 2,976 |  | upturned_boat.glb |
| wendell_ferry | 3.3 x 5.1 x 4.1 | 9,340 | own, Wendell's boat | wendell_ferry.glb |

## Start island
Mostly made for one spot: many things in one file, light baked in.

Folder: `assets/models/blender/isle/`. Use: js/island/props.js.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| firepit | 4.4 x 3.2 x 1.0 | 90,333 |  | firepit.glb |
| garden | 6.0 x 6.0 x 0.6 | 20,662 | own | garden.glb |
| pegs | 34.6 x 14.4 x 4.2 | 18,283 | own | pegs.glb |
| plots | 39.3 x 31.0 x 3.8 | 48,666 | own | plots.glb |
| porch | 2.8 x 1.9 x 3.2 | 1,102 |  | porch.glb |
| rocks | 64.2 x 55.1 x 4.8 | 51,723 | own, all rocks of the beach in one | rocks.glb |
| ship | 34.7 x 8.1 x 7.6 | 21,450 | own, the wreck | ship.glb |

## Craftsmen's places
Workplaces for the helpers.

Folder: `assets/models/blender/island/`. Use: js/kit/shoreKit.js, list js/data/shoreModels.js.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| beach_fire | 4.2 x 2.4 x 2.1 | 3,858 |  | beach_fire.glb |
| class_master_pavilion | 5.6 x 4.9 x 4.7 | 10,544 |  | class_master_pavilion.glb |
| dock_board | 3.6 x 3.0 x 1.8 | 4,174 |  | dock_board.glb |
| island_forge | 5.8 x 4.4 x 5.1 | 8,578 |  | island_forge.glb |
| stonecutter_hut | 5.6 x 4.4 x 5.8 | 7,568 |  | stonecutter_hut.glb |

## The home island
Driftwood camp things, a raft in three states, beach steps, a lookout, washed up wood, an arch, old rocks. The lighthouse, its sign and everything old belong to this island.

Folder: `assets/models/blender/northland/`. Load by name with js/land/northland/pieces.js.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| Lighthouse:Tower | 9.2 x 9.2 x 14.0 | 9,620 | own | northland.glb |
| Lighthouse:Door | 1.3 x 0.4 x 2.5 | 300 |  | northland.glb |
| Lighthouse:LeanTo | 2.9 x 3.5 x 3.5 | 2,180 |  | northland.glb |
| Lighthouse:Stairs | 12.7 x 12.5 x 14.2 | 2,240 | own | northland.glb |
| Lighthouse:Rails | 12.8 x 12.6 x 14.9 | 3,696 |  | northland.glb |
| Lighthouse:Balcony | 11.2 x 8.7 x 0.7 | 392 |  | northland.glb |
| Lighthouse:LampRoom | 3.9 x 3.9 x 3.3 | 508 |  | northland.glb |
| Lighthouse:WindowsWhole | 3.6 x 3.6 x 2.7 | 96 |  | northland.glb |
| Lighthouse:WindowsBroken | 3.6 x 3.6 x 2.7 | 132 |  | northland.glb |
| Lighthouse:Roof | 5.2 x 5.2 x 3.2 | 820 |  | northland.glb |
| Lighthouse:LampWhole | 1.5 x 1.5 x 1.7 | 1,356 |  | northland.glb |
| Lighthouse:LampBroken | 1.5 x 1.5 x 1.7 | 1,736 |  | northland.glb |
| Lighthouse:GlassPiece | 0.1 x 0.0 x 0.0 | 60 |  | northland.glb |
| Lighthouse:Bed | 2.2 x 1.1 x 1.0 | 212 |  | northland.glb |
| Lighthouse:Table | 1.1 x 1.1 x 0.9 | 140 |  | northland.glb |
| Lighthouse:Stool | 0.6 x 0.6 x 0.5 | 140 |  | northland.glb |
| Lighthouse:Stove | 2.8 x 1.3 x 2.8 | 232 |  | northland.glb |
| Lighthouse:Shelf | 1.5 x 1.4 x 1.1 | 428 |  | northland.glb |
| BeachSteps | 2.0 x 4.1 x 2.9 | 2,404 |  | northland.glb |
| BigCrabArch | 9.0 x 3.6 x 6.0 | 5,664 |  | northland.glb |
| CookSpot | 3.0 x 2.3 x 2.6 | 2,328 |  | northland.glb |
| CrabWood:CrabWood | 4.0 x 2.0 x 1.5 | 2,104 |  | northland.glb |
| CrabWood:CrabWood_Lid | 3.6 x 1.6 x 1.2 | 772 |  | northland.glb |
| DoorSign:DoorSign | 3.4 x 0.2 x 0.6 | 772 | own | northland.glb |
| DoorSign:Letter_N1 | 0.3 x 0.1 x 0.4 | 84 |  | northland.glb |
| DoorSign:Letter_O | 0.3 x 0.1 x 0.4 | 224 |  | northland.glb |
| DoorSign:Letter_R | 0.3 x 0.1 x 0.4 | 196 |  | northland.glb |
| DoorSign:Letter_T | 0.2 x 0.1 x 0.3 | 56 |  | northland.glb |
| DoorSign:Letter_H | 0.3 x 0.1 x 0.3 | 84 |  | northland.glb |
| DoorSign:Letter_L | 0.2 x 0.1 x 0.3 | 56 |  | northland.glb |
| DoorSign:Letter_A | 0.3 x 0.1 x 0.3 | 84 |  | northland.glb |
| DoorSign:Letter_N2 | 0.3 x 0.1 x 0.4 | 84 |  | northland.glb |
| DoorSign:Letter_D | 0.3 x 0.1 x 0.4 | 168 |  | northland.glb |
| FishRack_Whole | 2.4 x 1.1 x 1.6 | 1,828 |  | northland.glb |
| FishRack_Broken | 2.3 x 1.6 x 0.5 | 1,876 |  | northland.glb |
| FoodStore_Whole | 1.6 x 1.6 x 2.2 | 2,266 |  | northland.glb |
| FoodStore_Broken | 2.0 x 2.1 x 2.2 | 2,146 |  | northland.glb |
| LampGlass | 0.5 x 0.2 x 0.2 | 1,080 | own | northland.glb |
| Washtub | 0.9 x 0.6 x 0.5 | 380 |  | northland.glb |
| Clothesline | 2.8 x 0.3 x 1.9 | 498 |  | northland.glb |
| FishingRod | 1.0 x 0.4 x 2.4 | 360 |  | northland.glb |
| CrabTraps | 0.9 x 0.9 x 0.8 | 624 |  | northland.glb |
| WindSpinner | 0.2 x 0.2 x 1.9 | 56 |  | northland.glb |
| WindSpinner:Turn | 1.2 x 0.2 x 1.2 | 308 |  | northland.glb |
| BuoyPot | 0.6 x 0.6 x 1.0 | 680 |  | northland.glb |
| HandCart | 1.2 x 2.0 x 0.8 | 678 |  | northland.glb |
| BlankBoard | 0.6 x 0.1 x 0.6 | 252 |  | northland.glb |
| LookoutPost | 2.7 x 3.2 x 5.7 | 2,108 |  | northland.glb |
| OldRing | 4.0 x 0.8 x 1.5 | 1,636 | own | northland.glb |
| OldStep_A | 2.1 x 1.5 x 0.4 | 1,420 | own | northland.glb |
| OldStep_B | 2.9 x 1.6 x 0.5 | 1,248 | own | northland.glb |
| OldStep_C | 3.4 x 1.8 x 0.6 | 1,420 | own | northland.glb |
| OldWall_A | 1.5 x 1.1 x 1.1 | 2,050 | own | northland.glb |
| OldWall_B | 2.4 x 1.4 x 1.8 | 2,750 | own | northland.glb |
| OldWall_C | 3.0 x 1.7 x 1.4 | 2,910 | own | northland.glb |
| OldWall_D | 3.7 x 1.9 x 2.5 | 3,350 | own | northland.glb |
| OldWall_E | 4.9 x 2.4 x 2.4 | 3,440 | own | northland.glb |
| OldWall_F | 6.0 x 2.7 x 3.3 | 3,460 | own | northland.glb |
| Raft_Half | 3.4 x 2.6 x 0.8 | 2,722 |  | northland.glb |
| Raft_Done | 3.4 x 2.6 x 2.9 | 3,368 |  | northland.glb |
| Raft_Broken | 4.6 x 5.1 x 2.2 | 3,228 |  | northland.glb |
| RaftYard | 3.5 x 2.7 x 2.1 | 2,296 |  | northland.glb |
| RainBarrel | 0.9 x 1.7 x 1.6 | 2,112 |  | northland.glb |
| SandHole:SandHole | 3.0 x 2.6 x 0.3 | 1,512 | own | northland.glb |
| SandHole:Buried_Brass | 1.1 x 0.3 x 0.2 | 260 |  | northland.glb |
| ShellGarden_Straight | 2.0 x 0.5 x 0.3 | 2,694 |  | northland.glb |
| ShellGarden_Curved | 2.0 x 0.8 x 0.3 | 2,694 |  | northland.glb |
| TidePool | 4.0 x 3.7 x 0.8 | 3,942 |  | northland.glb |
| TopSeat | 2.0 x 1.5 x 1.9 | 2,236 |  | northland.glb |
| WashedUp_A | 2.5 x 1.6 x 1.1 | 2,044 |  | northland.glb |
| WashedUp_B | 1.5 x 1.5 x 1.4 | 2,724 |  | northland.glb |
| WashedUp_C | 3.0 x 1.9 x 0.7 | 1,312 |  | northland.glb |
| WashedUp_D | 2.2 x 1.6 x 0.8 | 2,106 |  | northland.glb |
| room | 8.4 x 8.4 x 3.9 | 68,080 | own | room.glb |
| wreck | 7.5 x 5.7 x 5.4 | 4,635 |  | wreck.glb |

## New Bellwake
Big stone buildings, bridges, farm things and cliffs. Cliffs are 1 m tall and get stretched by the loader. "Far" = the simple one for the distance. The caves are carved to fit this land and are not in the list. gateOpen = the village gate in parts that move. raidBeach = the merchant's stall, a wrecked fishing boat, a barricade whole and broken, nets, rocks and a basket of rocks: for any beach. More ruins and castles: the mason's kit, tools/atelier/newvale/.

Folder: `assets/models/blender/newvale/`. Use: js/land/newvale/, numbers js/data/land/newvale/.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| boatA | 7.8 x 2.6 x 9.7 | 1,416 |  | boats.glb |
| boatB | 5.8 x 2.1 x 7.3 | 1,374 |  | boats.glb |
| jetty | 8.9 x 1.8 x 3.9 | 700 |  | boats.glb |
| bridge | 19.3 x 8.7 x 5.4 | 2,565 |  | bridges.glb |
| pier | 36.5 x 8.0 x 7.9 | 4,684 |  | bridges.glb |
| castle | 88.6 x 53.6 x 75.4 | 72,283 | own | castle.glb |
| castleFar | 87.8 x 53.4 x 74.9 | 11,551 | own | castle.glb |
| cliffA | 1.1 x 6.3 x 1.2 | 2,510 |  | cliffs.glb |
| cliffAfar | 1.1 x 5.6 x 1.1 | 226 |  | cliffs.glb |
| cliffB | 1.1 x 6.3 x 1.2 | 2,352 |  | cliffs.glb |
| cliffBfar | 1.0 x 5.7 x 1.2 | 214 |  | cliffs.glb |
| cliffC | 1.1 x 6.4 x 1.2 | 2,352 |  | cliffs.glb |
| cliffCfar | 1.1 x 6.0 x 1.2 | 214 |  | cliffs.glb |
| hugeA | 1.0 x 7.7 x 1.1 | 4,154 |  | cliffs.glb |
| hugeAfar | 1.0 x 6.9 x 1.1 | 378 |  | cliffs.glb |
| hugeB | 1.0 x 7.4 x 1.1 | 3,680 |  | cliffs.glb |
| hugeBfar | 1.0 x 6.9 x 1.1 | 342 |  | cliffs.glb |
| hugeC | 1.0 x 7.1 x 1.1 | 3,996 |  | cliffs.glb |
| hugeCfar | 1.0 x 6.7 x 1.1 | 366 |  | cliffs.glb |
| stepA | 1.1 x 4.4 x 1.6 | 1,226 |  | cliffs.glb |
| stepAfar | 1.1 x 3.9 x 1.5 | 124 |  | cliffs.glb |
| stepB | 1.1 x 4.2 x 1.6 | 1,384 |  | cliffs.glb |
| stepBfar | 1.1 x 3.9 x 1.5 | 136 |  | cliffs.glb |
| tallA | 1.0 x 6.6 x 1.1 | 2,626 |  | cliffs.glb |
| tallAfar | 1.0 x 6.1 x 1.1 | 266 |  | cliffs.glb |
| tallB | 1.0 x 7.1 x 1.1 | 3,258 |  | cliffs.glb |
| tallBfar | 1.0 x 6.4 x 1.1 | 314 |  | cliffs.glb |
| tallC | 1.0 x 7.0 x 1.1 | 2,942 |  | cliffs.glb |
| tallCfar | 1.0 x 6.2 x 1.1 | 290 |  | cliffs.glb |
| cliffsSoft | 1.1 x 7.9 x 1.6 | 41,660 |  | cliffsSoft.glb |
| crossing | 12.2 x 12.2 x 7.7 | 2,856 |  | crossing.glb |
| gate | 31.0 x 11.7 x 29.8 | 9,197 | own | gate.glb |
| gateFar | 30.6 x 11.6 x 29.7 | 1,368 | own | gate.glb |
| gateStand | 30.7 x 27.0 x 29.8 | 8,749 |  | gateOpen.glb |
| gateStandFar | 30.6 x 26.9 x 29.7 | 1,394 |  | gateOpen.glb |
| gateStreet | 9.2 x 1.6 x 20.3 | 2,798 |  | gateOpen.glb |
| gateWeights | 17.3 x 2.6 x 2.6 | 776 |  | gateOpen.glb |
| grotto | 137.9 x 177.3 x 61.8 | 66,164 |  | grotto.glb |
| keep | 73.3 x 44.8 x 76.8 | 47,081 | own | keep.glb |
| keepFar | 73.2 x 44.4 x 76.1 | 9,905 | own | keep.glb |
| mill | 27.8 x 12.6 x 21.1 | 12,134 | own, the Saffron Mill | mill.glb |
| millFar | 27.8 x 12.2 x 21.2 | 2,812 | own | mill.glb |
| sails | 20.0 x 1.7 x 20.0 | 2,352 | own | mill.glb |
| orison | 1.1 x 0.4 x 0.3 | 23,999 |  | orison.glb |
| cart | 4.0 x 2.7 x 2.0 | 1,160 |  | props.glb |
| fence | 3.2 x 0.4 x 1.8 | 201 |  | props.glb |
| haystack | 3.9 x 4.0 x 4.5 | 916 |  | props.glb |
| ruinArch | 7.9 x 3.7 x 5.8 | 682 |  | props.glb |
| signpost | 2.5 x 1.5 x 3.4 | 392 |  | props.glb |
| stump | 2.4 x 2.3 x 1.3 | 265 |  | props.glb |
| trough | 3.1 x 1.1 x 1.2 | 427 |  | props.glb |
| wallRuin | 6.1 x 2.1 x 1.2 | 896 |  | props.glb |
| woodpile | 2.9 x 2.2 x 1.9 | 829 |  | props.glb |
| Shop_Frame | 3.9 x 3.1 x 3.1 | 1,560 |  | raidBeach.glb |
| Shop_Roof | 4.1 x 3.3 x 1.1 | 2,688 |  | raidBeach.glb |
| Shop_Counter | 3.2 x 0.9 x 1.0 | 460 |  | raidBeach.glb |
| Shop_Goods | 3.5 x 2.6 x 2.3 | 3,202 |  | raidBeach.glb |
| Wreck_Front | 3.2 x 1.8 x 2.7 | 1,532 |  | raidBeach.glb |
| Wreck_Back | 2.8 x 2.8 x 1.9 | 1,690 |  | raidBeach.glb |
| Wreck_Mast | 3.9 x 2.3 x 0.4 | 704 |  | raidBeach.glb |
| Wreck_Planks | 2.1 x 1.6 x 0.1 | 140 |  | raidBeach.glb |
| Barricade_Whole | 3.1 x 1.1 x 1.4 | 1,204 |  | raidBeach.glb |
| Barricade_Broken | 2.8 x 2.2 x 1.1 | 968 |  | raidBeach.glb |
| Net_Fallen | 4.2 x 4.2 x 1.1 | 2,332 |  | raidBeach.glb |
| Net_Hanging | 3.0 x 0.7 x 1.5 | 2,440 |  | raidBeach.glb |
| Rock_A | 0.4 x 0.3 x 0.3 | 76 |  | raidBeach.glb |
| Rock_B | 0.4 x 0.3 x 0.3 | 84 |  | raidBeach.glb |
| Rock_C | 0.4 x 0.3 x 0.3 | 92 |  | raidBeach.glb |
| Rock_Basket | 1.2 x 1.2 x 0.9 | 1,056 |  | raidBeach.glb |

## The Dandledown
Rocks and cliffs anybody may use, and the giant mill, which nobody else gets.

Folder: `assets/models/blender/bloomland/`. Use: js/land/bloom/.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| roots | 43.4 x 33.6 x 3.4 | 21,552 |  | bare.glb |
| thornA | 5.2 x 2.9 x 5.6 | 712 |  | bare.glb |
| thornB | 3.0 x 2.0 x 4.3 | 646 |  | bare.glb |
| thornC | 2.7 x 1.1 x 2.5 | 580 |  | bare.glb |
| cliffA | 1.1 x 3.0 x 1.2 | 1,852 |  | cliffs.glb |
| cliffAfar | 1.1 x 2.8 x 1.2 | 278 |  | cliffs.glb |
| cliffB | 1.1 x 2.7 x 1.2 | 1,852 |  | cliffs.glb |
| cliffBfar | 1.1 x 2.7 x 1.2 | 278 |  | cliffs.glb |
| cliffC | 1.1 x 2.3 x 1.2 | 1,852 |  | cliffs.glb |
| cliffCfar | 1.1 x 2.6 x 1.2 | 278 |  | cliffs.glb |
| stepA | 1.1 x 4.1 x 1.6 | 964 |  | cliffs.glb |
| stepAfar | 1.1 x 3.9 x 1.5 | 168 |  | cliffs.glb |
| stepB | 1.1 x 3.9 x 1.6 | 964 |  | cliffs.glb |
| stepBfar | 1.1 x 3.9 x 1.5 | 168 |  | cliffs.glb |
| tallA | 1.1 x 3.5 x 1.1 | 2,652 |  | cliffs.glb |
| tallAfar | 1.0 x 3.5 x 1.1 | 470 |  | cliffs.glb |
| tallB | 1.0 x 3.3 x 1.1 | 2,652 |  | cliffs.glb |
| tallBfar | 1.0 x 3.4 x 1.1 | 470 |  | cliffs.glb |
| cliffsSoft | 1.1 x 6.6 x 1.6 | 22,252 |  | cliffsSoft.glb |
| arch | 246.3 x 83.8 x 254.9 | 9,000 | own | farworld.glb |
| horn | 98.3 x 75.2 x 253.3 | 6,000 | own | farworld.glb |
| isleA | 75.6 x 54.5 x 61.3 | 5,200 | own | farworld.glb |
| isleB | 49.0 x 36.0 x 57.7 | 3,796 | own | farworld.glb |
| isleC | 38.6 x 27.8 x 36.4 | 2,400 | own | farworld.glb |
| mill | 23.4 x 13.9 x 40.3 | 185,872 | own, the giant windmill | mill.glb |
| pass_dandle | 26.2 x 64.4 x 25.8 | 300,075 | own | pass_dandle.glb |
| pass_vale | 25.9 x 50.5 x 15.0 | 248,501 | own | pass_vale.glb |
| rockA | 2.3 x 2.0 x 1.8 | 760 |  | rocks.glb |
| rockB | 2.1 x 2.3 x 1.8 | 760 |  | rocks.glb |
| rockC | 1.9 x 1.6 x 2.4 | 760 |  | rocks.glb |
| rockD | 2.0 x 2.4 x 1.1 | 600 |  | rocks.glb |
| screeA | 2.3 x 1.9 x 1.8 | 270 |  | rocks.glb |
| screeB | 2.1 x 2.4 x 1.9 | 280 |  | rocks.glb |
| screeC | 2.3 x 2.2 x 1.2 | 222 |  | rocks.glb |

## Redmoon Coast
Town, harbor, terraces and countryside. The biggest shelf. The red moon, the big stairs and the red rope stay Redmoon's.

Folder: `assets/models/blender/redmoon/`. Use: js/kit/stairwater.js, list js/data/land/redmoonPieces.js. Rooms, people and tower parts are not in this list.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| aqueduct_broken | 13.5 x 7.5 x 25.6 | 7,263 |  | aqueduct_broken.glb |
| aqueduct_span | 13.4 x 7.5 x 20.9 | 4,918 |  | aqueduct_span.glb |
| balustrade | 4.2 x 1.6 x 1.8 | 1,552 |  | balustrade.glb |
| bee_row | 6.2 x 2.3 x 2.8 | 2,293 |  | bee_row.glb |
| bell_rack | 5.7 x 1.7 x 3.4 | 1,667 | own | bell_rack.glb |
| bell_tower | 22.4 x 21.7 x 35.5 | 26,320 | own | bell_tower.glb |
| bench | 2.2 x 1.1 x 1.1 | 316 |  | bench.glb |
| big_ring | 32.9 x 26.2 x 9.1 | 19,967 | own | big_ring.glb |
| breakwater_end | 10.9 x 7.2 x 8.4 | 1,788 |  | breakwater_end.glb |
| cafe | 7.9 x 6.2 x 5.3 | 8,769 | own | cafe.glb |
| city_gate | 22.7 x 6.8 x 21.0 | 14,490 | own | city_gate.glb |
| crates_and_fish | 2.4 x 1.5 x 1.0 | 2,154 |  | crates_and_fish.glb |
| deck_star | 2.8 x 2.8 x 0.1 | 400 |  | deck_star.glb |
| dry_wall | 4.0 x 0.9 x 1.0 | 624 |  | dry_wall.glb |
| dye_lines | 9.4 x 3.1 x 3.5 | 1,536 |  | dye_lines.glb |
| fishing_boat | 5.9 x 2.6 x 4.1 | 2,301 |  | fishing_boat.glb |
| fishing_perch | 1.6 x 3.1 x 8.9 | 318 |  | fishing_perch.glb |
| flower_arch | 5.7 x 1.8 x 5.3 | 1,018 |  | flower_arch.glb |
| fountain | 4.0 x 4.4 x 2.7 | 3,479 |  | fountain.glb |
| frayed_rope | 4.8 x 1.1 x 1.7 | 1,520 | own | frayed_rope.glb |
| goods_books | 0.8 x 0.5 x 0.3 | 155 |  | goods_books.glb |
| goods_bottles | 0.5 x 0.4 x 0.6 | 590 |  | goods_bottles.glb |
| goods_bread | 0.5 x 0.5 x 0.3 | 619 |  | goods_bread.glb |
| goods_cloth | 0.6 x 0.5 x 0.4 | 566 |  | goods_cloth.glb |
| goods_fish | 0.6 x 0.5 x 0.3 | 946 |  | goods_fish.glb |
| goods_fruit | 0.6 x 0.6 x 0.4 | 1,035 |  | goods_fruit.glb |
| goods_lanterns | 0.7 x 0.5 x 0.7 | 576 | ask | goods_lanterns.glb |
| goods_shells | 0.6 x 0.5 x 0.3 | 659 |  | goods_shells.glb |
| harbor_crane | 6.7 x 3.5 x 7.8 | 1,808 |  | harbor_crane.glb |
| house_a | 6.8 x 6.8 x 7.6 | 8,965 |  | house_a.glb |
| house_b | 5.6 x 6.7 x 10.1 | 8,890 |  | house_b.glb |
| house_c | 9.7 x 8.3 x 9.5 | 10,884 |  | house_c.glb |
| house_low | 7.0 x 6.0 x 4.8 | 5,523 |  | house_low.glb |
| house_on_its_side | 12.0 x 8.9 x 7.6 | 7,176 | own | house_on_its_side.glb |
| lamp_boat | 0.7 x 0.3 x 0.3 | 46 | ask | lamp_boat.glb |
| laundry_line | 6.1 x 0.2 x 1.4 | 356 |  | laundry_line.glb |
| lemon_tree | 4.7 x 3.5 x 4.7 | 2,558 |  | lemon_tree.glb |
| market_stall_fish | 4.5 x 2.7 x 3.0 | 3,669 |  | market_stall_fish.glb |
| market_stall_fruit | 4.5 x 2.6 x 3.0 | 3,413 |  | market_stall_fruit.glb |
| moon_dial | 4.4 x 3.9 x 2.2 | 768 | own | moon_dial.glb |
| moon_topiary | 3.6 x 3.8 x 3.9 | 1,306 | own | moon_topiary.glb |
| moor_stone_a | 4.3 x 4.4 x 5.7 | 1,546 |  | moor_stone_a.glb |
| moor_stone_b | 5.1 x 4.9 x 5.0 | 1,634 |  | moor_stone_b.glb |
| net_pile | 3.4 x 2.3 x 1.2 | 2,257 |  | net_pile.glb |
| old_villa | 13.7 x 13.7 x 12.3 | 9,747 | own | old_villa.glb |
| old_well | 5.3 x 5.8 x 2.5 | 4,013 |  | old_well.glb |
| palace_center | 21.6 x 12.6 x 18.7 | 15,829 | own | palace_center.glb |
| palace_east | 13.5 x 11.7 x 17.7 | 13,132 | own | palace_east.glb |
| palace_steps | 22.5 x 9.5 x 4.3 | 1,626 | own | palace_steps.glb |
| palace_west | 12.9 x 11.7 x 19.1 | 13,272 | own | palace_west.glb |
| pier_post | 1.2 x 0.7 x 3.5 | 927 |  | pier_post.glb |
| planter | 2.5 x 1.8 x 1.5 | 372 |  | planter.glb |
| quay_wall | 6.1 x 2.6 x 3.2 | 1,405 |  | quay_wall.glb |
| rope_post | 0.6 x 0.6 x 1.8 | 322 | own | rope_post.glb |
| rope_ring | 0.6 x 0.3 x 0.3 | 282 | own | rope_ring.glb |
| ruined_arch | 8.4 x 4.2 x 6.3 | 974 |  | ruined_arch.glb |
| shop_front | 7.1 x 5.8 x 4.7 | 6,530 |  | shop_front.glb |
| sign_dark | 1.4 x 1.7 x 1.9 | 1,795 |  | sign_dark.glb |
| sign_fighters | 1.4 x 1.7 x 1.9 | 2,103 |  | sign_fighters.glb |
| sign_keepers | 1.4 x 1.7 x 1.9 | 1,387 |  | sign_keepers.glb |
| sign_mages | 1.4 x 1.7 x 1.9 | 1,357 |  | sign_mages.glb |
| sign_monsters | 1.4 x 1.7 x 1.9 | 2,863 |  | sign_monsters.glb |
| sign_thieves | 1.4 x 1.7 x 1.9 | 1,983 |  | sign_thieves.glb |
| stair_run | 9.0 x 6.0 x 1.7 | 4,022 | own | stair_run.glb |
| stair_run_b | 9.0 x 6.0 x 1.7 | 3,736 | own | stair_run_b.glb |
| stair_side | 3.1 x 6.0 x 1.7 | 1,288 | own | stair_side.glb |
| street_lamp | 1.9 x 1.1 x 3.8 | 1,427 | ask | street_lamp.glb |
| tall_ship | 26.6 x 7.0 x 25.9 | 9,796 | own | tall_ship.glb |
| underhill_hut | 9.2 x 5.3 x 3.7 | 4,833 |  | underhill_hut.glb |
| vineyard_row | 4.8 x 1.5 x 2.4 | 1,892 |  | vineyard_row.glb |
| wall_terrace | 6.8 x 2.1 x 7.1 | 2,436 |  | wall_terrace.glb |
| wall_terrace_corner | 7.1 x 4.3 x 8.2 | 2,782 |  | wall_terrace_corner.glb |
| wall_terrace_plain | 6.1 x 2.1 x 6.8 | 1,480 |  | wall_terrace_plain.glb |
| wayshrine | 2.8 x 2.1 x 3.8 | 1,438 |  | wayshrine.glb |
| windbent_tree | 8.1 x 4.1 x 5.2 | 1,620 |  | windbent_tree.glb |

## Candlewhile, the Halloween land
A whole kit for a land that is not built yet.

Folder: `assets/models/blender/candlewhile/`. Use: js/kit/stairwater.js with `candlewhile/<name>`. Look: candlewhile-kit-test.html.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| autumn_tree_a | 8.0 x 6.3 x 8.7 | 4,259 |  | autumn_tree_a.glb |
| autumn_tree_b | 9.0 x 6.1 x 6.6 | 2,574 |  | autumn_tree_b.glb |
| bank | 4.2 x 1.6 x 1.7 | 339 |  | bank.glb |
| bridge | 4.1 x 2.4 x 4.0 | 1,603 |  | bridge.glb |
| bridge_hump | 8.1 x 2.5 x 5.3 | 3,587 |  | bridge_hump.glb |
| bunting | 6.6 x 0.6 x 4.3 | 2,386 |  | bunting.glb |
| candy_table | 1.5 x 1.5 x 1.5 | 2,159 | own | candy_table.glb |
| chapel_ruin | 9.2 x 8.6 x 6.7 | 6,079 | own | chapel_ruin.glb |
| cornfield_row | 4.7 x 1.5 x 2.6 | 1,260 |  | cornfield_row.glb |
| fence | 3.3 x 1.3 x 1.5 | 644 |  | fence.glb |
| float_lantern | 0.7 x 0.7 x 0.5 | 100 | ask | float_lantern.glb |
| gate | 3.6 x 3.1 x 3.9 | 2,208 |  | gate.glb |
| hay_wagon | 5.1 x 4.8 x 2.7 | 4,378 |  | hay_wagon.glb |
| house_a | 6.8 x 8.7 x 12.0 | 5,626 | own | house_a.glb |
| house_b | 9.6 x 9.9 x 8.5 | 6,501 | own | house_b.glb |
| house_c | 7.5 x 8.7 x 10.1 | 5,739 | own | house_c.glb |
| leaf_pile | 5.1 x 5.0 x 3.4 | 488 |  | leaf_pile.glb |
| lily_patch | 4.2 x 3.5 x 0.2 | 327 |  | lily_patch.glb |
| mask_shop | 7.8 x 10.1 x 9.9 | 7,051 | own | mask_shop.glb |
| plank_square | 7.4 x 7.4 x 4.1 | 3,266 |  | plank_square.glb |
| pond_house_a | 6.7 x 6.9 x 10.6 | 5,579 |  | pond_house_a.glb |
| pond_house_b | 7.6 x 6.1 x 11.0 | 7,726 |  | pond_house_b.glb |
| porch_lamp | 2.1 x 1.3 x 3.3 | 1,317 | ask | porch_lamp.glb |
| pumpkin_a | 2.2 x 1.9 x 1.1 | 1,554 | own | pumpkin_a.glb |
| pumpkin_b | 1.6 x 1.5 x 1.2 | 1,482 | own | pumpkin_b.glb |
| pumpkin_c | 2.6 x 1.9 x 1.0 | 1,698 | own | pumpkin_c.glb |
| pumpkin_d | 1.3 x 1.6 x 1.1 | 1,410 | own | pumpkin_d.glb |
| punt | 4.0 x 1.3 x 1.9 | 1,493 |  | punt.glb |
| reeds | 2.8 x 1.9 x 2.1 | 222 |  | reeds.glb |
| scarecrow | 2.7 x 2.6 x 3.1 | 1,542 | own | scarecrow.glb |
| stoop | 4.8 x 2.8 x 1.9 | 1,780 |  | stoop.glb |
| street_arch | 10.9 x 4.7 x 7.0 | 3,352 |  | street_arch.glb |
| street_run | 5.9 x 4.0 x 0.3 | 1,142 |  | street_run.glb |
| street_sign | 3.3 x 1.9 x 3.9 | 1,224 |  | street_sign.glb |
| well | 4.2 x 4.3 x 4.0 | 2,982 |  | well.glb |

## Trees
Meshy trees. The file is small, the game makes them 6 to 7 m tall.

Folder: `assets/models/trees/`. Use: js/kit/treeKit.js.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| icebolt_tree | 1.8 x 1.7 x 1.9 | 19,038 |  | icebolt_tree.glb |
| indigo_twilight | 1.0 x 0.9 x 0.9 | 6,845 |  | indigo_twilight.glb |
| midnight_maple | 1.4 x 1.4 x 1.9 | 15,356 |  | midnight_maple.glb |
| nebula_evergreen | 0.9 x 1.0 x 1.9 | 13,538 |  | nebula_evergreen.glb |

## The three treasure chests
Traveler = hidden out in the land, sunken = wherever the sea got in, grand = rare and guarded. They open, glow inside and share one picture (chests.webp). Behind the switch `newChests`.

Folder: `assets/models/chests/`. Use: createLootChest, `make(x, z, yaw, { kind: 'traveler' })` in js/fx/lootChest.js. Data: js/data/chest.js.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| grand | 1.8 x 1.1 x 1.3 | 9,796 |  | grand.glb |
| sunken | 1.3 x 0.8 x 1.0 | 9,476 |  | sunken.glb |
| traveler | 1.1 x 0.7 x 0.8 | 6,454 |  | traveler.glb |

## Doors and chests
One boss door for the whole game, and the older chest.

Folder: `assets/models/blender/`. Use: js/boss/door.js for the door.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| boss_door | 8.2 x 2.9 x 6.1 | 8,797 |  | boss_door.glb |
| treasure_chest | 2.3 x 1.7 x 1.8 | 9,514 |  | treasure_chest.glb |

## Small loot and desk things
Free pack (CC0), waiting to be used.

Folder: `assets/models/incoming/scout/`. Notes: docs/ASSET_QUEUE.md.

| Piece | Wide x deep x tall (m) | Triangles | Note | File |
|---|---|---:|---|---|
| book_5 | 0.2 x 0.3 x 0.1 | 96 |  | book_5.glb |
| book_stack_1 | 0.3 x 0.2 x 0.2 | 208 |  | book_stack_1.glb |
| bookgroup_medium_1 | 1.1 x 0.2 x 0.3 | 416 |  | bookgroup_medium_1.glb |
| bookgroup_small_1 | 0.3 x 0.2 x 0.3 | 104 |  | bookgroup_small_1.glb |
| chalice | 0.1 x 0.1 x 0.3 | 458 |  | chalice.glb |
| coin | 0.1 x 0.0 x 0.1 | 304 |  | coin.glb |
| coin_pile | 0.2 x 0.2 x 0.1 | 960 |  | coin_pile.glb |
| coin_pile_2 | 0.3 x 0.2 x 0.1 | 1,062 |  | coin_pile_2.glb |
| key_gold | 0.1 x 0.1 x 0.0 | 1,366 |  | key_gold.glb |
| key_metal | 0.0 x 0.1 x 0.0 | 546 |  | key_metal.glb |
| potion_1 | 0.1 x 0.1 x 0.1 | 440 |  | potion_1.glb |
| potion_2 | 0.1 x 0.1 x 0.3 | 472 |  | potion_2.glb |
| potion_4 | 0.1 x 0.1 x 0.2 | 536 |  | potion_4.glb |
| scroll_1 | 0.2 x 0.1 x 0.1 | 512 |  | scroll_1.glb |
| smallbottle | 0.1 x 0.0 x 0.1 | 130 |  | smallbottle.glb |
