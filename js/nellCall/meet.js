// NELL BESIDE THE ROAD (switch `nellCall`): her old upside-down rowboat on Halfstorm, and what the town code needs to let somebody talk to her. Her body comes later (js/nellCall/index.js): here is only the place it stands on.
// js/land/newvale/index.js makes it: `person`, `quest`, `scene` and `guests` go into createTown, G.nellMeet is where index.js finds it.
import * as THREE from 'three';
import { DONE, NOTE, PERSON, PLACE, SCENE } from '../data/nellCall.js';
import { gltfLoader } from '../models.js';
import { toonOf } from '../core.js';
import { questState } from '../quests/rules.js';

const ID = 'nell.road';
export const quest = { id: ID, name: 'Nell', giver: null, land: PLACE.zone, kind: 'side', hush: true, level: 1, needs: {}, tale: NOTE, steps: { sits: { note: NOTE, at: 'nell', talk: SCENE.id, next: 'there' } }, end: { there: { memory: 'Nell sat on her old rowboat by the road to Hoist. She comes when you call her.', fact: DONE } } };
export const scene = SCENE;
export function createMeet({ land, H, root, env }) {
  const B = PLACE.boat, spot = new THREE.Object3D(); spot.position.set(PLACE.sit[0], 0, PLACE.sit[1]); spot.rotation.y = PLACE.face; spot.name = 'nell:place'; let left = 1;
  const boat = new THREE.Group(); boat.name = 'nv:nellBoat'; boat.position.set(B.at[0], H.groundAt(...B.at) - .04, B.at[1]); boat.rotation.y = B.turn; root.add(boat);
  gltfLoader.loadAsync(B.file).then(g => { g.scene.traverse(o => { if (o.isMesh) { o.material = toonOf(o.material); o.castShadow = o.receiveShadow = true; o.userData.painted = true; } }); boat.add(g.scene); }).catch(e => console.warn('nell, boat:', e.message)).finally(() => { left = 0; });
  H.block('nellBoat', [{ kind: 'box', x: B.at[0], z: B.at[1], w: B.box[0], d: B.box[1], yaw: B.turn, top: H.groundAt(...B.at) + B.top, open: true, slim: true }]);
  const bump = { x: PLACE.sit[0], z: 9999, r: .45 }; env.circles.push(bump); const there = h => !!h && !h.story?.done?.[DONE];
  const me = {
    spirit: null, there, person: { ...PERSON, at: PLACE.sit, face: PLACE.face, when: { not: { done: DONE } } },
    guest: { id: 'nell', p: {}, root: spot, fixed: true, yaw: 0, walk() {}, lean() { const s = me.spirit; if (!s?.a) return [0, 0, 0]; const h = s.head(HEAD); return [h.x - spot.position.x, h.y - s.Y + .12 - 1.5, h.z - spot.position.z]; } },
    begin(h) { questState(h); if (there(h) && !h.quests[ID]) h.quests[ID] = { step: 'sits', out: null, t: 0, was: ['sits'] }; },
    part: { ready: () => !left, update() { bump.z = there(env.hero()) ? PLACE.sit[1] : 9999; } },
  }; return me;
}
const HEAD = new THREE.Vector3();
