# The button houses (Button Island)
Homes out of a sewing box: a spool, a pocket or a sweater as floors, a bobble hat, a pocket flap or a pincushion as roofs, a zipper as the door, a button as the window. Sculpted by ChatGPT (Jan 1, 2027; originals: branch `originals`, buttonisland/houses/), mended, made light and mixed by Claude the same day. **Not in the game:** its island isn't built yet.

**Look at them:** button-houses-test.html (a square with fifteen houses, villagers who unzip a door and go home, a button that opens and shuts one door, six in a row, one by one, day and night, Nolan beside them).

## Use them
```js
const town = await createButtonHouses({ scene, houses: mixStreet(3, 12).map((h, i) => ({ ...h, at: [x, z], y: ground, face: toTheStreet })) });
town.update(dt);          // every frame: near or far version, moving doors      town.night(0 .. 1)  = the button windows glow      town.dispose()
town.list[0].door.open();  .shut();  .at (0 .. 1)  .moving          // with its noise, sound: false = silent
const { out, step, inside, face } = doorSpots(h, [x, z], face);          // where somebody stands in front of it and in the room behind it
land.solids.push(...houseWalls(h, [x, z], face));          // what nobody walks through
```
- **js/packs/buttonHouses.js** = mixer, paint, walls. **js/data/buttonHouses.js** = cloths, which colors go together, what every part is dyed from.
- **A special house** (the king's, a shop): write its line by hand: `{ floors: [{ body: 'spool', front: 'zip' }, { body: 'pocket', front: 'window', turn: .5, colors: { wall, front } }], roof: 'hat', roofTurn: 2, size: 1, lit: true, colors: { wall, front, roof, second, trim, gold, button, wood, glass } }`.
- **`mixStreet(seed, n)`** draws several for every spot and keeps the one that looks least like its neighbors. Same seed, same street, also for two players.
- **A whole street as one drawing:** `meltHouse(await houseKit(), h, far)` gives the shape alone. Merge them, use `kit.paint`.

## Rules the mixer keeps
- A door on the ground floor, always. Button windows only upstairs, because that piece has no door.
- Upper floors may be turned and are mostly another cloth. The flap roof faces the front, the other two stand any way, the bobble never hangs into the chimney.
- **No Santa hats:** a hat is never red or coral (`NO_BOBBLE_HAT`), the owner's yes, Jan 1.

## The zipper door (the owner, Jan 1, 2:58 pm: the sculpted oval door read wrong, he wants a tent)
- **Out for good:** ChatGPT's `Front_Open` and `Front_Shut` (still on `originals`). Don't bring an oval slit back anywhere on this island.
- **How it goes:** the slider runs from the ground up, the way in is a triangle that grows with it, both cloths fold back and show a lining in the roof's color. A sewing button hangs on the slider, always down and never touching the ground (his word, 3:12 pm), so the slider rests .39 m up when the door is shut. Pulled down it shuts. 1 second open, 1.35 shut.
- **js/packs/zipDoor.js** = the shape of the cloths at any moment, **js/packs/zipSound.js** = the noise, made in code, out through the game's Volume slider. All measures: `ZIP` in js/data/buttonHouses.js.
- **Behind it:** every floor has a real hole now and a small warm room: curtain, rug, spool table, pincushion to sit on. Villagers stand there unseen once it is shut.
- **The way in:** 1.5 m wide at the ground, .73 m at a shoulder's height (1.45), .45 m at Nolan's head (1.83). He fits.
- **For the hero later:** the walls (`houseWalls`) are shut all around. When real rooms are built: open at a key press near `step`, take the front box away while `door.at > .9`, darken the screen at `inside`, and let it zip shut behind him.

## Good to know
- **Sizes:** a floor is 3 m, a house 5.9 m wide, 5 to 14 m high. The sweater's sleeve is its chimney and reaches 5 m out at the back right, keep that corner free. Its cuff is open, smoke could come out.
- **Cost:** 899 KB for the whole kit (was 45 MB). One house = one draw, and a second one for its door up to 36 m (twice that with shadows). 20,000 to 37,000 triangles near with door and room, 3,000 to 11,000 farther away. A door is only worked out while it moves.
- **Mended:** the sweater's ribs were a sharp zigzag and are round now, 152 stitches that stood off the cloth lie down on it, every corner has its own soft shade, hidden lids are gone.
- **Walls:** two rings of four boxes, core and `slim`, the same rule as the village homes. The sleeve has its own.
- **Weak:** the hero can't go in yet, there are no real rooms. Claude can't hear the zipper noise, only measure it. All houses are 5.9 m wide, so a big building (hall, castle) needs its own sculpt. Three floors of it are heavy near by.
- **Made again with:** `python3 -I tools/atelier/packs/buttonhouses.py <originals> <raw>` (needs bpy), then `node tools/atelier/packs/buttonhouses.mjs <raw> <folder with node_modules>`.
- **By script:** `node tools/open/buttonHouses.mjs <folder>` (pictures; doors, Santa hats, twins, walls, a minute of village life, three minutes of going home, the zipper noise).

## Score (Claude, Jan 1, not a blind second scorer)
On the page beside Nolan and the villagers: 9 from the game's distance, 9 close up. Sweater house 8 as it came, 9 now.
