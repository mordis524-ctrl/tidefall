// Every game file, in the order it must start. The files in this folder use each other's functions, so they all import
// from this one file, never from each other: that keeps the start order fixed. New file = add a line in the right place.
export * from './setup.js';           // Shared state and page options
export * from './heroBody.js';        // The hero in the world
export * from './input.js';           // Mouse and keyboard
export * from './enemyShapes.js';     // Enemy bodies built in code
export * from './enemySpawn.js';      // Making enemies
export * from './bossFight.js';       // Boss arrival, the old generic boss moves, danger circles, tides, boss death and reset
export * from './effects.js';         // Small shared effects
export * from './inView.js';          // What a hero can see: no attack starts off screen, no blow without a warning
export * from './hitReact.js';         // Hits that land: flash, lean, camera, interrupts
export * from './bossScene.js';        // The boss door, entrances and death scenes
export * from './offScreen.js';       // Marks on the edge of the picture for danger outside it
export * from './bossBrains.js';      // Wires each boss brain in js/boss/ to the game (BRAINS[enemyType])
export * from './rarities.js';        // Fire looks, elites, rares and souls
export * from './dungeon.js';         // Dungeon runs
export * from './hordeTest.js';       // HORDES: the test room (?horde)
export * from './systems.js';         // Ability engine, minions, skill tree combat, Tidestone combat, and the Ability Lab dummies
export * from './combat.js';          // Damage in both directions
export * from './heroStats.js';       // The hero's numbers
export * from './loot.js';            // Things on the ground
export * from './bossSpoils.js';      // NEWKEEP: what a boss drops where there is no chest
export * from './bagScreen.js';       // The Bag window, the hero window in it, the boss treasure reveal, the boss chest and the blue butterfly
export * from './heroMoves.js';       // Aiming, walking along walls, the safety fence, and cast()
export * from './statuses.js';        // Buffs and status effects: who has what (js/status/store.js)
export * from './statusLooks.js';     // What a status looks like on a body
export * from './foeBodies.js';      // SPEED: lighter enemies, fewer real lamps
export * from './heroMark.js';       // Finding your hero in a big crowd: he shows through, quieter surroundings
export * from './heroShadow.js';     // The soft shadow under his feet
export * from './ultimates.js';       // Ultimates: wind-up, dark moment, blow, War Cry's glow
export * from './wasd.js';            // WASD movement mode (Settings)
export * from './session.js';         // Heroes and runs
export * from './coopFoes.js';        // CO-OP: the same enemies on both screens
export * from './coopGame.js';        // CO-OP: the friend, going down and raising, restarts, messages
export * from './hubScreens.js';      // The inventory hub tabs
export * from './unlocks.js';         // UNLOCK: learning your abilities, level by level
export * from './menuHooks.js';       // What the title, pause and settings menus may ask the game to do
export * from './shops.js';            // The blacksmith and the Gambler in town
export * from './boot.js';            // Starting up
export * from './townCalm.js';       // TOWNCALM: no weapons in towns and houses
export * from './heroCombo.js';       // The basic attack landing, and the Gladiator's combo
export * from './heroUpdate.js';      // One frame of the hero
export * from './enemyUpdate.js';     // One frame of every enemy, and of arrows and fireballs
export * from './warmFight.js';       // Builds enemies and warms up effects under the loading screen
export * from './pickups.js';         // One frame of coins, loot being walked to, and potions
export * from './sharpen.js';         // SPEED: fewer dots when the computer can't keep up
export * from './view.js';            // Camera, screen shake, post effects, resize
export * from './scenery.js';         // Moving scenery
export * from './hud.js';             // Health and cooldown bars, damage numbers, loot labels, toast and banner fade
