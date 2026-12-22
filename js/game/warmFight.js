// SPEED: under the loading screen, builds this zone's enemies and draws one of everything a fight needs (see
// js/enemyPool.js and js/graphics/warmUp.js), so nothing has to be built while you fight. Switch off with ?nowarm to compare.
import { glowTex, renderer, scene, toonOf } from '../core.js';
import * as THREE from 'three';
import { ZONE } from '../world.js';
import { ENEMIES } from '../data/enemies.js';
import { bodyReady, buildBody, eachWaiting, store } from '../enemyPool.js';
import { keepPrograms, paintSamples, solidSamples, stage } from '../graphics/warmUp.js';
import { G, IS_TOWN, PARAMS, EDITING, bossType, bowM, dungeon, elites, fireFx, fx, visuals } from './index.js';

// enemy type -> how many bodies to have ready: the most one wave can be expected to bring, plus one
function wanted() {
  const n = {}, more = (t, k) => { if (ENEMIES[t]) n[t] = Math.max(n[t] || 0, k); };
  if (dungeon) for (const room of dungeon.rooms) for (const w of room.def?.waves || []) {
    const sum = Object.values(w.mix).reduce((a, b) => a + b, 0);
    for (const t in w.mix) more(t, Math.min(8, Math.ceil(w.count * w.mix[t] / sum) + 1));
    if (w.elites) for (const t in w.eliteMix || {}) more(t, 2);
  } else if (ZONE.openVale) Object.assign(n, { sailor: 5, archer: 4, skeleton: 3, crab: 3, frostTitan: 1 });   // its biggest camps (js/zones/bellwake.js)
  else for (const t of [PARAMS.get('enemy'), 'sailor', 'archer', 'skeleton', ZONE.id === 'drownedKeep' ? 'crab' : null]) if (t) more(t, 3);
  if (!ZONE.openVale) { for (const t of ENEMIES[bossType()]?.crew || []) more(t, 3); more(bossType(), 1); }
  return n;
}

let state = IS_TOWN || EDITING || PARAMS.has('nowarm') ? 'done' : 'wait', clear = null, list = null;
const t0 = performance.now();
// Call once per frame, before drawing. True once everything has been drawn (or there is nothing to do).
export function warmFight() {
  if (state === 'done') return true;
  if (state === 'wait') {
    if (!G.hero) return false;
    list ??= wanted();
    if (Object.keys(list).some(t => !bodyReady(t, ENEMIES[t])) && performance.now() - t0 < 9000) return false;
    for (const t in list) for (let i = 0; i < list[t]; i++) {
      const mdl = buildBody(t, ENEMIES[t], bowM); if (!mdl) break;
      fireFx.attach({ def: ENEMIES[t], mdl, g: new THREE.Group() });   // FIRE: the lava glow picture is made here, not at the first spawn
      store(t, mdl);
    }
    const all = []; let one = null; eachWaiting(m => { all.push(m.body); one ??= m.body; });
    // far under the floor: drawn, never seen
    clear = stage(scene, new THREE.Vector3(0, -60, 0), [...all, ...elites.warm(one), ...paintSamples(glowTex), ...solidSamples(toonOf, glowTex)]);
    // the abilities and boss moves themselves, taken out again before they can play on
    const at = new THREE.Vector3(0, -60, 0), n = fx.length;
    for (const id of visuals.samples()) visuals.play(id, { origin: at });
    const looks = fx.splice(n);
    for (const f of looks) f.mesh.traverse(o => { o.visible = true; o.frustumCulled = false; });
    const tidy = clear; clear = () => { tidy(); for (const f of looks) { scene.remove(f.mesh); f.mesh.traverse(o => { o.geometry?.isBufferGeometry && !o.isSprite && o.geometry.dispose(); if (!o.material?.isShaderMaterial) o.material?.dispose?.(); /* see keepPrograms */ if (o.isInstancedMesh) o.dispose(); }); } };
    state = 'shown'; return false;
  }
  clear(); clear = null; state = 'done'; return true;
}
// Programs three.js would throw away with a finished effect are kept for next time.
export const keepShaders = () => keepPrograms(renderer);
