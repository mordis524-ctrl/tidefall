# The button harbor (Button Island)
Docks out of ruler boards on giant spools, a patchwork ship, a crane that is an open safety pin, stalls full of yarn and buttons, a sea with running stitches. Sculpted by ChatGPT (Jan 1, 2027; originals: branch `originals`, buttonisland/harbor/, his island picture in buttonisland/pictures/), mended, made light and put together by Claude the same day. **Not in the game:** its island isn't built yet.

**The owner's yes, Jan 1, 8:13 pm: "Perfect", locked in.** Ship, docks, crane, stalls and the stitched sea stay as they are for the island. His FPS number is still missing.

**Look at it:** button-harbor-test.html (along the pier with Nolan, over the ruler onto the ship, from the water, from the air, every piece by itself, day and night).

## Use it
```js
const harbor = await createButtonHarbor({ scene, at: [x, z], y, face, shore: (x, z) => z < -6 });          // y = what one walks on, the water lies 1.4 m lower. shore = true where land is: no edge and no post there
harbor.update(dt);          // every frame      harbor.night(0 .. 1)      harbor.dispose()
harbor.floorAt(x, z)          // how high one stands on dock, ruler or ship, or null          land.solids: harbor.walls(), asked anew every frame, because ship and load move
harbor.ship.local(x, z) after somebody's step, harbor.ship.carry(place) before his next one          // so he keeps his place on the rolling deck (see steer() in js/packs/buttonHarborPage.js)
harborPieces({ scene, things: [{ piece: 'crate', at: [x, z], y, face, size, colors: { crimson: 'plum' } }] })          // single pieces
const sea = stitchSea({ scene, y, at, size, heightAt }); sea.update(dt);          // js/packs/stitchSea.js: shallows and lace come from the land's height
```
- **js/data/buttonHarbor.js** = where everything stands (`HARBOR`), dyes, how the ship rolls (`SHIP`), how the crane works (`CRANE`). Another harbor is another `plan`: `docks` are squares of 3 m, `dockPieces` puts boards, edges and posts where they belong, in any shape.
- **The paint is the castle's.** js/packs/buttonCastle.js now has `loadKit(book)`: another kit brings its own pieces, dyes and movement. The castle's page was checked again: as before.
- **Pieces:** ship, deckA and deckB (boards), edge, post, gang (the ruler), stall, craneBase, craneArm, crank, line, hook, net, load, basket, bolts, coil, crate, lamp.

## Mended
- **Ship:** its sail ran along the hull. Now a big sail, a topsail and a small one behind stand across it and are full of wind toward the bow. The hull is wider and rounder, both ends swing up. New: two masts, cargo, a wheel out of a button, a glowing pin at the stern, pennants.
- **Dock:** the framed squares are gone. Boards of different length run on from one square to the next, two of them are rulers, all laced with red yarn.
- **Crane:** new net and cord, a round foot, and a crate that turns with it for the winder. Everything follows from one clock (`craneAt(t)`), so two players see the same.
- **Stall:** yarn balls, buttons and spools in its boxes, cloth and a basket on its trays. Yarn balls, rope coil, ties and the cloth's windings are new, the crate has lace and buttons.

## Good to know
- **Cost:** 1.5 MB for the whole kit (was 24 MB). The page with houses, forest, 15 villagers and Nolan: 105 to 140 drawings, 800,000 to 1.1 million triangles, shadows counted. That is more than the castle's page. The ship is 45,000 near by, 8,700 from 70 m.
- **The deck is free to walk:** in through the gap in the rail, around the spool, past the cargo to the wheel. The load pushes people aside when it comes down. Nobody gets off the dock into the water.
- A flat thing that waves (the pennant) must not be thinned out, the packer sees no reason to keep its corners: dye `Knit_Pennant`.
- Masts and poles need rings in between, or the dark at their foot runs all the way up.
- **Weak:** the camera can look through a sail from the deck. The ship doesn't sail off. Nothing can be bought at the stalls. No sounds yet (crane, water, ropes).
- **Made again with:** `python3 -I tools/atelier/packs/buttonharbor.py <originals' buttonisland folder> <raw>` (needs bpy), then `node tools/atelier/packs/buttonharbor.mjs <raw> <folder with node_modules>`.
- **By script:** `node tools/open/buttonHarbor.mjs <folder>` (pictures; pier, boardwalk, ship, helmsman, five minutes of running about, the crane).

## Score (Claude, Jan 1, not a blind second scorer)
ChatGPT's pieces as they came 8 (ship 7.5). Now the harbor 9, the ship 9, the dock 9, the stall 9, the crane 8.5, the stitched sea 9.
