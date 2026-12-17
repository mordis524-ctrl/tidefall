// THE HERO'S 3D MODEL: picks the right Meshy model (male/female, outfit), plays run / idle / sword slash,
// puts a sword in the right hand, and recolors the hair. The old code-built hero stays as a fallback
// until the model has loaded.
import * as THREE from 'three';
import { MODELS, spawnModel, attachToBone } from './models.js';
import { glowMat, toonOf } from './core.js';

// Which model file each look uses. Outfits are whole models (see docs/GAME_PLAN.md: "whole-outfit" gear).
export const HERO_LOOKS = {
  f: { adventurer: 'heroF', robe: 'heroFRobe' },
  m: { adventurer: 'heroM', robe: 'heroMRobe' },
};
export const OUTFITS = [{ id: 'adventurer', name: 'Adventurer' }, { id: 'robe', name: 'Mage robe' }];
export const HAIR_COLORS = [null, '#2b1d16', '#5a3418', '#c2552a', '#e8c06a', '#f2efe6', '#3a6fd8', '#c04fd0'];

// Hair recolor: every vertex in the top part of the body gets aHead = 1 (computed once per model from its
// rest pose). In the shader, dark warm pixels in that area (hair, beard, brows) take the new color,
// keeping their light and shade. Skin is much brighter, so it is left alone.
function markHead(def) {
  def.scene.traverse(o => {
    if (!o.isSkinnedMesh || o.geometry.getAttribute('aHead')) return;
    const p = o.geometry.attributes.position; o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox, axis = (b.max.y - b.min.y) >= (b.max.z - b.min.z) ? 'y' : 'z';
    const lo = b.min[axis], hi = b.max[axis], cut = lo + (hi - lo) * .8;
    const a = new Float32Array(p.count); const get = axis === 'y' ? i => p.getY(i) : i => p.getZ(i);
    for (let i = 0; i < p.count; i++) a[i] = Math.min(1, Math.max(0, (get(i) - cut) / ((hi - lo) * .03)));
    o.geometry.setAttribute('aHead', new THREE.BufferAttribute(a, 1));
  });
}
const hairCache = new Map();
function hairMaterial(mat, hex) {
  const key = mat.uuid + hex; if (hairCache.has(key)) return hairCache.get(key);
  const m = mat.clone(); const col = new THREE.Color(hex);
  m.onBeforeCompile = sh => {
    sh.uniforms.uHair = { value: col };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHead;\nvarying float vHead;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHead = aHead;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHair;\nvarying float vHead;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb; float lum = dot(c, vec3(.299, .587, .114));
        float w = vHead * smoothstep(.34, .16, lum) * step(c.g, c.r * 1.02);
        diffuseColor.rgb = mix(c, uHair * clamp(lum / .11, .25, 2.2), w); }`);
  };
  m.customProgramCacheKey = () => 'hair';
  hairCache.set(key, m); return m;
}

function makeSword() {
  const g = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(.11, 1.25, .035), glowMat(.75, 1.9, 2.6)); blade.position.y = .78; g.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.078, .22, 4).rotateY(Math.PI / 4), glowMat(.75, 1.9, 2.6)); tip.scale.z = .32; tip.position.y = 1.51; g.add(tip);
  const gold = toonOf(new THREE.MeshStandardMaterial({ color: '#e0a83a' }));
  const guard = new THREE.Mesh(new THREE.BoxGeometry(.42, .07, .1), gold); guard.position.y = .14; g.add(guard);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.04, .045, .26, 8), toonOf(new THREE.MeshStandardMaterial({ color: '#5a3418' }))); grip.position.y = 0; g.add(grip);
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(.065, 10, 8), gold); pommel.position.y = -.15; g.add(pommel);
  return g;
}

export function createHero(player) {
  const hero = { mdl: null, key: null, look: null, swingPrev: 0, weights: { run: 0, idle: 1, slash: 0 } };
  const keep = o => o.userData.keep;

  function build() {
    const look = hero.look; const key = HERO_LOOKS[look.body]?.[look.outfit] || 'heroM';
    const def = MODELS[key]; if (!def || !def.ready) return false;
    if (hero.mdl) player.remove(hero.mdl.body);
    markHead(def);
    const mdl = spawnModel(key); if (!mdl) return false;
    if (look.hair) mdl.body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) o.material = hairMaterial(o.material, look.hair); });
    mdl.body.traverse(o => { if (o.isMesh) o.castShadow = true; });
    player.add(mdl.body); hero.mdl = mdl; hero.key = key;
    // hide the old code-built hero (keep the ground ring and the little light)
    for (const c of player.children) if (c !== mdl.body && !keep(c)) c.visible = false;
    attachToBone(mdl.body, 'mixamorigRightHand', makeSword(), { size: .55, rot: [Math.PI / 2, 0, 0], offset: [0, -.05, 0] });
    for (const k in mdl.acts) { const a = mdl.acts[k]; a.enabled = true; a.setEffectiveWeight(k === 'idle' || (!mdl.acts.idle && k === 'run') ? 1 : 0); a.play(); }
    if (mdl.acts.slash) { const s = mdl.acts.slash; s.setLoop(THREE.LoopOnce, 1); s.clampWhenFinished = true; s.stop(); }
    if (!mdl.acts.idle && mdl.acts.run) { hero.freeze = true; }
    return true;
  }

  return {
    // look = { body: 'm' | 'f', outfit: 'adventurer' | 'robe', hair: '#hex' | null }
    setLook(look) { hero.look = { body: 'm', outfit: 'adventurer', hair: null, ...look }; hero.pending = !build(); },
    get ready() { return !!hero.mdl; },
    update(dt, { walking, speed = 1, swing = 0, spin = 0 }) {
      if (hero.pending && hero.look) hero.pending = !build();
      const mdl = hero.mdl; if (!mdl) return;
      const A = mdl.acts;
      // start a sword slash when the attack timer starts (swing jumps up from zero)
      if (swing > hero.swingPrev + .1 && A.slash) { A.slash.reset(); A.slash.setEffectiveTimeScale(1.6); A.slash.setEffectiveWeight(1); A.slash.play(); hero.slashT = A.slash.getClip().duration / 1.6; }
      hero.swingPrev = swing;
      if (hero.slashT > 0) hero.slashT -= dt;
      const slashing = hero.slashT > 0 && A.slash;
      const target = { run: walking ? 1 : 0, idle: walking ? 0 : 1, slash: slashing ? 1 : 0 };
      if (slashing) { target.run *= .25; target.idle *= .25; }
      const k = 1 - Math.exp(-dt * 12);
      for (const n of ['run', 'idle']) {
        if (!A[n]) continue; hero.weights[n] += (target[n] - hero.weights[n]) * k; A[n].setEffectiveWeight(hero.weights[n]);
      }
      if (A.slash && !slashing) A.slash.setEffectiveWeight(Math.max(0, A.slash.getEffectiveWeight() - dt * 8));
      if (A.run) {
        if (!A.idle) { A.run.setEffectiveWeight(1); A.run.paused = !walking && !spin; if (!walking) A.run.time = .1; }   // no idle clip yet: stand on a run frame
        A.run.setEffectiveTimeScale(walking ? speed : 1);
      }
      mdl.mixer.update(dt);
    },
  };
}
