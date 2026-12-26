# Tidefall game plan (summary)

Full plan: https://claude.ai/artifact/YUTaMcH5rs75ZZ1PsAetBL

- **Pitch:** adventure ARPG. Fight hordes, level up, collect gear, raise creatures.
- **Loop:** kill enemies, collect loot, upgrade gear and town.
- **Feel (changed Dec 25):** a camera behind the hero, closest to Xenoblade Chronicles with faster fights, also Kingdoms of Amalur and Wukong. Newest decisions: THE GAME NOW in docs/NEXT_PLAN.md. They win over anything on this page.
- **Look:** magical dusk, bright and whimsical. Purple and peach skies, turquoise water, pink blossoms, glowing mushrooms and crystals, warm lanterns.
- **Version 1:** one Drowned Keep courtyard. Warrior, Drowned Sailors, Shellback Crabs, Drowned Archers, the Drowned Captain boss, loot, potions, levels, gear panel.
- **Warrior:** cooldowns only, no resource. Q Cleave (3s), W Spin Attack (8s), E Jump Attack (10s), R War Cry ultimate (60s), Space dodge (3s).
- **Rules:** gear never auto-equips. Every class gets a creature companion later; some classes get more or stronger ones. No story cutscenes.
- **Later:** town and upgrades, creatures, more zones and classes, picking abilities on level-up.

## Ideas adopted from the retired Unreal prototype
- **Hold to attack:** hold left click on an enemy to keep attacking it. Retarget the nearest enemy when it dies.
- **Click to pick up items:** gold flies to you automatically; gear and named items need a click.
- **Pulls:** enemies stand in linked groups. Hitting one pulls the whole pack (MMO-style group aggro), so the player chooses which pack to fight.
- **Named items:** the first is **Last Watch**, a sword. Bosses always drop a guaranteed reward.
- **Not hard-coded to one zone:** Drowned Keep is the first zone, but systems and UI must work for many zones.
- **Companions and pets** are a core long-term feature.

## Long-term technical goals
- Co-op multiplayer for 2 to 4 players (needs a small game server later; GitHub Pages only hosts the game files).
- Data-driven content: change one ability, enemy or item definition and it updates everywhere.

## Bosses
See docs/design/BOSSES.md: every boss gets a Q W E R kit (R = ultimate) from the same ability data as heroes, its own spell-effect look, three phases, a free-hits window and a signature arena trick.
