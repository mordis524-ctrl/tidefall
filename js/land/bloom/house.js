// The boatbuilder's house in the Dandledown, to walk around it (switch `boatbuilder`, js/data/land/bloomHouse.js). Its walls are set in js/zones/bloomland.js.
import { inHouse } from '../../packs/houseWalls.js'; import { TEST_HOUSE as T } from '../../data/land/bloomHouse.js';
export function createHouse({ H, root }) {
  let house = null, wait = true, y = -1e9;
  for (let x = -7; x <= 7; x += .5) for (let z = -6; z <= 6; z += .5) if (inHouse(T.name, T.at, T.yaw, T.at[0] + x, T.at[1] + z, -2)) y = Math.max(y, H.groundAt(T.at[0] + x, T.at[1] + z));
  import('../../packs/village.js').then(m => m.loadVillage([T.name])).then(V => { house = V.make(T.name); house.traverse(o => { o.name = ''; }); house.name = 'house:' + T.name; house.position.set(T.at[0], y - .1, T.at[1]); house.rotation.y = T.yaw; root.add(house); }).finally(() => { wait = false; });      // its floor is 16 cm thick: most of that goes into the ground, so nobody wades in it. Only the whole house keeps a name: js/openCamera/index.js finds its walls by it (`ROCK`)
  return { waiting: () => wait, get house() { return house; } };
}
