// THE MIXAMO MOTIONS ON THE VILLAGERS (switch `townMotions`): one file of moves for each body, loaded once and shared by everybody who has that body.
// Made by tools/films/motions.py, notes and how to add a body: docs/MOTIONS.md.
//   const clips = await bodyMotions('townsman2', body)      { SitDown, SitIdle, StandUp, Talk, PickUp, WalkBack, ... } for his mixer, or null if this body has none
// The files have no fingers: our own hand poses (js/data/handPoses.js) are laid into the clips here, once for a body. So nobody has to bend fingers while the game runs.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HAND_DEFAULTS, handAt } from '../data/handPoses.js';
import { handsOf } from '../looks/handPose.js';
import { NEW } from '../data/newLooks.js';
import { MOTION_BODIES, MOTION_FOLDER } from '../data/townMotions.js';

const files = new Map(), done = new Map(), loader = new GLTFLoader();
const load = f => files.get(f) || files.set(f, loader.loadAsync(f).then(g => g.animations)).get(f);
export const loadClips = load;          // for a hero's body: loadClips(file), then withHands(clip, body)
export const motionFiles = (name, all = true) => [MOTION_FOLDER + name + '.glb', ...(all ? [MOTION_FOLDER + name + '_2.glb'] : [])];          // the first eleven, and the second batch (talk, laugh, wave, drink, turns ...)
export const hasMotions = look => look in MOTION_BODIES;
export async function bodyMotions(look, body) {
  if (!hasMotions(look)) return null; const list = (await Promise.all(motionFiles(MOTION_BODIES[look], NEW.moreMotions).map((f, i) => i ? load(f).catch(() => []) : load(f)))).flat(); if (!done.has(look)) { const clips = Object.fromEntries(list.map(c => [c.name, withHands(c, body)])); done.set(look, { clips, back: fromHisFeet(clips, body) }); } return done.get(look).clips;
}
// The files count the three clips of sitting from the seat. In a town he stands somewhere and sits down behind himself, so here they begin where he stands.
// seatBack(look) = how far behind him the middle of the seat is then (meters, for his body at size 1)
export const seatBack = look => done.get(look)?.back || 0;
function fromHisFeet(clips, body) {
  const hips = body.getObjectByName('pelvis'), path = n => clips[n]?.tracks.find(t => t.name === 'pelvis.position'); if (!path('SitDown') || !path('SitIdle')) return 0;
  const up = new T.Vector3(0, 1, 0).applyQuaternion(hips.parent.quaternion.clone().invert()), d = new T.Vector3().fromArray(path('SitDown').values).sub(hips.userData.rest ??= hips.position.clone()); d.addScaledVector(up, -d.dot(up));
  for (const n of ['SitDown', 'SitIdle', 'StandUp', 'SitDrink', 'SitTalk']) { const t = path(n); if (!t) continue; t.values = t.values.slice(); for (let i = 0; i < t.values.length; i += 3) { t.values[i] -= d.x; t.values[i + 1] -= d.y; t.values[i + 2] -= d.z; } }
  return d.length();
}
// a clip with our own fingers in it, for any body with one of our two skeletons
export function withHands(clip, body) {
  const c = clip.clone(), hands = handsOf(body), E = HAND_DEFAULTS.ease; if (!hands) return c; const rest = new Map();
  for (const side of ['Left', 'Right']) {
    const H = hands[side], keys = HAND_DEFAULTS.motions[c.name]?.[side] || [], at = new Set([0]); for (const [t] of keys.slice(1)) for (let i = 0; i <= 4; i++) at.add(+Math.min(c.duration, Math.max(0, t - E + E * i / 4)).toFixed(3));
    const times = [...at].sort((a, b) => a - b), out = H.joints.map(() => []); H.joints.forEach(b => rest.set(b, b.quaternion.clone()));
    for (const t of times) { H.apply(handAt(c.name, side, t)); H.joints.forEach((b, i) => out[i].push(...b.quaternion.toArray())); }
    H.joints.forEach((b, i) => c.tracks.push(new T.QuaternionKeyframeTrack(b.name + '.quaternion', times, out[i])));
  }
  for (const [b, q] of rest) b.quaternion.copy(q); return c;
}
