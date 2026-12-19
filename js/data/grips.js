// GRIPS: how gear sits in the hero's hands, how the fingers close, and the poses that go with it.
// Edited live in the Grip Editor (?grip). The defaults are here; the owner's edits are kept per browser
// (localStorage tf_grips_v1) and layered on top at startup. "Copy for Claude" in the editor prints the edits
// so they can be written into GRIP_DEFAULTS below and become the default for everyone.
//
//   fist        finger curl in degrees, joints 1 (knuckle), 2 and 3, for every hand that grips something.
//               thumbSpread = extra turn of the thumb's base joint across the palm (degrees).
//   types[type] shared settings for every item of one gear type (one-handed sword, staff, bow...), same shape as
//               items[id]; an item's own settings are added on top (slide and turn add up, size multiplies)
//   items[id]   per gear model (WEAPONS id in js/weapons.js), all optional:
//               pos  = slide [x, y, z] in metres, in the grip's own frame (y runs along the blade or shaft)
//               rot  = turn [x, y, z] in degrees, size = scale multiplier,
//               fist = this item's own finger curl (same shape as fist above), used instead of the default
//   cast        caster hold (Mage, Keeper, Ranger): holdArm/holdFore = always, castArm/castFore = added at the
//               peak of a cast; degrees, each bone's own axes; seconds = length of a cast
//   guard       left arm turns while a shield is equipped (degrees)
//   shield      shield strap on the left forearm: along = elbow (0) to wrist (1), out = push in forearm
//               lengths [x, y, z], rot = turn of the shield face in degrees

export const GRIP_DEFAULTS = {
  fist: {
    Thumb: [69, 74, 63], Index: [69, 86, 63], Middle: [69, 86, 63], Ring: [69, 86, 63], Pinky: [69, 86, 63], thumbSpread: 0,
  },
  types: {
    helmet: { pos: [0, .13, .02] },   // sit the helmet on the head, not over the face
  },   // same shape as items[id], shared by every item of a gear type (TYPE_OF below)
  items: {},
  cast: { seconds: .35, holdArm: [26, 0, 0], holdFore: [0, 0, 0], castArm: [49, 0, 0], castFore: [0, 0, 0] },
  guard: { arm: [40, 0, 0], fore: [0, 0, 69] },
  shield: { along: .55, out: [.25, 0, 0], rot: [0, 90, 0] },
};

const KEY = 'tf_grips_v1';
const clone = o => JSON.parse(JSON.stringify(o));
const merge = (a, b) => {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return b === undefined ? a : clone(b);
  const out = Array.isArray(a) ? [...a] : { ...a };
  for (const k of Object.keys(b)) out[k] = a && typeof a[k] === 'object' && !Array.isArray(a[k]) ? merge(a[k], b[k]) : clone(b[k]);
  return out;
};

export function readGripEdits() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' ? s : {}; } catch { return {}; }
}
// The live settings the game reads (one shared object, so editor changes show up right away).
export const GRIPS = merge(clone(GRIP_DEFAULTS), readGripEdits());

// Only what differs from the defaults is saved, so later default changes still reach untouched parts.
function diff(a, b) {
  if (JSON.stringify(a) === JSON.stringify(b)) return undefined;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) || Array.isArray(b)) return clone(b);
  const out = {};
  for (const k of Object.keys(b)) { const d = diff(a[k], b[k]); if (d !== undefined) out[k] = d; }
  return Object.keys(out).length ? out : undefined;
}
export function gripEdits() { return diff(GRIP_DEFAULTS, GRIPS) || {}; }
export function saveGrips() { try { localStorage.setItem(KEY, JSON.stringify(gripEdits())); return true; } catch { return false; } }
export function resetGrips() {
  try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
  for (const k of Object.keys(GRIPS)) delete GRIPS[k];
  Object.assign(GRIPS, clone(GRIP_DEFAULTS));
}

const RAD = Math.PI / 180;
export const rad = v => Array.isArray(v) ? v.map(n => n * RAD) : v * RAD;
import { ARMOR } from './armor.js';
// GEAR TYPES: every gear model (WEAPONS id) belongs to one type; a new model without a row here is 'other'.
export const TYPE_NAMES = {
  sword: 'One-handed swords', sword2h: 'Two-handed swords', axe: 'Axes', mace: 'Maces', dagger: 'Daggers',
  staff: 'Staffs', wand: 'Wands', totem: 'Totems', bow: 'Bows',
  shield: 'Shields', orb: 'Orbs', tome: 'Books', skull: 'Skulls',
  helmet: 'Helmets', chest: 'Chest armor', glove: 'Gloves', other: 'Other',
};
export const TYPE_OF = {
  oathblade: 'sword', runeblade: 'sword', claymore: 'sword2h', battleaxe: 'axe', cleaver: 'axe', morningstar: 'mace',
  dagger: 'dagger', kris: 'dagger', stiletto: 'dagger', staff: 'staff', crystalstaff: 'staff', moonstaff: 'staff',
  wand: 'wand', emberwand: 'wand', owltotem: 'totem', seedtotem: 'totem', longbow: 'bow', shortbow: 'bow', recurvebow: 'bow',
  buckler: 'shield', kiteshield: 'shield', towershield: 'shield', scryingorb: 'orb', grimoire: 'tome', grinningskull: 'skull',
};
export const typeOf = id => TYPE_OF[id] || ARMOR[id]?.type || 'other';
// Where an item sits: its type's settings with the item's own added on top.
export function placementFor(id) {
  const T = GRIPS.types[typeOf(id)] || {}, I = GRIPS.items[id] || {}, add = (a, b) => [0, 1, 2].map(i => (a?.[i] || 0) + (b?.[i] || 0));
  return { pos: add(T.pos, I.pos), rot: add(T.rot, I.rot), size: (T.size ?? 1) * (I.size ?? 1) };
}
// The finger curl for an item: its own, else its type's, else the default.
export const fistFor = id => GRIPS.items[id]?.fist || GRIPS.types[typeOf(id)]?.fist || GRIPS.fist;
