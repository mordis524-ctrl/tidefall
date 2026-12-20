# Hero class models: Meshy animation list

All Meshy humanoid rigs share one skeleton, so clips can be shared between models.
Animate only the FIRST form of each class line. Later forms are just rigged (rigging includes Walking and Running);
the game borrows the rest from the base form. Re-animate a later form only if a borrowed clip looks wrong on it.

Names are Meshy's own (its spell casts are spelled "Mage Soell Cast").

## Every class (core set)
- Idle
- Walking, Running (come with rigging)
- Roll Dodge (several versions; pick the snappiest)
- Hit Reaction
- Victory Cheer (evolution title card, boss wins)
- Dying Backwards (death screen)

## Warrior line
- Basic attack: Left Slash (or Weapon Combo 2)
- Spin Attack: Double Blade Spin (or Axe Spin Attack)
- Jump Attack: Jump Attack
- War Cry: Sword Shout
- Later ultimates: Triple Combo Attack, Charged Ground Slam

## Rogue line
- Basic attack: Thrust Slash
- Twin Strike: Double Combo Attack
- Dodge: Quick Step and Spin Dodge

## Ranger line
- Basic attack: Archery Shot
- Abilities: Draw and Shoot from Back, Forward Roll and Fire

## Mage and Summoner lines (can share)
- Basic attack: one of the Mage Spell Cast versions
- Big spells and summons: Charged Spell Cast

## Meshy credit costs (API prices, Dec 19)
- Image to 3D: 30 with the default model (geometry 20 + texture 10); smart topology geometry is 5-10, so 15-20 with texture
- Text to 3D: preview 20 + refine 10 = 30 per item
- Rig: 5 (Walking and Running included)
- Each extra animation: 3
- Remesh: 5
- Cheapest useful set: core set + basic attack. Ability moves can come later (the game animates those in code).
