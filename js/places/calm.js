// NO WEAPONS IN TOWN (the owner, Dec 27): in towns and in houses the weapon can't be seen, the hero stands and walks with empty hands, and attack and abilities do nothing.
// Walking, jumping, dashing, potions, talking and opening things go on. A fight that belongs to the story turns everything on again until it ends.
//
// ONE SETTING FOR EVERY PLACE, `noWeapons`: true or false. Who says it: a house (land.houses), else a region of a land (land.regions), else the whole zone (js/zones/).
// Nobody says anything: houses and towns are without weapons (a zone with kind: 'town', a region with `city`), everything else isn't. So a new town has it by itself.
//
//   import { peace, storyFight } from '../places/calm.js';
//   peace.on                       no weapons here right now
//   storyFight.begin('gate');      the weapon is in his hand, the buttons work, wherever he is      storyFight.end('gate');      it goes away again
import { ZONE } from '../world.js';
import { houseAt } from '../data/houses.js';
import { NEW } from '../data/newLooks.js';
import { CALM } from '../data/calm.js';

const fights = new Set(); let house = null;
export const storyFight = { begin(id = 'story') { fights.add(id); }, end(id = 'story') { fights.delete(id); }, clear() { fights.clear(); }, get on() { return fights.size > 0; } };
export function placeSays(x, z) {
  const Z = ZONE, land = Z.land?.land; house = houseAt(land?.houses, x, z, house); if (house) return house.noWeapons ?? true;
  const r = land?.regions && Z.land.regionAt?.(x, z); return r?.noWeapons ?? (r?.city ? true : Z.noWeapons ?? Z.kind === 'town');
}
export const peace = { on: false, place: false };
// once a picture, before the hero moves. x, z = where he is
export function updatePeace(x, z, playing = true) {
  peace.place = !!NEW[CALM.need] && playing && placeSays(x, z); const on = peace.place && !storyFight.on; if (on === peace.on) return false; peace.on = on; if (typeof document !== 'undefined') document.documentElement.classList.toggle('noWeapons', on); return true;
}
globalThis.tfCalm = { peace, storyFight };          // for automated checks
