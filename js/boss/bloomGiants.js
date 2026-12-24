// WHO STANDS WHERE in the Dandledown: Clockmane and the Pick-Me-Not. The spawning, resetting and paying is js/boss/redmoonGiants.js; this file
// brings its own list to it, and shows a light still copy of each giant wherever the live one isn't:
//   const giants = bloomGiants(env);  then the same calls as redmoonGiants: update(dt), frameScale(zoom), lookout(), reset(), act(id), get(id), brains()
// The still copy stands in the same place, at the same height, in the first picture of the sleeping clip, so nothing jumps when they change places.
import * as T from 'three';
import { MODELS, gltfLoader } from '../models.js';
import { toonOf } from '../core.js';
import { bloomGiants as LIST, bloomRewards, BLOOM_MODELS } from '../data/land/bloomGiants.js';
import { redmoonGiants } from './redmoonGiants.js';
import { createClockmane } from './clockmane.js';
import { createPickMeNot } from './pickMeNot.js';

const BRAINS = { clockmane: createClockmane, pickmenot: createPickMeNot };
for (const [k, m] of Object.entries(BLOOM_MODELS)) MODELS['giant_' + k] ??= { url: m.url, info: m.info, height: m.height, lean: m.lean, edge: m.edge, glow: m.glow, alias: {} };

// the colors sit on the points of the still copy; like the live one it gets a little light of its own
function farPaint(m) {
  const t = toonOf(m); if (t.userData.far) return t; t.userData.far = true; t.vertexColors = true; t.side = T.DoubleSide;
  t.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*.104;'); }; t.customProgramCacheKey = () => 'giant-far'; return t;
}
export function bloomGiants(env, opts = {}) {
  const host = redmoonGiants(env, { list: LIST, brains: BRAINS, id: 'bloomland', rewards: bloomRewards, ...opts }), far = new Map(), gone = { v: false };
  const specs = LIST.filter(s => !opts.only || opts.only.includes(s.id));
  for (const s of specs) {
    const M = BLOOM_MODELS[s.model], at = opts.at || s.at;
    Promise.all([gltfLoader.loadAsync(M.far), fetch(M.info).then(r => r.json())]).then(([g, info]) => {
      if (gone.v) return; const o = g.scene; o.traverse(m => { if (m.isMesh) { m.material = farPaint(m.material); m.castShadow = true; m.frustumCulled = false; } });
      o.name = 'far:' + s.id; o.scale.setScalar(M.height / info.rest); o.position.set(at[0], 0, at[1]); o.rotation.y = s.face || 0; o.visible = false; env.scene.add(o); far.set(s, o);
    }).catch(e => console.warn('No still copy of', s.id, e));
  }
  const show = () => { for (const [s, o] of far) { const live = host.get(s.id); o.visible = !live && host.due(host.spec(s.id)); } };
  return { ...host, update(dt) { host.update(dt); show(); }, far: id => far.get(specs.find(s => s.id === id)),
    dispose() { gone.v = true; host.reset(); for (const o of far.values()) { o.removeFromParent(); o.traverse(m => m.geometry?.dispose()); } far.clear(); } };
}
