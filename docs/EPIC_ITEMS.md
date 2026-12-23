# Epic class weapons and mystery finds

**Changed Dec 22, late night:** Bellringer, Cometwick, The Wink Between, Pocket Parade and Last Watch become ORANGES. New epics get built, maybe as one living weapon that takes a shape per class. See "Items and looks" in docs/NEXT_PLAN.md. The quests below are kept as ideas.

**Decided by the owner (Dec 22): each class has a secret quest line for its legendary weapon.** The Class Master gives one strange clue when the player picks a branch at level 20. Follow it, find hidden things, then beat a boss for the last piece. Proposed so each quest ends somewhere different (steps can still change, and they replace the older steps below):
- Bellringer: three lost bells hidden in town, then the missing piece from the Drowned Captain on Hard.
- Cometwick: an old star map, then catch a falling star while fighting Mistralune.
- The Wink Between: playful chalk arrows that lead into the castle, then steal it from Orren.
- Pocket Parade: help little creatures find their lost buttons; Brasscap hoards them underground.
- The Ranger's bow still needs a model and its own steps.


Design notes only. These are proposals for future earned rewards. Epic items use the named tier and the weapon slot. Values are starting balance ideas, not final tuning.

## Warrior — Bellringer

**NAMED-style entry**

```js
bellringer: {
  name: 'Bellringer',
  rar: 'named',
  slot: 'weapon',
  icon: '🔨',
  stats: { dmg: 30, hp: 55, crit: .04 },
  flavor: 'Hammer of Applebell Green’s midnight watch. It rings when courage is near.'
}
```

**Special effect idea:** War Cry sends out a second, smaller ring that briefly staggers nearby ordinary enemies.

**Glowing look:** A stout golden hammer with a turquoise bell-shaped head. Peach-gold sound rings and a few tiny sparkles drift from it.

**Earn it**

1. Find three misplaced watch chimes around Applebell Green and return them to the town keeper.
2. Follow their ringing into the Drowned Keep.
3. Defeat the Drowned Captain and recover the cracked clapper.
4. Bring it back to Applebell Green to have the Bellringer restored.

## Ranger — Starling’s Promise

**NAMED-style entry**

```js
starlingsPromise: {
  name: 'Starling’s Promise',
  rar: 'named',
  slot: 'weapon',
  icon: '🏹',
  stats: { dmg: 27, crit: .12, ms: .04 },
  flavor: 'Bow of the bright trail. Its arrows always find a way home.'
}
```

**Special effect idea:** A critical hit sends a harmless-looking starling of light toward the next nearby enemy, dealing a small burst of damage.

**Glowing look:** A clean willow bow with pink blossom-shaped limbs, a turquoise string, and a soft trail of gold motes.

**Earn it**

1. Collect a fallen silver feather from the Drowned Keep courtyard.
2. Ask the gardener in Applebell Green to identify its owner.
3. Track the feather’s trail through Ice Caverns.
4. Defeat the Frost Troll and return with its bright frost pinion to shape the bow.

## Mage — Cometwick

**NAMED-style entry**

```js
cometwick: {
  name: 'Cometwick',
  rar: 'named',
  slot: 'weapon',
  icon: '🪄',
  stats: { dmg: 29, crit: .08, regen: 2 },
  flavor: 'Wand of the wandering comet. It takes the scenic route through trouble.'
}
```

**Special effect idea:** Every few casts, a slow little comet loops around the Mage before seeking a nearby enemy. The pause makes its arrival readable.

**Glowing look:** A polished violet wand capped with a peach crystal and tiny turquoise orbiting sparks.

**Earn it**

1. Find a star map hidden among the old shelves in the Drowned Keep.
2. Bring it to the mapmaker in Applebell Green, who spots a missing constellation.
3. Follow the constellation marks through Ice Caverns.
4. Defeat the Frost Troll and use the chilled star fragment to light Cometwick.

## Rogue — The Wink Between

**NAMED-style entry**

```js
theWinkBetween: {
  name: 'The Wink Between',
  rar: 'named',
  slot: 'weapon',
  icon: '🗡️',
  stats: { dmg: 25, crit: .16, ms: .05 },
  flavor: 'Dagger of the last laugh. It is already behind you.'
}
```

**Special effect idea:** After a dodge, the next hit leaves a brief decoy sparkle that draws an ordinary enemy’s attention for a moment.

**Glowing look:** A slim, curved blade with a rosy edge, dark plum grip, and a quick turquoise afterimage.

**Earn it**

1. Find a sequence of playful chalk arrows in Applebell Green that ends at an empty spot.
2. Discover the matching clue tucked inside the Drowned Keep.
3. Follow its trail to Ice Caverns and find the tiny bell that never rings.
4. Defeat the Frost Troll and return the bell to the Rogue’s waiting contact in Applebell Green.

## Keeper — Pocket Parade

**NAMED-style entry**

```js
pocketParade: {
  name: 'Pocket Parade',
  rar: 'named',
  slot: 'weapon',
  icon: '📯',
  stats: { dmg: 26, hp: 35, regen: 2.5 },
  flavor: 'Horn of the wandering helpers. It always saves room for one more.'
}
```

**Special effect idea:** Once in a while, a companion’s successful attack makes a tiny parade of light march around the target, adding a small bonus hit. Visual-only companions could instead grant a short protective sparkle.

**Glowing look:** A little brass horn with a rosy tassel. Its notes appear as friendly turquoise and gold stars, with no screen-filling flash.

**Earn it**

1. Find a lost parade ribbon in the Drowned Keep and take it to Applebell Green.
2. Help the town’s small creatures retrieve three shiny buttons from around the village.
3. Follow the buttons’ trail into Ice Caverns.
4. Defeat the Frost Troll and return its frost-polished pebble to finish the horn.

## Mystery collectibles

These are strange finds with no explanation at first. Their purpose can emerge later through a quest, a collection clue, or a surprising interaction.

- **The Button That Hums** — A tiny pearly button that hums a different note near each zone’s entrance.
- **The Unfinished Map** — A folded map with a neat blank circle where the player is standing. It never shows the same blank place twice.
- **The Teacup Compass** — A little painted cup whose handle points toward the nearest unopened door, even outdoors.

