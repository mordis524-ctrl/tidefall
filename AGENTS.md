# Tidefall: rules for AI agents

**Engine decision (final, from the owner): Tidefall is a browser game. Unreal Engine is no longer used for this project.** The old Unreal prototype is retired. Use it only as a source of ideas, never as the current design, and don't suggest moving back to Unreal.

Two agents work on this game: Claude and ChatGPT (Codex). The owner decides what gets built. Work on one task at a time.

## Before you start
1. Read `HANDOFF.md`. It says what changed last, what's broken and what's next.
2. Read `docs/GAME_PLAN.md` if the task touches design (abilities, enemies, look).

## The game
- A browser game: plain HTML and JavaScript with Three.js loaded from cdn.jsdelivr.net. No build step, no npm in the game itself.
- Entry point: `index.html` (page layout only). Play it by opening the GitHub Pages link or serving the folder locally (ES modules don't load from file://).
- **No real money inside the game, ever.** Summons, pets, skins and cosmetics are all earned by playing. Selling the game itself once is fine.
- **File map:**
  - `css/game.css`: all styling.
  - `js/data/enemies.js`, `js/data/items.js`, `js/data/abilities.js`: game data. Change values here; every copy in the game follows.
  - `js/core.js`: renderer, scene, lights, textures, shared materials, cel-shading and outline helpers, rng.
  - `js/models.js`: the 3D model library (`MODELS`) and `spawnModel()`.
  - `js/world.js`: the courtyard, water, props, colliders and walkability (`collide`, `walkable`, `groundY`).
  - `js/main.js`: player, input, enemies, boss, combat, loot, inventory, UI and the game loop.
  - `js/combatFx.js`, `js/enemyMotion.js`, `js/courtyard.js`: ability effects, enemy attack poses, courtyard details.
  - `js/keepKit.js` (addWall, addBrokenWall, addTower: reusable pieces that return their colliders), `js/blossomCorner.js`, `js/glowFlora.js`: world pieces.
  - `js/audio.js`: all sound effects, synthesized in code. Call `sfx('name')`; add new sounds to the SOUNDS table. `js/lowHealth.js`: low-health warning.
  - `js/music.js` + `js/data/music.js`: looping background music (one track per zone, Web Audio). To add a track: put the MP3 in `assets/audio/music/`, run it through `tools/mkloop.py`, add it to `TRACKS` and `BY_ZONE`, and note it in `assets/audio/music/CREDITS.md`. Only songs made on a paid Suno plan; no real-money anything.
  - **World kit:** `js/kit.js` holds every placeable world piece by name (wallRun, gate, tower, rubble, runeDais, blossomTree, glowFlora, torch, banner, grassAndFlowers, shoreRocks, dock, wreck, sea, motes, coastTerrain...). Each builder registers its own colliders.
  - **Zone files:** `js/zones/*.js` list a zone's pieces in order plus playerStart, bossSpawn and enemySpawns. `js/world.js` builds the current zone. New areas = new zone file, not new code. Pieces share one random stream, so reordering changes later random details.
  - **Creator mode (the builder):** `js/editor.js` + `js/kitInfo.js` (the piece menu and starting options) + `js/zoneStore.js` (zones the owner builds, localStorage key `tf_zones_v1`, download/load .zone.json). Open with `?edit` (copy of the Drowned Keep), `?edit&zone=<preset>` or `?edit=<id>`. Play a built zone with `?zone=custom:<id>`; built-in zones with `?zone=iceCaverns`.
  - **Piece colors:** any piece can take `colors: { part: '#hex' }` (blossom tree parts: leaves, trunk, lanterns; `all` = whole piece), recolored in js/kit.js keeping light/dark detail. The builder shows swatches + a full picker + reset per part. Parts are listed in PARTS (js/kitInfo.js). Old `hue` values still work.
  - **Level size:** a zone's `scale` (0.75 / 1 / 1.5 / 2) stretches the ground shape, walkable area and piece positions (scaleZone in js/zoneStore.js). New level window in the builder (`＋ New level`, or the title's Creator button) = name + starting point + combat/town + size.
  - Any kit piece can take `rot` (degrees), `scale` and `tint` (handled by `buildPiece` in js/kit.js, colliders included). Town pieces are in the kit as `town` + Name (townForge, townGate...). New kit pieces must be added to js/kitInfo.js to show up in the builder.
  - Zones have a `shape` (`coast` or `ice`) that sets the ground height; pieces can register animation functions in `ctx.handles` and the game calls them every frame.
  - **Weapons:** `js/weapons.js` holds the WEAPONS list and the glue rule: the grip is found automatically on any weapon model (long axis = blade/shaft, widest slice near one end = guard/head, grip just past it) and glued to the palm (found from the finger bones), blade out of the thumb side. New weapon = add one line to WEAPONS. Optional grip/dir override per weapon. The weapon hand is curled into a fist every frame after the animation (`fistOf` in js/weapons.js, called from js/heroModel.js), and the grip is glued to the fist's center.
  - **Hero stage:** `js/heroStage.js` is the close-up character view (full body, idle, facing camera, soft front + rim light, drag to turn, eases back). Hero creation uses it; the inventory can reuse it with `stage.show({dom, avoid})`. `OL_WIDTH` in js/core.js sets the hero outline thickness; main.js thins it when the camera is close.
  - **Combat zones have no start portal.** When the boss dies: waves stop, leftover enemies fade, a Victory banner shows, then the portal home opens near the rewards (travel.addArena).
  - **Saves:** `js/save.js` (heroes in localStorage key `tf_save_v1`, backup download/upload). Hero data has empty slots ready for pets, town, cosmetics, collection and currency.
  - **Meshy pets:** `js/data/meshyPets.js` (file, height, heading, walker or flyer, wing bones) and `js/pets/meshyPets.js` (`createMeshyPet(id)` returns `{root, update(dt, moving), dispose}`). Walkers play the model's Walking/Idle clips; flyers (owl, raven) get a code-driven wing flap, hover bob and forward lean. Test page: `meshy-pets-test.html` (`?top`, `?still`). Wired in via `js/pets/petFollow.js` (`createPetFollow`): one follower, chosen with the Pause menu's Pet button, saved as `hero.pets.active`. Looks only (no attacks, heals or passives yet).
  - **Pet eggs and the Pets screen:** `js/data/eggDrops.js` (where each egg drops, chance, pity; `getDrops()` also reads the owner's browser override `tf_drops`), `js/pets/eggs.js` (pure rules: `rollEggs`, `hatch`, `equip`, `grantAll`; keeps `hero.pets = {owned,eggs,active,pity}`), `js/pets/petBonuses.js` (small passive bonuses, read with `bonus('moveSpeed'|'critChance'|'goldGain'|'healingReceived')`), `js/pets/petUi.js` + `css/pets.css` (Pets screen and hatch popup), `assets/art/pets/thumbs/`. Private tuner page: `drop-tuner.html`. Test link: add `?pets=all` to a game URL.
  - **Weapons and Tidestones (one gear slot):** the only gear is ONE weapon with sockets (Common 1, Uncommon 2, Rare 3, Epic 3, Legendary 4; named weapons fixed). Weapon base = damage + attack speed. Data: `js/data/items.js` (RAR, SOCKETS, WEAPON numbers, NAMED), `js/data/tidestones.js` (the 12 stones, ranks I-V, `rollTidestone(rng, {source:'boss'|'elite'})`), `js/data/stonewords.js` (the 5 stonewords). Rules (pure): `js/stones/stoneRules.js` (pouch `hero.stones = {pouch, words}`, socket/unsocket, `combine`, `stoneStats`, `activeStoneword`, `giveStone`), `js/equip.js` (equipWeapon: stones move to the new weapon; gearStats). Combat: `js/stones/stoneCombat.js` (on-hit, DoTs, defense, stonewords, Last Watch power; hooks in main.js marked `// STONES:`), looks `js/fx/stoneFx.js`. Drops: `js/stones/weaponDrops.js` (`bossLoot`, `makeWeapon`), Gambler rules `js/stones/gambler.js` (no screen yet). UI: `js/stones/bagUi.js` (the Bag: hero + weapon sockets, tabs Bag / Tidestones / Stonewords), `js/stones/stoneUi.js` (shared pieces + the Stonecutter, a town-only pause-menu screen), `js/stones/stoneArt.js` (SVG gem pictures), `css/stones.css`. Save conversion: `js/stones/migrate.js` (armor -> gold + Tidestones, versioned `hero.stonesVersion`). Test: `?stones` (pouch + 4 weapons on the Tester), `?stones=wildfire` (that stoneword pre-set); `globalThis.tfStones` for automated checks.
  - **Elites:** `js/elites.js` + `js/data/elites.js` (chance 1 in 40 wave spawns, x1.3 size, x3 health, traits Frenzied / Frost-Touched / Shielded / Vampiric / Splitting / Molten, colored outline + backlight + gold name tag, spawn flare). main.js calls its hooks (marked `// ELITES:`). Elite kills: extra gold, own soul 1 in 25, a Tidestone about 1 in 4 through `onEliteStone` in main.js (guarded; wire to rollTidestone).
  - **Souls:** `js/data/souls.js` (every soul, odds, rank costs, prices), `js/souls/soulState.js` (pure rules: `hero.souls`, altar, rank, release, trade, `soulBonus(key)`, `addSoulStats`), `js/souls/souls.js` (soul orbs in the world, kill/boss hooks), `js/souls/soulPowers.js` (Ghost Shipmate, Frost Burst, Ghost Cannon Salvo, Icicle Chunks, Forge Heat, Undying Tide), `js/souls/soulUi.js` + `css/souls.css` (Pause > Souls: Soul Altar, Spirit Medium ranks and trade in town, Soul Codex). main.js hooks are marked `// SOULS:`; save defaults come from `soulState(h)` in js/save.js. Cosmetic souls call `unlockAura` through a guarded hook in main.js.
  - **Menus:** `js/menus.js` (title, hero creation, hero list, pause on Esc, settings). It only talks to the game through hooks passed from main.js.
  - **Boss fights with their own brain:** `js/boss/` + `js/data/bossKits.js` (each boss's Q W E R, phases, free hits, numbers and look ids). Brains: `js/boss/iceGiant.js` (Ice Giant / Frost Troll), `js/boss/drownedCaptain.js` (+ `captainProps.js`: barnacle columns that are real colliders, thrown anchor and chain, flood water), `js/boss/forgeTyrant.js` (Ember Depths fire boss, + `forgeProps.js`: the hex lava floor). main.js routes a boss to `BRAINS[type]` (else the old generic `bossThink`). Boss looks: `js/fx/bossFx.js` (shared helpers, exported), `js/fx/captainFx.js`, `js/fx/fireFx.js`, entries at the end of js/data/animations.js. Every boss visual goes through `js/boss/bossStandIns.js`: it plays the Animation Library look named in the kit, or a simple stand-in until that look exists. A boss enemy can set `e.exposed` (free hits: takes `exposedMul` extra damage), `e.lift` (height) and `e.face` (facing). `st.frozen` freezes the player.
  - **Boss test mode:** `?bossTest=iceTroll` (or `captain`, `emberTyrant`) opens that boss's zone with the boss up right away and a panel: jump to phase 1/2/3, fire Q W E R or Charge, Boss AI on/off, god mode, heal or respawn the boss.
  - Test shortcuts: `?wave=N`, `?boss`, `?hp=20` (start at 20% health), `?play`. `?enemy=frostTitan` (any id from js/data/enemies.js) spawns only that enemy in waves. Any of these skip the menus with a throwaway "Tester" hero that is never saved.
- Shared values are exported from the module that owns them. Never reassign an imported value; change it in its own module or expose a function.
- Look: magical dusk, bright and whimsical (World of Warcraft meets glowing fantasy). Don't change the art direction, controls or ability list without the owner asking.
- Controls: hold left click to move, hold on an enemy to attack, Q W E R abilities (R is the ultimate), Space to dodge, 2 for potions, mouse wheel or pinch to zoom.

## Architecture rules (owner requirements)
- **PC first.** The owner plays on PC with mouse and keyboard. Phone support is not required; don't spend effort on touch controls or phone performance.
- **Data-driven: one definition, used everywhere.** Every ability, enemy, item, class and companion is defined once in a data file (planned: js/data/abilities.js, enemies.js, items.js, classes.js). Every instance reads from that definition. Changing Firebolt's size or an enemy's model in one place must change it everywhere in the game.
- **Built for future co-op multiplayer (2 to 4 players).** Keep game rules (damage, health, cooldowns, loot rolls, enemy AI) separate from rendering and input, so a server can run them later. Don't let rendering code own game state.
- **Zone-agnostic.** Systems and UI must work for any zone, not just Drowned Keep.

## Quality and usage rules (owner requirements)
- **Quality bar: 9 out of 10.** Every task needs a clear finish line (what "done" looks like). Aim for 9/10 against that finish line, not endless polish.
- **Max 2 attempts per problem.** If something still isn't right after 2 tries, stop, write it in HANDOFF.md under "Needs owner review", and move to the next task.
- **Test only what you changed.** Do a first test of your own change, plus a quick check that the game loads with no console errors. Don't re-test systems you didn't touch. The owner does the real playtesting.

## While you work
- Keep changes small and focused on the task.
- Don't rewrite systems you weren't asked to touch.
- Test that the page loads with no console errors before saving.
- **File size rule (owner):** when a code file passes about 1,000 lines or mixes different systems, split it into smaller files with clear names (like js/boss/, js/pets/, js/zones/). Smaller files cost less usage to work on.
- Keep files focused. When `js/main.js` grows, move a self-contained system into its own module (next candidates: inventory/items UI, enemy creation, the old generic boss code).

## When you finish
1. Update `HANDOFF.md`: date, who you are (Claude or ChatGPT), what you changed, anything broken, suggested next step.
2. Commit with a clear message like "Add health potions and potion button".
- `?elite` makes every normal wave spawn an elite (e.g. `?play&wave=2&elite`, `?play&zone=iceCaverns&wave=2&enemy=frostTitan&elite`).
- `?souls=lucky` multiplies every soul drop chance x50; `?souls=all` gives the Tester one of every soul (twice), 300 essence and 25 boss tokens (check the Souls screen in town: `?play&zone=applebellGreen&souls=all`).
- `?grip&zone=applebellGreen` opens the Grip Editor (gear position in the hands, finger curl, holding poses); numbers in js/data/grips.js.
- `?gear=Name` equips a weapon by base name on the Tester hero (e.g. `?play&cls=mage&gear=Crystal Staff`). Armor and off-hands no longer exist as items (Tidestones redesign).
- `?pose&zone=applebellGreen` opens the Pose Editor (bone corrections for the hero and pets on top of animations); numbers in js/data/poses.js.
- `?armor=` was removed with the Tidestones redesign (armor is no longer gear; class models set the look).
- **Outfit armor** (chest piece = whole armored body): `js/outfitGraft.js`. The hero's normal model plays the animations and keeps its head and hands; the outfit copies its pose. Item names that change the look: `armorFor` in js/data/gear.js (Knight Plate, Gilded Plate, Shadow Plate, Knight Helm).
- **Armor set rules (owner, 2026-12-18):** every armor set is ONE whole character model (made in Meshy or a found rigged model), fitted by uniform size only, never reshaped piece by piece. Heavy sets (Warrior, paladin types) come complete with a full helm and a covered face and use the model's own head. Light sets (Ranger, Rogue, Mage, Keeper) have no helm and no hat and show the hero's own face and hair (the graft). No separate helms from now on except rare extras (fit those per item in the Grip Editor). Hats over long hair: not for now. Planned: one standard hand for all sets (or the hero's hands shrunk on armor), so hands stop looking oversized.
- **Props waiting to be used:** assets/models/incoming/scout/ (15 CC0 loot and desk props, list in docs/ASSET_QUEUE.md). Planned: an asset catalog with tags (zone, where it belongs, size, hero piece or filler, groups that go together) so level dressing stays varied.
