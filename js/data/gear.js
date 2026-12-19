// GEAR: every 3D gear model in the game, one row each. Add new Meshy downloads here.
//   model   = the WEAPONS id in js/weapons.js (file in assets/models/gear/)
//   item    = the item base name that drops (SLOTS.weapon.names in js/data/items.js; WEAPON_KIND sets who can use it)
//   picture = the card/Bag picture in assets/art/items/ (rendered from the model)
//   meshy   = the Meshy task, to find or retexture it later
// HOW TO ADD ONE: shrink the .glb (gltf-transform optimize in.glb out.glb --texture-compress webp --texture-size 512),
// put it in assets/models/gear/, add a WEAPONS line, a row here, the item name in items.js and the picture in itemArt.js.
import { ARMOR } from './armor.js';

export const GEAR = [
  { model: 'staff', item: 'Staff', kind: 'staff', picture: 'staff.png', meshy: '01a28b03-8d22-70e0-b3ee-8a8ae508217a' },
  { model: 'wand', item: 'Wand', kind: 'wand', picture: 'wand.png', meshy: '01a28b03-ad61-7258-80c2-0aceb1abf9fc' },
  { model: 'longbow', item: 'Longbow', kind: 'bow', picture: 'longbow.png', meshy: '01a28b03-b976-77b9-afe4-3480d4da18f0' },
  { model: 'dagger', item: 'Dagger', kind: 'daggers', picture: 'dagger.png', meshy: '01a28b03-c515-72b9-af21-3c9292a6a03d' },
  { model: 'battleaxe', item: 'Battle Axe', kind: 'axe', picture: 'battleaxe.png', meshy: '01a28b03-d77a-75df-a77b-2a2e615e4626' },
  // Batch 2. Armor rows have model: null for now: they drop and equip with their card picture, but are not shown
  // on the hero's body until the armor-fitting work (the .glb files are kept in assets/models/gear/ for that).
  { model: 'runeblade', item: 'Runeblade', kind: 'sword', picture: 'runeblade.png', meshy: '01a28b66-d631-708d-bf84-22e0e35601a8' },
  { model: 'claymore', item: 'Claymore', kind: 'sword', picture: 'claymore.png', meshy: '01a28b66-d9a4-73fc-a975-120c2e00561f' },
  { model: 'morningstar', item: 'Morningstar', kind: 'mace', picture: 'morningstar.png', meshy: '01a28b66-d76d-745f-aadd-5e8e0113439d' },
  { model: 'cleaver', item: 'Hand Axe', kind: 'axe', picture: 'cleaver.png', meshy: '01a28b66-d8a4-76e6-8971-4c4efa7ebd83' },
  { model: 'crystalstaff', item: 'Crystal Staff', kind: 'staff', picture: 'crystalstaff.png', meshy: '01a28b66-da97-7043-9128-d5e7e73fb74d' },
  { model: 'moonstaff', item: 'Moon Staff', kind: 'staff', picture: 'moonstaff.png', meshy: '01a28b66-dc92-76bf-a572-ff8d10bf371f' },
  { model: 'emberwand', item: 'Ember Wand', kind: 'wand', picture: 'emberwand.png', meshy: '01a28b66-db87-7017-950f-a232d064c49b' },
  { model: 'shortbow', item: 'Shortbow', kind: 'bow', picture: 'shortbow.png', meshy: '01a28b66-dd65-71b7-9299-bc5a86bf22a5' },
  { model: 'recurvebow', item: 'Recurve Bow', kind: 'bow', picture: 'recurvebow.png', meshy: '01a28b66-de4c-7183-905a-7ec1ac2aabbb' },
  { model: 'kris', item: 'Kris', kind: 'daggers', picture: 'kris.png', meshy: '01a28b66-df3b-71c5-8919-8cbf3df7063c' },
  { model: 'stiletto', item: 'Stiletto', kind: 'daggers', picture: 'stiletto.png', meshy: '01a28b68-3471-714f-a8da-caa237336b1a' },
  { model: 'owltotem', item: 'Owl Totem', kind: 'totemStaff', picture: 'owltotem.png', meshy: '01a28b68-3566-760e-b734-da6b63164beb' },
  { model: 'seedtotem', item: 'Seed Totem', kind: 'totemStaff', picture: 'seedtotem.png', meshy: '01a28b68-3634-7510-a0ec-d67bb6300cc3' },
  { model: 'buckler', item: 'Buckler', kind: 'shield', picture: 'buckler.png', meshy: '01a28b68-3730-72e2-a0b9-5e14ba2e0bca' },
  { model: 'kiteshield', item: 'Kite Shield', kind: 'shield', picture: 'kiteshield.png', meshy: '01a28b68-381f-7359-b540-54269b226407' },
  { model: 'towershield', item: 'Tower Shield', kind: 'shield', picture: 'towershield.png', meshy: '01a28b68-3901-7505-8a89-bb3f238787f2' },
  { model: 'scryingorb', item: 'Scrying Orb', kind: 'orb', picture: 'scryingorb.png', meshy: '01a28b68-39d2-714f-87e0-593d3fb7d60f' },
  { model: 'grimoire', item: 'Grimoire', kind: 'tome', picture: 'grimoire.png', meshy: '01a28b68-3ad7-7225-8243-931730926ed7' },
  { model: 'grinningskull', item: 'Grinning Skull', kind: 'skull', picture: 'grinningskull.png', meshy: '01a28b68-3bd8-72fa-b883-015c5cc0a018' },
  { model: null, item: 'Circlet', kind: 'head', picture: 'circlet.png', meshy: '01a28b68-3ca6-72fb-9ee7-1fe4f77c11e6' },
  { model: null, item: 'Crown', kind: 'head', picture: 'crown.png', meshy: '01a28b69-c72f-77d9-b890-056ad53978a0' },
  { model: null, item: 'Robe', kind: 'chest', picture: 'robe.png', meshy: '01a28b69-c812-773d-b619-78773eb069d4' },
  { model: null, item: 'Mantle', kind: 'shoulders', picture: 'mantle.png', meshy: '01a28b69-c902-76fa-bc80-023c16e5ad00' },
  { model: null, item: 'Wraps', kind: 'hands', picture: 'wraps.png', meshy: '01a28b69-ca09-7614-943a-27c82aa813f8' },
  { model: null, item: 'Slippers', kind: 'feet', picture: 'slippers.png', meshy: '01a28b69-caf6-778a-b2c7-bcec8d54bc25' },
];

