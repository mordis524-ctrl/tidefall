// THE RAFT (switch `rockCrab`): whole while they fight for it, broken in two once the big one has sat down on it. The same spot as in js/data/land/northland/things.js, whose half raft isn't drawn meanwhile.
import * as THREE from 'three';
import { RAFT } from '../../data/rockCrab.js'; import { loadNorth } from '../../land/northland/pieces.js';
export function createRaft({ root, H }) {
  let left = 1; const both = {}, [x, z] = RAFT.at; let broken = false; const show = () => { if (both.whole) { both.whole.visible = !broken; both.broken.visible = broken; } };
  loadNorth().then(P => { for (const k of ['whole', 'broken']) { const m = both[k] = new THREE.Mesh(P.shape(RAFT[k]), P.paint); m.name = 'nl:raft ' + k; m.userData.painted = true; m.castShadow = m.receiveShadow = true; m.position.set(x, H.bed(x, z) - RAFT.sunk, z); m.rotation.y = RAFT.deg * Math.PI / 180; root.add(m); } show(); }).catch(e => console.warn('raft:', e.message)).finally(() => { left = 0; });
  return { ready: () => !left, get broken() { return broken; }, break(on = true) { broken = on; show(); }, warm: () => both.broken ? [both.broken.clone()] : [] };
}
