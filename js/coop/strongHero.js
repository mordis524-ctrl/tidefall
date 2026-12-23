// CO-OP TEST (?coop&strong): turns the fresh test hero into one with every upgrade, so both players can check that they see
// each other's Awakenings and stonewords. The Bag holds one weapon per stoneword to swap between. Never saved.
import { COOP } from '../data/coop.js';
import { CLASSES } from '../data/classes.js';
import { STONEWORDS } from '../data/stonewords.js';
import { stoneKey } from '../data/tidestones.js';
import { makeWeapon } from '../stones/weaponDrops.js';
import { slotsFor, syncSkills } from '../skills.js';
import { xpToNext } from '../scaling.js';

const RARITY = { 1: 'common', 2: 'magic', 3: 'rare', 4: 'legendary' };

// LAND: the plain test hero of an open land (COOP.lands): the right level, a weapon for it, every skill he can have
export function landHero(h, land) {
  h.lvl = land.level; h.next = xpToNext(land.level); h.eq.weapon = makeWeapon(Math.random, { rar: land.weapon, kinds: CLASSES[h.cls].weapons, level: land.level });
  syncSkills(h); return h;
}
export function strongHero(h, who) {
  const S = COOP.strong, pick = S[who], slots = slotsFor(h), kinds = CLASSES[h.cls].weapons;
  h.lvl = S.level; h.next = xpToNext(S.level);
  const p = h.classProgress ??= {}, by = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [slots[k], v]));
  p.ranks = by({ Q: 3, W: 3, E: 3, R: 3, S: 1 });
  p.tree = { aw: by(pick.awakenings), apex: by({ Q: true, W: true, E: true }), pass: { ...S.passives } };
  syncSkills(h);   // drops anything this level can't hold
  const arm = id => { const w = STONEWORDS[id], it = makeWeapon(Math.random, { rar: RARITY[w.stones.length], kinds, level: S.level }); it.stones = w.stones.map(s => stoneKey(s, S.stoneRank)); return it; };
  h.eq.weapon = arm(pick.stoneword); h.inv.push(...Object.keys(STONEWORDS).filter(id => id !== pick.stoneword).map(arm));
  return h;
}
