// GRIPS: how gear sits in the hero's hands, how the fingers close, and the poses that go with it.
// Edited live in the Grip Editor (?grip). The defaults are here; the owner's edits are kept per browser
// (localStorage tf_grips_v1) and layered on top at startup. "Copy numbers" in the editor prints the edits
// so they can be written into GRIP_DEFAULTS below and become the default for everyone.
//
//   fist        finger curl in degrees, joints 1 (knuckle), 2 and 3, for every hand that grips something.
//               thumbSpread = extra turn of the thumb's base joint across the palm (degrees).
//   types[type] shared settings for every item of one gear type (one-handed sword, staff, bow...), same shape as
//               items[id]; an item's own settings are added on top (slide and turn add up, size multiplies)
//   items[id]   per gear model (WEAPONS id in js/weapons.js), all optional:
//               pos  = slide [x, y, z] in metres, in the grip's own frame (y runs along the blade or shaft)
//               rot  = turn [x, y, z] in degrees, size = scale multiplier,
//               thin = how thick the handle is inside the fist (1 = as painted; a hero model's type or item only),
//               lean = degrees the blade tips toward the fingertips: the handle runs diagonally through the fist, so the wrist stays calm
//               fist = this item's own finger curl (same shape as fist above), used instead of the default
//   models[key] PER-MODEL GRIPS (Dec 19): { types, items } for one hero model (MODELS key, e.g. heroWarrior). A type
//               or item set here REPLACES the shared one above for that model only, so tuning a dagger on the Rogue
//               never moves the Warrior's dagger. Models without their own entry use the shared settings.
//   cast        caster hold (Mage, Summoner, Ranger): holdArm/holdFore = always, castArm/castFore = added at the
//               peak of a cast; degrees, each bone's own axes; seconds = length of a cast
//   guard       left arm turns while a shield is equipped (degrees)
//   shield      shield strap on the left forearm: along = elbow (0) to wrist (1), out = push in forearm
//               lengths [x, y, z], rot = turn of the shield face in degrees

const TEN_SWORDS = ['tessFirst', 'lionsTooth', 'carvingKnife', 'blackPetal', 'struckTwice', 'moonAntler', 'unpaidToll', 'stolenMorning', 'honeyStinger', 'drillhead'];   // ChatGPT's ten (Dec 29) sit in the hand like its Hook
const FINGER = [26, 26, 33], TIGHT = [44, 46, 40], CLOSED = { Thumb: [4, 24, 20], Index: TIGHT, Middle: TIGHT, Ring: TIGHT, Pinky: TIGHT, thumbSpread: 26 }, /* the new Warrior: the thumb closes over the handle onto the fingers (it stood out in the air: the owner, Dec 25, "a really odd hold") */ SNUG = { Thumb: [-10, -30, -20], Index: [26, 58, 50], Middle: [28, 58, 50], Ring: [29, 58, 50], Pinky: [30, 58, 50], thumbSpread: 50 }, WRAP = { Thumb: [-4, 12, -5], Index: FINGER, Middle: FINGER, Ring: FINGER, Pinky: FINGER, thumbSpread: 20 };
// how the Warrior of the camera behind the hero holds his weapons
const WARRIOR = { types: Object.fromEntries(['sword', 'sword2h', 'axe', 'mace', 'dagger'].map(t => [t, { pos: [.045, 0, 0], rot: [0, 0, 0], size: 1, thin: .72, lean: 17, fist: { ...CLOSED, Thumb: SNUG.Thumb, thumbSpread: SNUG.thumbSpread } }])),
      items: { hook: { pos: [-.0113, 0, .0015], fist: SNUG }, secondPulse: { pos: [-.0113, 0, .0015], fist: SNUG }, ...Object.fromEntries(TEN_SWORDS.map(id => [id, { pos: [-.0113, 0, .0015], fist: SNUG }])) } };
