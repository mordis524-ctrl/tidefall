// TWO HANDS: weapons a hero holds and swings with both hands (switch `twoHands` in js/data/newLooks.js).
// The moves are made in tools/blender-heroes/rig/twohand_moves.py, one small file per hero body; js/looks/twoHands.js plays them.
//   items[id]  per weapon model (WEAPONS id in js/weapons.js), metres:
//              left   = how far below the right hand the left hand holds the handle. This is the one number that moves the left hand.
//              up     = how far the right hand sits above the weapon's usual grip point (toward the blade)
//              thin   = how thick the handle is inside the fists (1 = as painted), over the stretch `handle` (heights on the 1-unit model)
//              cut    = the part of the weapon that draws the slash (metres above the right hand)
//   bodies     hero models (MODELS key) that have the moves, and the file they use
//   fist       how the fingers close on the handle (degrees, like GRIPS.fist); must match CURL in tools/blender-heroes/rig/twohands.py
//   beat, hit  the swings are made for one strike every `beat` seconds, and the blade meets the enemy `hit` seconds in.
//              A faster hero plays them faster; damage and attack speed never change.
//   letGo      seconds for the left hand to leave the handle for an ability, and to take hold again
// Dual wielding (later): give it its own table and its own `hold` in js/heroModel.js; nothing here needs to change.
import { NEW } from './newLooks.js';
import { twoHanded } from '../equip.js';

export const TWO = {
  beat: .54, hit: .185, letGo: .12, chain: 1.6,   // chain = after this many seconds without a strike the next one is the first swing again
  // the slash behind the weapon: seconds of the swing (at `beat` speed) in which it is drawn, how long it stays, and when the overhead one lands
  slash: { from: .115, to: .37, life: .15, land: .225 },
  swings: ['left', 'right', 'over'],
  fist: { Thumb: [2, 24, 14], Index: [40, 42, 40], Middle: [42, 44, 40], Ring: [42, 44, 40], Pinky: [42, 44, 40], thumbSpread: 26 },
  // bodies whose finger bones sit differently: heroF's first joint is in her wrist; the new Ranger closes her fingers a little further
  fists: {
    heroF: { Thumb: [2, 24, 14], Index: [4, 62, 78], Middle: [4, 62, 80], Ring: [4, 62, 80], Pinky: [4, 60, 78], thumbSpread: 26 },
    heroRanger: { Thumb: [0, 10, 6], Index: [42, 58, 48], Middle: [44, 60, 48], Ring: [46, 60, 48], Pinky: [48, 60, 48], thumbSpread: 20 },
  },
  items: {
    greatsword: { cut: [.42, 1.34], left: .19, up: .035, thin: .62, handle: [-.445, -.262] },
    claymore: { cut: [.42, 1.32], left: .19, up: .06, thin: .66, handle: [-.445, -.262] },
    warhammer: { cut: [.6, 1.1], left: .235, up: .21, thin: .68, handle: [-.445, -.16] },
    bellringer: { cut: [.6, 1.08], left: .235, up: .2, thin: .66, handle: [-.445, -.21] },
  },
  bodies: { heroWarrior: 'heroWarrior', heroSummoner: 'heroSummoner', heroMage: 'heroSummoner', heroRogue: 'heroRogue', heroRanger: 'heroRanger',
    heroStarweaver: 'heroStarweaver', heroDawnguard: 'heroDawnguard', heroSolar: 'heroSolar', heroNolan: NEW.newNolan ? 'heroNolan2' : 'heroNolan', heroF: 'heroF', heroM: 'heroM', heroFRobe: 'heroFRobe', heroMRobe: 'heroMRobe' },
};
export const twoFist = body => TWO.fists[body] || TWO.fist;
export const twoFile = body => 'assets/models/twohands/' + TWO.bodies[body] + '.glb';

// The hold of a weapon model on a hero model, or null: one hand, a bow, or a body without the moves.
// name = the item's base name (WEAPONS[id].name), so the rule itself stays in js/equip.js.
export function twoHold(id, name, body) {
  const hold = NEW.twoHands && TWO.items[id]; if (!hold || !TWO.bodies[body]) return null;
  return twoHanded({ slot: 'weapon', name }) || hold.always ? hold : null;
}
