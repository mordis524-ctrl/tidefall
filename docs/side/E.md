# E. Learning your abilities, level by level
Branch `n11-unlock` (new, from main). Decided by the owner tonight: a new hero starts with ONE ability; the others come at levels 2 and 3, the ultimate at level 4, right before the Captain. The story reason: the drowned hero is remembering how to fight. The Keep stays hard, so check that a new hero reaches level 4 before the Captain in a normal first run (runs: js/data/runs.js; XP: js/data/scaling.js), without leveling faster later on.
1. Rules in data: which slot opens at which level (js/data/abilities.js or a small new file), one pure function, all five classes. Default: Q at 1, W at 2, E at 3, R at 4. If a class can't get away from a crowd without its escape move, give it that one earlier and say so.
2. Old saves: heroes who are high enough notice nothing. A hero under level 4 who already has skill points in a locked ability keeps it.
3. The ability bar: a locked slot looks locked, pretty, with the level it opens at. No key works on it. Skills screen: the same.
4. The moment you learn one should feel great: light runs into the slot, a sound, the ability's name big for a moment, and the words "You remember: ..." for long enough to read, never in the middle of the screen in a fight.
5. Test heroes (`?play&lvl=20`, `?bossTest`), co-op, WASD labels (`keyLabel`), the Class Master and summons still work.
Switch: `abilityUnlocks`. The lead turns it on after a look. Another helper changes the size of the bar right now (branch n1-screen: css/, js/game/hud.js): few, small lines there, tagged `UNLOCK:`.
