// GEAR: every 3D gear model in the game, one row each. Add new Meshy downloads here.
//   model   = the WEAPONS id in js/weapons.js (file in assets/models/gear/)
//   item    = the item base name that drops (SLOTS.weapon.names in js/data/items.js; WEAPON_KIND sets who can use it)
//   picture = the card/Bag picture in assets/art/items/ (rendered from the model)
//   meshy   = the Meshy task, to find or retexture it later
// HOW TO ADD ONE: shrink the .glb (gltf-transform optimize in.glb out.glb --texture-compress webp --texture-size 512),
// put it in assets/models/gear/, add a WEAPONS line, a row here, the item name in items.js and the picture in itemArt.js.
export const GEAR = [
  { model: 'staff', item: 'Staff', kind: 'staff', picture: 'staff.png', meshy: '01a28b03-8d22-70e0-b3ee-8a8ae508217a' },
  { model: 'wand', item: 'Wand', kind: 'wand', picture: 'wand.png', meshy: '01a28b03-ad61-7258-80c2-0aceb1abf9fc' },
  { model: 'longbow', item: 'Longbow', kind: 'bow', picture: 'longbow.png', meshy: '01a28b03-b976-77b9-afe4-3480d4da18f0' },
  { model: 'dagger', item: 'Dagger', kind: 'daggers', picture: 'dagger.png', meshy: '01a28b03-c515-72b9-af21-3c9292a6a03d' },
  { model: 'battleaxe', item: 'Battle Axe', kind: 'axe', picture: 'battleaxe.png', meshy: '01a28b03-d77a-75df-a77b-2a2e615e4626' },
];

// Older item names that have no model of their own yet borrow the closest one.
export const BORROWED_MODELS = { Cutlass: 'oathblade', Broadsword: 'oathblade', Sabre: 'oathblade', Greatsword: 'oathblade',
  'Last Watch': 'oathblade', Warhammer: 'morningstar' };
// Which 3D model an item shows in the hero's hands (by item base name, longest match first), or null.
export function modelFor(name) {
  if (!name) return null;
  const rows = [...GEAR.map(g => [g.item, g.model]), ...Object.entries(BORROWED_MODELS)].sort((a, b) => b[0].length - a[0].length);
  return rows.find(([k]) => name === k || name.endsWith(' ' + k))?.[1] ?? null;
}