// Older item names that have no model of their own yet borrow the closest one.
export const BORROWED_MODELS = { Cutlass: 'oathblade', Broadsword: 'oathblade', Sabre: 'oathblade', Greatsword: 'oathblade',
  'Last Watch': 'oathblade', Warhammer: 'morningstar' };
// Which 3D model an item shows in the hero's hands (by item base name, longest match first), or null.
export function modelFor(name) {
  if (!name) return null;
  const rows = [...GEAR.filter(g => g.model).map(g => [g.item, g.model]), ...Object.entries(BORROWED_MODELS)].sort((a, b) => b[0].length - a[0].length);
  return rows.find(([k]) => name === k || name.endsWith(' ' + k))?.[1] ?? null;
}

// WORN LOOKS: which armor piece (js/data/armor.js) an item shows on the hero, by item base name, or null.
// Only outfit chest pieces (the whole armored body) and helms change the look; other armor is stats only.
// The item names are the ARMOR names (Knight Plate, Gilded Plate, Shadow Plate, Knight Helm), listed in SLOTS (items.js).
export function armorFor(name) {
  if (!name) return null;
  const rows = Object.entries(ARMOR).filter(([, a]) => a.outfit || a.type === 'helmet').sort((a, b) => b[1].name.length - a[1].name.length);
  return rows.find(([, a]) => name === a.name || name.endsWith(' ' + a.name))?.[0] ?? null;
}