export const GRIP_DEFAULTS = {
  // The owner's grips, set in the Grip Editor (2026-12-18; updated 2026-12-19 for the Blue Tide Knight Warrior model).
  fist: {"Thumb": [-4, 19, -5], "Index": [33, 28, 44], "Middle": [33, 28, 44], "Ring": [33, 28, 44], "Pinky": [33, 28, 44], "thumbSpread": 26},
  types: {
    sword: {"pos": [0.0397, 0.0553, -0.009], "rot": [0, 0, 0], "size": 1, "fist": {"Thumb": [-4, 19, -5], "Index": [33, 28, 44], "Middle": [33, 28, 44], "Ring": [33, 28, 44], "Pinky": [33, 28, 44], "thumbSpread": 26}},
    bow: {"pos": [0.1242, -0.1174, -0.0545], "rot": [-152.8, 4.6, -150.9], "size": 1},
    dagger: {"pos": [0.0397, -0.0133, -0.0299], "rot": [0, 0, 0], "size": 1},
    axe: {"pos": [-0.0186, -0.0723, -0.0046], "rot": [0, 0, 0], "size": 1.25},
    sword2h: {"pos": [0.0566, 0.02, -0.0156], "rot": [0, 0, 0], "size": 1},
    mace: {"pos": [0.0395, -0.1102, -0.0027], "rot": [0, 0, 0], "size": 1},
    staff: {"pos": [0.0182, 0.197, 0.0008], "rot": [0, 0, 0], "size": 1},
    totem: {"pos": [0.044, 0.1935, -0.0105], "rot": [0, 0, 0], "size": 1},
    shield: {"pos": [0.02, 0.11, -0.22], "rot": [5, -180, -180], "size": 0.84},
    orb: {"size": 0.99, "pos": [0.0838, -0.0583, -0.0857], "rot": [12, -10, 0]},
    tome: {"pos": [0.079, 0.035, -0.0122], "rot": [158, -180, 77], "size": 0.74},
    skull: {"pos": [0.0799, 0.02, -0.0004], "rot": [98, 142, 0], "size": 1, "fist": {"Thumb": [-4, 19, -5], "Index": [10, -32, 2], "Middle": [10, -32, 2], "Ring": [10, -31, 2], "Pinky": [10, -32, 2], "thumbSpread": 26}},
    helmet: {"pos": [0, 0.13, 0.02]},
    chest: {"pos": [0.0006, 0, 0.0539], "rot": [0, 0, 0], "size": 1.59},
    wand: {"pos": [0.032, -0.012, -0.0014], "rot": [0, 0, 0], "size": 1},
  },
  items: { carrionDebt: { pos: [-.0203, .0885, .0115], fist: SNUG } },   // ChatGPT's hold of the scythe on the Necromancer's body
  // FIRE: the forge hammer in the Forge Tyrant's and the Basalt Brute's hands (enemy models use the same per-model grips).
  // The owner's Summoner staff grip (Grip Editor, 2026-12-20): every staff on the Summoner model and its forms.
  models: { heroSummoner: { types: { staff: { pos: [0.0641, -0.0885, -0.0169], rot: [0, 0, 0], size: 1 } }, items: {} },
    heroMage: { types: { staff: { pos: [0.0641, -0.0885, -0.0169], rot: [0, 0, 0], size: 1 } }, items: {} },   // same skeleton as the Summoner
    // The owner's Dec 22 heroes: their clips point the fist, so a weapon only needs to sit in it. The hand is a little more open
    // than the default, because the painted weapons have thick handles.
    heroRogue: { types: { dagger: { pos: [0.03, 0, 0], rot: [0, 0, 0], size: 1, thin: .78, lean: 17, fist: CLOSED } }, items: {} },
    heroRanger: { types: { bow: { pos: [0.045, 0, -0.01], rot: [0, 180, 0], size: .88, thin: .55, fist: { Thumb: [4, 26, 22], Index: [52, 74, 56], Middle: [54, 76, 56], Ring: [56, 76, 56], Pinky: [58, 76, 56], thumbSpread: 30 } } }, items: {} },
    heroSolar: WARRIOR, heroNolan: WARRIOR,          // Nolan holds everything as the Warrior does
    heroDawnguard: { types: Object.fromEntries(['sword', 'sword2h', 'axe', 'mace', 'dagger'].map(t => [t, { pos: [.045, 0, 0], rot: [0, 0, 0], size: 1, thin: .72, lean: 17, fist: CLOSED }])), items: {} },
    heroStarweaver: { types: { staff: { pos: [0.052, 0, 0], rot: [0, 0, 0], size: 1, fist: WRAP }, wand: { pos: [0.045, 0, 0], rot: [0, 0, 0], size: 1, fist: WRAP } }, items: {} },
    forgeTyrant: { types: {}, items: { forgeHammer: { pos: [0, 0, 0], rot: [0, 0, 90], size: 1.45 } } },
    basaltBrute: { types: {}, items: { forgeHammer: { pos: [0, 0, 0], rot: [0, 0, 90], size: 1.15 } } } },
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
import { ARMS } from './newLooks.js';
import { closeGrip } from './swordHold.js';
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
for (const [id, a] of Object.entries(ARMS)) TYPE_OF[id] = a.type;   // NEW LOOKS
export const typeOf = id => TYPE_OF[id] || ARMOR[id]?.type || 'other';
// The grips layer of one hero model (null = shared settings only).
export const modelGrips = model => (model && GRIPS.models?.[model]) || null;
const typeFor = (id, model) => modelGrips(model)?.types?.[typeOf(id)] || GRIPS.types[typeOf(id)];
const itemFor = (id, model) => modelGrips(model)?.items?.[id] || GRIPS.items[id];
// (NEW LOOKS: unless this hero model has its own grip for the type, a Blender bow, axe or totem can bring its own placement, `hand` in js/data/newLooks.js, used instead of its type's.)
// Where an item sits: its type's settings with the item's own added on top (the model's own layer first).
export function placementFor(id, model) {
  const T = modelGrips(model)?.types?.[typeOf(id)] || ARMS[id]?.hand || typeFor(id, model) || {}, I = itemFor(id, model) || {}, add = (a, b) => [0, 1, 2].map(i => (a?.[i] || 0) + (b?.[i] || 0));
  return { pos: add(T.pos, I.pos), rot: add(T.rot, I.rot), size: (T.size ?? 1) * (I.size ?? 1), thin: ARMS[id]?.thin ?? I.thin ?? T.thin ?? 1, lean: I.lean ?? T.lean ?? 0 };
}
// The finger curl for an item: its own, else its type's, else the default.
export const fistFor = (id, model, side = 'Right') => closeGrip(typeOf(id), model, side)?.fist || itemFor(id, model)?.fist || typeFor(id, model)?.fist || GRIPS.fist;
// The left-hand curl for an off-hand item, or null to leave the hand open.
export const offFistFor = (id, model) => closeGrip(typeOf(id), model, 'Left')?.fist || itemFor(id, model)?.fist || typeFor(id, model)?.fist || null;
