// WHO STANDS WHERE in the Dandledown: Clockmane and the Pick-Me-Not. The spawning, resetting and paying is js/boss/redmoonGiants.js; this file
// brings its own list to it, and shows a light still copy of each giant wherever the live one isn't:
//   const giants = bloomGiants(env);  then the same calls as redmoonGiants: update(dt), frameScale(zoom), lookout(), reset(), act(id), get(id), brains()
//   giants.waiting() = still loading · giants.warm() = one of everything a fight draws, for the loading screen (js/game/warmFight.js)
// The still copy stands in the same place, at the same height, in the first picture of the sleeping clip, so nothing jumps when they change places.
import * as T from 'three';
import { MODELS, gltfLoader, spawnModel } from '../models.js';
import { toonOf } from '../core.js';
import { bloomGiants as LIST, bloomRewards, BLOOM_MODELS } from '../data/land/bloomGiants.js';
import { redmoonGiants } from './redmoonGiants.js';
import { bareFoe } from './giantKit.js';
import { NEW } from '../data/newLooks.js';
import { nearStill } from '../fx/nearFoes.js';
import { createClockmane } from './clockmane.js';
import { createPickMeNot } from './pickMeNot.js';

const BRAINS = { clockmane: createClockmane, pickmenot: createPickMeNot };
for (const [k, m] of Object.entries(BLOOM_MODELS)) MODELS['giant_' + k] ??= { url: m.url, info: m.info, height: m.height, lean: m.lean, edge: m.edge, glow: m.glow, near2: m.near2, alias: {} };

// the colors sit on the points of the still copy; like the live one it gets a little light of its own
function farPaint(m) {
  const t = toonOf(m); if (t.userData.far) return t; t.userData.far = true; t.vertexColors = true; t.side = T.DoubleSide;
  t.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*.104;'); }; t.customProgramCacheKey = () => 'giant-far'; return t;
}
export function bloomGiants(env, opts = {}) {
  const host = redmoonGiants(env, { list: LIST, brains: BRAINS, id: 'bloomland', rewards: bloomRewards, ...opts }), far = new Map(), gone = { v: false };
  const specs = LIST.filter(s => !opts.only || opts.only.includes(s.id));
  let landed = 0; const ready = s => { const m = MODELS['giant_' + s.model]; return m.failed || m.ready && !!host.info(host.spec(s.id)); }; host.fetch();
  for (const s of specs) {
    const M = BLOOM_MODELS[s.model], twin = NEW.nearFoes && NEW.openCamera && M.farNear/* NEARFOES: his new colors and his bowed head */, at = opts.at || s.at;
    Promise.all([gltfLoader.loadAsync(twin || M.far), fetch(M.info).then(r => r.json())]).then(([g, info]) => {
      if (gone.v) return; const o = g.scene; o.traverse(m => { if (m.isMesh) { m.material = twin ? nearStill(toonOf(m.material), M.near2) : farPaint(m.material); m.castShadow = true; m.frustumCulled = false; } });
      o.name = 'far:' + s.id; o.scale.setScalar(M.height / info.rest); o.position.set(at[0], 0, at[1]); o.rotation.y = s.face || 0; o.visible = false; env.scene.add(o); far.set(s, o);
    }).catch(e => console.warn('No still copy of', s.id, e)).finally(() => { landed++; });
  }
  const show = () => { for (const [s, o] of far) { const live = host.get(s.id); o.visible = !live && host.due(host.spec(s.id)); } };
  // SPEED: a whole fight of each giant on a stage of its own, with every warning, cloud, thorn and light it can show. Nobody can hit it and it hits nobody
  let samples = [];
  function warm() {
    const quiet = () => {}, out = [];
    for (const s of specs) {
      const mdl = spawnModel('giant_' + s.model), info = host.info(host.spec(s.id)); if (!mdl || !info) continue;
      const scene = new T.Group(), mock = { ...env, canStand: () => true, scene, enemies: [], bar: quiet, toast: quiet, banner: quiet, sfx: quiet, shake: quiet, looks: null }, e = bareFoe(mock, s.base, { name: s.name, hp: s.hp, level: s.level, giant: true }, 'warm:' + s.id); e.g.add(mdl.body);
      const G = BRAINS[s.model](mock, s, e, mdl, info); G.display(); G.update(.001); samples.push({ G, scene }); out.push(scene);
    }
    return out;
  }
  const tidy = () => { if (samples.length && samples.every(o => !o.scene.parent)) { for (const { G } of samples) G.dispose(); samples = []; } };
  return { ...host, waiting: () => landed < specs.length || !specs.every(ready), warm, update(dt) { tidy(); host.update(dt); show(); }, far: id => far.get(specs.find(s => s.id === id)),
    dispose() { gone.v = true; host.reset(); for (const o of far.values()) { o.removeFromParent(); o.traverse(m => m.geometry?.dispose()); } far.clear(); } };
}
