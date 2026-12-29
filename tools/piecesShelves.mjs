// The words in docs/PIECES.md: one shelf for each folder. dir = folder in assets/models, not = files left out, only = just these, open = files that hold several pieces, note = a word on one piece.
export const HEAD = `
# Pieces we already have
Written by \`node tools/pieces.mjs\` out of the model files. **Don't edit it by hand:** new words go into tools/piecesShelves.mjs, then run it again. The rule behind it: docs/ONE_WORLD.md, "Build it once, use it everywhere".

**Search it, don't read it whole:** \`grep -n -i "barrel\\|crate" docs/PIECES.md\`. Before you make something new, look for it here.

- **own** in the Note = a signature piece. It stays in its land, other lands get something of their own.
- **ask** = the owner is asked before it goes into another land (docs/ONE_WORLD.md, "No AI habits", 11 and 12).
- Everything else may be used in any land, in that land's colors.
- Sizes are as the file has them. Some loaders scale a piece, so look at the loader before you trust a number to the centimeter.
- Not in here: people, enemies, pets, weapons, and pieces drawn only in code (the builder's menu, js/kitInfo.js).

## Waiting, not in the game yet
| Piece | Wide x deep x tall (m) | Triangles | Note |
|---|---|---:|---|
| (nothing right now) | | | |
`;
const REDMOON = /^(ring_|check|wild_|tower_|seventeen|shepherd|longlegs|cat$|carving|knot_cave|late_room|local13|count_|merry_house|mendery|snug|monster_door|old_vinegar|forge$|marls_yard|long_table|sky_door|forty_cups|paper_boat|brass_line|last_)/;
export const SHELVES = [
  { title: 'Village houses and dock things', dir: 'packs/village', open: ['walls', 'props', 'homes', 'furniture', 'hoist'], say: 'The everyday village. **ground1 to shed = the village homes kit**, most homes of the game are put together from it: js/packs/homes.js, js/data/villageHomes.js. Cottages and props from free packs (CC0), the boatbuilder from ChatGPT. Every color can be changed.', use: 'Use: `V.make(name)` in js/packs/village.js, colors js/data/packVillage.js, more in docs/PACKS.md.',
    note: { Base: "own, Hoist's big wheel: stands still", Turn: "own, Hoist's big wheel: goes around", RopeBasket: 'js/land/hoist/pieces.js', StallFish: 'market stall, js/land/hoist/pieces.js', StallFood: 'market stall with bread and fruit, js/land/hoist/pieces.js', StallSea: 'market stall with shells and buoys, js/land/hoist/pieces.js', FlowersA: 'flower tub, js/land/hoist/pieces.js', FlowersB: 'flower tub, js/land/hoist/pieces.js', FlowersC: 'flower box, js/land/hoist/pieces.js', kiln: "own, Bellwake's village. Smokehouse, door and fish move", ground1: 'homes kit: plaster', ground2: 'homes kit: stone', ground3: 'homes kit: planks', upper: 'homes kit: upper floor', roof1: 'homes kit', roof2: 'homes kit', roof3: 'homes kit', door: 'homes kit', porch: 'homes kit', balcony: 'homes kit', shed: 'homes kit', boatbuilder: "own, Bellwake's village", cottage_small: 'body 4 m wide', cottage_long: 'body 4 m wide', cottage_tall: 'body 4 m wide' } },
  { title: "The hero's own boat", dir: 'packs/boat', open: ['player_boat'], say: 'One hull, and pieces on it in two looks (1 and 2). All belong together: docs/BOAT.md.', use: 'Use: js/packs/playerBoat.js.', note: {} },
  { title: 'Shore and docks', dir: 'blender/shore', not: /^(garden_turtle|lantern_jelly|serpent_hatchling|star_manta)$/, say: 'Docks, nets and beach things from the start island.', use: 'Use: js/kit/shoreKit.js, list js/data/shoreModels.js.', note: { wendell_ferry: "own, Wendell's boat", dock_lantern: 'ask' } },
  { title: 'Start island', dir: 'blender/isle', not: /^(isles|wendell|light)$/, say: 'Mostly made for one spot: many things in one file, light baked in.', use: 'Use: js/island/props.js.', note: { ship: 'own, the wreck', plots: 'own', pegs: 'own', garden: 'own', rocks: 'own, all rocks of the beach in one' } },
  { title: "Craftsmen's places", dir: 'blender/island', say: 'Workplaces for the helpers.', use: 'Use: js/kit/shoreKit.js, list js/data/shoreModels.js.' },
  { title: 'The home island', dir: 'blender/northland', open: ['northland'], say: 'Driftwood camp things, a raft in three states, beach steps, a lookout, washed up wood, old rocks (js/land/northland/pieces.js loads them by name). The lighthouse, its sign and the old rocks belong to this island.', own: /^(Lighthouse|DoorSign|Old|LampGlass|SandHole)/ },
  { title: 'New Bellwake', dir: 'blender/newvale', open: ['boats', 'bridges', 'props', 'cliffs', 'mill', 'castle', 'gate', 'keep', 'gateOpen', 'raidBeach'], not: /^caves$/, say: 'Big stone buildings, bridges, farm things and cliffs. Cliffs are 1 m tall and get stretched by the loader. "Far" = the simple one for the distance. The caves are carved to fit this land and are not in the list. gateOpen = the village gate in parts that move. raidBeach = the merchant\'s stall, a wrecked fishing boat, a barricade whole and broken, nets, rocks and a basket of rocks: for any beach. More ruins and castles: the mason\'s kit, tools/atelier/newvale/.', use: 'Use: js/land/newvale/, numbers js/data/land/newvale/.',
    note: { castle: 'own', castleFar: 'own', gate: 'own', gateFar: 'own', keep: 'own', keepFar: 'own', mill: 'own, the Saffron Mill', millFar: 'own', sails: 'own' } },
  { title: 'The Dandledown', dir: 'blender/bloomland', open: ['bare', 'cliffs', 'rocks', 'farworld'], not: /^(bloom_|clockmane|pickmenot)/, say: 'Rocks and cliffs anybody may use, and the giant mill, which nobody else gets.', use: 'Use: js/land/bloom/.', note: { mill: 'own, the giant windmill', pass_vale: 'own', pass_dandle: 'own', arch: 'own', horn: 'own', isleA: 'own', isleB: 'own', isleC: 'own' } },
  { title: 'Redmoon Coast', dir: 'blender/redmoon', not: REDMOON, say: "Town, harbor, terraces and countryside. The biggest shelf. The red moon, the big stairs and the red rope stay Redmoon's.", use: 'Use: js/kit/stairwater.js, list js/data/land/redmoonPieces.js. Rooms, people and tower parts are not in this list.',
    note: { palace_center: 'own', palace_east: 'own', palace_west: 'own', palace_steps: 'own', bell_tower: 'own', bell_rack: 'own', city_gate: 'own', big_ring: 'own', stair_run: 'own', stair_run_b: 'own', stair_side: 'own', house_on_its_side: 'own', rope_post: 'own', rope_ring: 'own', frayed_rope: 'own', moon_dial: 'own', moon_topiary: 'own', tall_ship: 'own', cafe: 'own', old_villa: 'own', street_lamp: 'ask', lamp_boat: 'ask', goods_lanterns: 'ask' } },
  { title: 'Candlewhile, the Halloween land', dir: 'blender/candlewhile', say: 'A whole kit for a land that is not built yet.', use: "Use: js/kit/stairwater.js with `candlewhile/<name>`. Look: candlewhile-kit-test.html.", note: { mask_shop: 'own', chapel_ruin: 'own', candy_table: 'own', scarecrow: 'own', float_lantern: 'ask', porch_lamp: 'ask', pumpkin_a: 'own', pumpkin_b: 'own', pumpkin_c: 'own', pumpkin_d: 'own', house_a: 'own', house_b: 'own', house_c: 'own' } },
  { title: 'Trees', dir: 'trees', say: 'Meshy trees. The file is small, the game makes them 6 to 7 m tall.', use: 'Use: js/kit/treeKit.js.' },
  { title: 'Doors and chests', dir: 'blender', only: ['boss_door', 'treasure_chest'], say: 'One boss door and one kind of chest for the whole game.', use: 'Use: js/boss/door.js for the door.' },
  { title: 'Small loot and desk things', dir: 'incoming/scout', say: 'Free pack (CC0), waiting to be used.', use: 'Notes: docs/ASSET_QUEUE.md.' },
];
